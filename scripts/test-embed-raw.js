require('dotenv').config({ path: '.env.local' });
async function run() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${process.env.GOOGLE_GENERATIVE_AI_API_KEY}`, {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({
        model: 'models/text-embedding-004',
        content: { parts: [{ text: "test" }] }
     })
  });
  console.log(await res.text());
}
run();
