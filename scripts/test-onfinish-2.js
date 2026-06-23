const { streamText, tool } = require('ai');
const { google } = require('@ai-sdk/google');
require('dotenv').config({ path: '.env.local' });
async function run() {
  let fired = false;
  const result = streamText({
    model: google('gemini-3.1-flash-lite'),
    prompt: 'hello',
    onFinish: async (event) => {
      fired = true;
      console.log("FIRED!");
    }
  });
  
  const res = result.toUIMessageStreamResponse();
  const reader = res.body.getReader();
  while(true) {
    const { done } = await reader.read();
    if(done) break;
  }
  console.log("Stream finished. Fired?", fired);
}
run();
