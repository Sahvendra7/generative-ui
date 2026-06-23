const { streamText, tool } = require('ai');
const { z } = require('zod');

const mockModel = {
  specificationVersion: 'v2',
  provider: 'mock',
  modelId: 'mock',
  defaultObjectGenerationMode: 'json',
  async doStream() {
    return {
      stream: new ReadableStream({
        start(controller) {
          controller.enqueue({
            type: 'tool-call',
            toolCallType: 'function',
            toolCallId: 'call_123',
            toolName: 'testTool',
            argsText: "{}" // using argsText
          });
          controller.enqueue({
            type: 'finish',
            finishReason: 'tool-calls',
            usage: { promptTokens: 0, completionTokens: 0 }
          });
          controller.close();
        }
      }),
      rawCall: { rawPrompt: null, rawSettings: {} }
    };
  }
};

async function run() {
  const result = streamText({
    model: mockModel,
    prompt: 'test',
    tools: {
      testTool: tool({
        parameters: z.object({ foo: z.string().optional() }),
        execute: async () => ({ value: 42 })
      })
    }
  });
  const res = result.toUIMessageStreamResponse();
  const text = await res.text();
  console.log(text);
}
run().catch(console.error);
