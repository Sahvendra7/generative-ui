async function ask(question) {
  console.log(`\n\nQ: ${question}`);
  const res = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: question }] })
  });
  
  const text = await res.text();
  if (text.includes('Instant Semantic Cache Hit')) {
     console.log("==> CACHE HIT SUCCESSFUL");
  } else {
     console.log("==> LLM INVOCATION (CACHE MISS)");
  }
}

async function run() {
  await ask("Show me regional sales");
  // Wait a few seconds to let onFinish write to DB
  await new Promise(r => setTimeout(r, 4000));
  await ask("What is the revenue by region?");
}
run();
