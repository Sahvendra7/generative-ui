import { ReadableStream } from 'node:stream/web';
import { createUIMessageStreamResponse } from 'ai';

const stream = new ReadableStream({
  start(controller) {
    controller.enqueue({ type: 'start' });
    controller.enqueue({ type: 'start-step' });
    controller.enqueue({ type: 'text-delta', textDelta: '⚡ _Instant Semantic Cache Hit_\\n' });
    controller.enqueue({ type: 'tool-input-start', toolCallId: '123', toolName: 'myTool' });
    controller.enqueue({ type: 'tool-input-delta', toolCallId: '123', inputTextDelta: '{"foo":"bar"}' });
    controller.enqueue({ type: 'tool-input-available', toolCallId: '123', toolName: 'myTool', input: { foo: 'bar' } });
    controller.enqueue({ type: 'tool-output-available', toolCallId: '123', output: { bar: 'baz' } });
    controller.enqueue({ type: 'finish-step' });
    controller.enqueue({ type: 'finish', finishReason: 'tool-calls' });
    controller.close();
  }
});

const response = createUIMessageStreamResponse({ stream });
response.text().then(console.log);
