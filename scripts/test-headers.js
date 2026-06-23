const { streamText, tool } = require('ai');
const { google } = require('@ai-sdk/google');
const { z } = require('zod');
require('dotenv').config({ path: '.env.local' });

async function run() {
  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    prompt: 'Get the revenue',
    tools: {
      getRevenue: tool({
        description: 'Get revenue',
        parameters: z.object({}),
        execute: async () => ({ value: 100 })
      })
    }
  });

  const res = result.toUIMessageStreamResponse();
  console.log("Headers:");
  for (const [key, val] of res.headers.entries()) {
     console.log(key, ":", val);
  }
}
run();
