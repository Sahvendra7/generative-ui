const { createUIMessageStreamResponse } = require('ai');
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue({ type: 'start' });
    controller.enqueue({ type: 'start-step' });
    controller.enqueue({ type: 'tool-input-start', toolCallId: 'call_123', toolName: 'testTool' });
    controller.enqueue({ type: 'tool-input-delta', toolCallId: 'call_123', inputTextDelta: '{"foo":1}' });
    controller.enqueue({ type: 'tool-input-available', toolCallId: 'call_123', toolName: 'testTool', input: {foo:1} });
    controller.enqueue({ type: 'tool-output-available', toolCallId: 'call_123', output: {bar:2} });
    controller.enqueue({ type: 'finish-step' });
    controller.enqueue({ type: 'finish', finishReason: 'tool-calls' });
    controller.close();
  }
});
const res = createUIMessageStreamResponse({ stream });
res.text().then(console.log);
