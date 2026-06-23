require('dotenv').config({ path: '.env.local' });
async function run() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_GENERATIVE_AI_API_KEY}`);
  const data = await res.json();
  const embeddings = data.models.filter(m => m.name.includes('embed'));
  console.log(embeddings.map(m => m.name));
}
run();
