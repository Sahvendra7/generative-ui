import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages, UIMessage, tool } from 'ai';
import { z } from 'zod';
import pool from '@/lib/db';

type ChartResult = { type: string; title: string; data: Record<string, unknown>[] };

export async function POST(req: Request) {
  const body = await req.json();
  const messages = Array.isArray(body) ? body : body.messages;
  
  if (!messages || !Array.isArray(messages)) {
    return new Response('Invalid messages payload', { status: 400 });
  }

  const modelMessages = await convertToModelMessages(messages as UIMessage[]);

  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    system: `You are a sales analytics assistant. When a user asks about revenue,
    products, regions, or trends, always call the appropriate tool. 
    IMPORTANT: Do NOT output raw data lists, markdown tables, or raw numbers in your text. ONLY output the charts using tool calls. Keep your text responses to 1-2 brief sentences introducing the chart, and NEVER repeat the data from the chart in text.`,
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

          return { type: 'bar', title, data: rows.map(r => ({ ...r, revenue: Number(r.revenue) })) };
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

          return { type: 'pie', title, data: rows.map(r => ({ ...r, value: Number(r.value) })) };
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

          return { 
            type: 'line', 
            title, 
            data: rows.map(r => ({ ...r, revenue: Number(r.revenue) })) 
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

          return { type: 'pie', title, data: rows.map(r => ({ ...r, value: Number(r.value) })) };
        },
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

          return { type: 'forecast', title: 'Revenue Forecast (Linear Regression)', data: resultData };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}