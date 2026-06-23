import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages, UIMessage, tool, generateText, createUIMessageStreamResponse } from 'ai';
import { z } from 'zod';
import pool from '@/lib/db';

type ChartResult = { type: string; title: string; data: Record<string, unknown>[]; insights?: string[] };

async function generateToolInsights(title: string, data: any[]): Promise<string[]> {
  try {
    const analysis = await generateText({
      model: google('gemini-3.1-flash-lite'),
      prompt: `Analyze this raw SQL data for ${title} and provide 2-3 brief, insightful bullet points. Focus on top performers, comparisons, or anomalies. Do not use markdown tables. Format as plain text lines starting with a bullet.\n\nData: ${JSON.stringify(data.slice(0, 15))}`
    });
    return analysis.text.split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0 && /^[•\-\*]\s/.test(l))
      .map(l => l.replace(/^[•\-\*]\s*/, ''));
  } catch (e) {
    console.error('Insights generation error:', e);
    return [];
  }
}

export async function POST(req: Request) {
  const body = await req.json();
  const messages = Array.isArray(body) ? body : body.messages;
  
  if (!messages || !Array.isArray(messages)) {
    return new Response('Invalid messages payload', { status: 400 });
  }

  let generateInsights = false;
  if (messages.length > 0) {
    const lastMessage = messages[messages.length - 1];
    
    // In AI SDK 6, messages use the parts array exclusively.
    if (Array.isArray(lastMessage.parts)) {
      const textPart = lastMessage.parts.find((p: any) => p.type === 'text');
      if (textPart && typeof textPart.text === 'string' && textPart.text.startsWith('[INSIGHTS_ON] ')) {
        generateInsights = true;
        textPart.text = textPart.text.replace('[INSIGHTS_ON] ', '');
      }
    } 
    // Fallback for older formats or direct manual curl calls
    else if (typeof lastMessage.content === 'string' && lastMessage.content.startsWith('[INSIGHTS_ON] ')) {
      generateInsights = true;
      lastMessage.content = lastMessage.content.replace('[INSIGHTS_ON] ', '');
      // Patch it so convertToModelMessages doesn't crash on manual curl requests
      lastMessage.parts = [{ type: 'text', text: lastMessage.content }];
    }
  }

  console.log("Incoming messages to API route:", JSON.stringify(messages, null, 2));

  const modelMessages = await convertToModelMessages(messages as UIMessage[]);

  const systemPrompt = generateInsights
    ? `You are an expert AI Data Analyst. When a user asks a question, call the appropriate database tool to fetch the data. Once the tool returns the data, analyze it and stream 2-3 brief markdown bullet points highlighting the key findings (e.g., top performers, anomalies, or trends). Do NOT output raw data lists or markdown tables.`
    : `You are a sales analytics assistant. When a user asks about revenue, products, regions, or trends, always call the appropriate tool. IMPORTANT: Do NOT output raw data lists, markdown tables, or raw numbers in your text. ONLY output the charts using tool calls. Keep your text responses to 1 brief sentence introducing the chart.`;

  // === SEMANTIC CACHING LOGIC ===
  let promptText = '';
  if (messages.length > 0) {
    const lastMsg = messages[messages.length - 1];
    promptText = typeof lastMsg.content === 'string' ? lastMsg.content : 
                 (lastMsg.parts?.find((p: any) => p.type === 'text')?.text || '');
  }

  let embedding: number[] = [];
  if (promptText) {
    try {
      const { embed } = await import('ai');
      const { embedding: e } = await embed({
        model: google.textEmbeddingModel('gemini-embedding-2'),
        value: promptText,
      });
      embedding = e;

      // Check Cache
      const { rows } = await pool.query(
        `SELECT tool_name, tool_args, tool_result, embedding <=> $1 AS distance 
         FROM semantic_cache 
         ORDER BY distance ASC 
         LIMIT 1`,
        [JSON.stringify(embedding)]
      );

      if (rows.length > 0 && rows[0].distance < 0.1) {
        console.log("CACHE HIT! Distance:", rows[0].distance);
        const cached = rows[0];
        const toolCallId = "call_" + Math.random().toString(36).substring(2, 10);
        
        const stream = new ReadableStream({
          async start(controller) {
            controller.enqueue({ type: 'start' });
            controller.enqueue({ type: 'start-step' });
            controller.enqueue({ type: 'tool-input-start', toolCallId, toolName: cached.tool_name });
            
            // Format input arguments safely
            const argsObj = typeof cached.tool_args === 'string' ? JSON.parse(cached.tool_args) : cached.tool_args;
            const argsStr = JSON.stringify(argsObj);
            
            controller.enqueue({ type: 'tool-input-delta', toolCallId, inputTextDelta: argsStr });
            controller.enqueue({ type: 'tool-input-available', toolCallId, toolName: cached.tool_name, input: argsObj });
            
            const resultObj = typeof cached.tool_result === 'string' ? JSON.parse(cached.tool_result) : cached.tool_result;
            
            if (generateInsights && (!resultObj.insights || resultObj.insights.length === 0)) {
               resultObj.insights = await generateToolInsights(resultObj.title, resultObj.data);
            } else if (!generateInsights && resultObj.insights) {
               delete resultObj.insights;
            }

            controller.enqueue({ type: 'tool-output-available', toolCallId, output: resultObj });
            
            controller.enqueue({ type: 'finish-step' });
            controller.enqueue({ type: 'finish', finishReason: 'tool-calls' });
            controller.close();
          }
        });

        return createUIMessageStreamResponse({ stream });
      }
    } catch (e) {
      console.error("Semantic cache error:", e);
    }
  }
  // === END SEMANTIC CACHING LOGIC ===

  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    system: systemPrompt,
    messages: modelMessages,
    tools: {
      getRevenueByProduct: tool({
        description: 'Get total revenue grouped by product name as a bar chart',
        inputSchema: z.object({
          limit: z.number().optional().describe('Number of products, default 8'),
          minRevenue: z.number().optional().describe('Minimum revenue threshold to include a product'),
          region: z.string().optional().describe('Optional region filter'),
          category: z.string().optional().describe('Optional category filter'),
          tier: z.string().optional().describe('Optional tier filter'),
        }),
        execute: async ({ limit = 8, minRevenue = 0, region, category, tier }): Promise<ChartResult> => {
          let query = `
            SELECT product_name AS name,
                   ROUND(SUM(revenue)::numeric, 2) AS revenue
            FROM sales
          `;
          const params: any[] = [];
          const conditions: string[] = [];

          if (region) { params.push(region); conditions.push(`region = $${params.length}`); }
          if (category) { params.push(category); conditions.push(`category = $${params.length}`); }
          if (tier) { params.push(tier); conditions.push(`tier = $${params.length}`); }

          if (conditions.length > 0) {
            query += ` WHERE ` + conditions.join(' AND ');
          }

          params.push(minRevenue);
          const minRevIndex = params.length;
          
          query += `
            GROUP BY product_name
            HAVING ROUND(SUM(revenue)::numeric, 2) >= $${minRevIndex}
            ORDER BY revenue DESC
          `;
          
          params.push(limit);
          query += ` LIMIT $${params.length}`;

          const { rows } = await pool.query(query, params);
          
          let title = 'Revenue by Product';
          if (region) title += ` (${region})`;
          else if (category) title += ` (${category})`;

          const formattedData = rows.map(r => ({ ...r, revenue: Number(r.revenue) }));
          return { 
            type: 'bar', 
            title, 
            data: formattedData,
            insights: generateInsights ? await generateToolInsights(title, formattedData) : undefined
          };
        },
      }),
      getRevenueByRegion: tool({
        description: 'Get total revenue grouped by region as a pie chart',
        inputSchema: z.object({
          product: z.string().optional().describe('Optional product filter'),
          category: z.string().optional().describe('Optional category filter'),
          tier: z.string().optional().describe('Optional tier filter'),
        }),
        execute: async ({ product, category, tier }): Promise<ChartResult> => {
          let query = `
            SELECT region AS name,
                   ROUND(SUM(revenue)::numeric, 2) AS value
            FROM sales
          `;
          const params: any[] = [];
          const conditions: string[] = [];

          if (product) { params.push(product); conditions.push(`product_name = $${params.length}`); }
          if (category) { params.push(category); conditions.push(`category = $${params.length}`); }
          if (tier) { params.push(tier); conditions.push(`tier = $${params.length}`); }

          if (conditions.length > 0) {
            query += ` WHERE ` + conditions.join(' AND ');
          }

          query += ` GROUP BY region ORDER BY value DESC`;

          const { rows } = await pool.query(query, params);
          
          let title = 'Revenue by Region';
          if (product) title += ` (${product})`;

          const formattedData = rows.map(r => ({ ...r, value: Number(r.value) }));
          return { 
            type: 'pie', 
            title, 
            data: formattedData,
            insights: generateInsights ? await generateToolInsights(title, formattedData) : undefined
          };
        },
      }),
      getMonthlyTrend: tool({
        description: 'Get monthly revenue trend as a line chart',
        inputSchema: z.object({
          region: z.string().optional().describe('Optional region to filter the trend by'),
          product: z.string().optional().describe('Optional product name to filter the trend by'),
          category: z.string().optional().describe('Optional category to filter the trend by'),
          tier: z.string().optional().describe('Optional customer tier to filter the trend by'),
        }),
        execute: async ({ region, product, category, tier }): Promise<ChartResult> => {
          let query = `
            SELECT TO_CHAR(date, 'Mon YYYY') AS name,
                   ROUND(SUM(revenue)::numeric, 2) AS revenue
            FROM sales
          `;
          const params: any[] = [];
          const conditions: string[] = [];
          
          if (region) {
            params.push(region);
            conditions.push(`region = $${params.length}`);
          }
          if (product) {
            params.push(product);
            conditions.push(`product_name = $${params.length}`);
          }
          if (category) {
            params.push(category);
            conditions.push(`category = $${params.length}`);
          }
          if (tier) {
            params.push(tier);
            conditions.push(`tier = $${params.length}`);
          }
          
          if (conditions.length > 0) {
            query += ` WHERE ` + conditions.join(' AND ');
          }
          
          query += `
            GROUP BY TO_CHAR(date, 'Mon YYYY'), DATE_TRUNC('month', date)
            ORDER BY DATE_TRUNC('month', date)
          `;

          const { rows } = await pool.query(query, params);
          
          let title = 'Monthly Revenue Trend';
          if (product) title += ` (${product})`;
          else if (region) title += ` (${region})`;
          else if (category) title += ` (${category})`;
          else if (tier) title += ` (${tier})`;

          const formattedData = rows.map(r => ({ ...r, revenue: Number(r.revenue) }));
          return { 
            type: 'line', 
            title, 
            data: formattedData,
            insights: generateInsights ? await generateToolInsights(title, formattedData) : undefined
          };
        },
      }),
      getRevenueByTier: tool({
        description: 'Get revenue breakdown by customer tier',
        inputSchema: z.object({
          region: z.string().optional().describe('Optional region filter'),
          product: z.string().optional().describe('Optional product filter'),
          category: z.string().optional().describe('Optional category filter'),
        }),
        execute: async ({ region, product, category }): Promise<ChartResult> => {
          let query = `
            SELECT tier AS name,
                   ROUND(SUM(revenue)::numeric, 2) AS value
            FROM sales
          `;
          const params: any[] = [];
          const conditions: string[] = [];

          if (region) { params.push(region); conditions.push(`region = $${params.length}`); }
          if (product) { params.push(product); conditions.push(`product_name = $${params.length}`); }
          if (category) { params.push(category); conditions.push(`category = $${params.length}`); }

          if (conditions.length > 0) {
            query += ` WHERE ` + conditions.join(' AND ');
          }

          query += ` GROUP BY tier ORDER BY value DESC`;

          const { rows } = await pool.query(query, params);
          
          let title = 'Revenue by Tier';
          if (product) title += ` (${product})`;
          else if (region) title += ` (${region})`;

          const formattedData = rows.map(r => ({ ...r, value: Number(r.value) }));
          return { 
            type: 'pie', 
            title, 
            data: formattedData,
            insights: generateInsights ? await generateToolInsights(title, formattedData) : undefined
          };
        },
      }),
      getCategoryTrend: tool({
        description: 'Get monthly revenue trend segmented by category as a stacked area chart',
        inputSchema: z.object({
          region: z.string().optional().describe('Optional region filter'),
        }),
        execute: async ({ region }): Promise<ChartResult> => {
          let query = `
            SELECT TO_CHAR(date, 'Mon YYYY') AS date_name,
                   category,
                   ROUND(SUM(revenue)::numeric, 2) AS revenue,
                   DATE_TRUNC('month', date) as sort_date
            FROM sales
          `;
          const params: any[] = [];
          if (region) {
            params.push(region);
            query += ` WHERE region = $1`;
          }
          query += `
            GROUP BY TO_CHAR(date, 'Mon YYYY'), DATE_TRUNC('month', date), category
            ORDER BY sort_date ASC, category ASC
          `;
          const { rows } = await pool.query(query, params);
          
          const pivoted: Record<string, any> = {};
          rows.forEach(r => {
             if (!pivoted[r.date_name]) {
                pivoted[r.date_name] = { name: r.date_name };
             }
             pivoted[r.date_name][r.category] = Number(r.revenue);
          });
          
          let title = 'Revenue by Category Over Time';
          if (region) title += ` (${region})`;
          
          const formattedData = Object.values(pivoted);
          return { 
            type: 'stacked-area', 
            title, 
            data: formattedData,
            insights: generateInsights ? await generateToolInsights(title, formattedData) : undefined
          };
        }
      }),
      predictFutureRevenue: tool({
        description: 'Forecast future revenue based on historical data using linear regression',
        inputSchema: z.object({
          monthsToPredict: z.number().optional().describe('Number of future months to forecast, default 6'),
        }),
        execute: async ({ monthsToPredict = 6 }): Promise<ChartResult> => {
          const { rows } = await pool.query(`
            SELECT TO_CHAR(date, 'Mon YYYY') AS name,
                   ROUND(SUM(revenue)::numeric, 2) AS actual
            FROM sales
            GROUP BY TO_CHAR(date, 'Mon YYYY'), DATE_TRUNC('month', date)
            ORDER BY DATE_TRUNC('month', date)
          `);
          
          const historicalData = rows.map((r, i) => ({
            name: r.name,
            actual: Number(r.actual),
            x: i,
          }));

          const n = historicalData.length;
          if (n === 0) return { type: 'forecast', title: 'Revenue Forecast', data: [] };

          const sumX = historicalData.reduce((acc, val) => acc + val.x, 0);
          const sumY = historicalData.reduce((acc, val) => acc + val.actual, 0);
          const sumXY = historicalData.reduce((acc, val) => acc + val.x * val.actual, 0);
          const sumXX = historicalData.reduce((acc, val) => acc + val.x * val.x, 0);

          const m = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
          const b = (sumY - m * sumX) / n;

          const resultData: any[] = historicalData.map(d => ({ name: d.name, actual: d.actual }));
          const lastHistorical = historicalData[n - 1];
          resultData[n - 1].forecast = lastHistorical.actual;

          const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          const lastDateStr = lastHistorical.name.split(' ');
          let lastMonthIdx = monthNames.indexOf(lastDateStr[0]);
          let lastYear = parseInt(lastDateStr[1] || new Date().getFullYear().toString());

          for (let i = 1; i <= monthsToPredict; i++) {
            const nextX = n - 1 + i;
            const forecastY = m * nextX + b;
            
            lastMonthIdx++;
            if (lastMonthIdx > 11) {
              lastMonthIdx = 0;
              lastYear++;
            }
            const nextName = `${monthNames[lastMonthIdx]} ${lastYear}`;
            
            resultData.push({
              name: nextName,
              forecast: Math.max(0, Number(forecastY.toFixed(2)))
            });
          }

          return { 
            type: 'forecast', 
            title: 'Revenue Forecast (Linear Regression)', 
            data: resultData,
            insights: generateInsights ? await generateToolInsights('Revenue Forecast', resultData) : undefined
          };
        },
      }),
    },
    onFinish: async (event) => {
      // === CACHE MISS WRITE LOGIC ===
      try {
        const fs = require('fs');
        const log = (msg: string) => fs.appendFileSync('cache-log.txt', msg + '\\n');
        
        log("=== onFinish TRIGGERED ===");
        log("promptText: " + promptText);
        log("embedding length: " + embedding.length);
        log("toolCalls count: " + event.toolCalls?.length);
        log("toolResults count: " + event.toolResults?.length);
        
        if (embedding.length > 0 && promptText && event.toolCalls?.length > 0 && event.toolResults?.length > 0) {
          const firstTool = event.toolCalls[0] as any;
          const firstResult = event.toolResults[0] as any;
          const toolResultData = firstResult?.output || firstResult?.result;
          
          log("toolName: " + firstTool?.toolName);
          log("has toolResultData: " + !!toolResultData);

          if (firstTool && toolResultData) {
             const toolArgs = firstTool.args || firstTool.input || {};
             await pool.query(
                'INSERT INTO semantic_cache (prompt, embedding, tool_name, tool_args, tool_result) VALUES ($1, $2, $3, $4, $5)',
                [promptText, JSON.stringify(embedding), firstTool.toolName, JSON.stringify(toolArgs), JSON.stringify(toolResultData)]
             );
             log("CACHE SAVED for prompt: " + promptText);
          }
        }
      } catch (e: any) {
        console.error("Error saving to semantic cache:", e);
        const fs = require('fs');
        fs.appendFileSync('cache-log.txt', "ERROR: " + e.message + '\\n');
      }
    }
  });

  return result.toUIMessageStreamResponse();
}