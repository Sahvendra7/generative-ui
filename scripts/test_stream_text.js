import { streamText, tool } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';

async function main() {
  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    messages: [{ role: 'user', content: 'call my tool with foo="bar"' }],
    tools: {
      myTool: tool({
        description: 'my tool',
        inputSchema: z.object({ foo: z.string() }),
        execute: async () => ({ bar: 'baz' })
      })
    }
  });

  const response = result.toUIMessageStreamResponse();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    console.log(decoder.decode(value));
  }
}
main();
