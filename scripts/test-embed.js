const { embed } = require('ai');
const { google } = require('@ai-sdk/google');
require('dotenv').config({ path: '.env.local' });
async function run() {
  try {
    const { embedding } = await embed({ model: google.textEmbeddingModel('text-embedding-004'), value: "test" });
    console.log("text-embedding-004 works. len:", embedding.length);
  } catch (e) {
    console.log("text-embedding-004 failed:", e.message);
  }
  
  try {
    const { embedding } = await embed({ model: google.textEmbeddingModel('embedding-001'), value: "test" });
    console.log("embedding-001 works. len:", embedding.length);
  } catch (e) {
    console.log("embedding-001 failed:", e.message);
  }
}
run();
