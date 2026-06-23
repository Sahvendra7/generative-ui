const { createDataStream } = require('ai');
const stream = createDataStream({
  execute: async (dataStream) => {
    dataStream.writeStartStep();
    dataStream.writeMessageAnnotation({ type: "cached" });
    // how do we write tool call?
  }
});
