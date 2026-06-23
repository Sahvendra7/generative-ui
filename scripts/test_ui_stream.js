import { ReadableStream } from 'node:stream/web';
import { createUIMessageStreamResponse } from 'ai';

const stream = new ReadableStream({
  start(controller) {
    controller.enqueue({ type: 'tool-output-available', toolCallId: '123', output: { hello: 'world' } });
    controller.close();
  }
});

const response = createUIMessageStreamResponse({ stream });
response.text().then(console.log);
