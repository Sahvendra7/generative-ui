const { createUIMessageStreamResponse } = require('ai');
const stream = new ReadableStream({
  start(controller) {
    controller.enqueue({ type: 'start' });
    controller.enqueue({ type: 'start-step' });
    controller.enqueue({ type: 'text-delta', textDelta: 'Hello!' });
    controller.enqueue({ type: 'finish-step' });
    controller.enqueue({ type: 'finish', finishReason: 'tool-calls' });
    controller.close();
  }
});
const res = createUIMessageStreamResponse({ stream });
res.text().then(console.log);
