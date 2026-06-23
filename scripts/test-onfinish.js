const { streamText, tool } = require('ai');
const { google } = require('@ai-sdk/google');
const { z } = require('zod');
require('dotenv').config({ path: '.env.local' });

async function run() {
  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    prompt: 'revenue',
    tools: {
      getRevenue: tool({
        description: 'get revenue',
        parameters: z.object({}),
        execute: async () => { return { value: 100 }; }
      })
    },
    onFinish: async (event) => {
      console.log("onFinish toolCalls:", JSON.stringify(event.toolCalls, null, 2));
      console.log("onFinish toolResults:", JSON.stringify(event.toolResults, null, 2));
    }
  });
  
  // Consume stream so onFinish fires
  for await (const chunk of result.textStream) {
  }
}
run();
