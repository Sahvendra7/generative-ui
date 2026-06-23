async function ask(question) {
  console.log(`\n\nQ: ${question}`);
  const msg = {
    id: Math.random().toString(),
    role: 'user',
    parts: [{ type: 'text', text: question }]
  };
  const res = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [msg] })
  });
  
  if (res.status !== 200) {
     console.log("==> HTTP ERROR:", res.status, await res.text());
     return;
  }
  
  const text = await res.text();
  if (text.includes('Instant Semantic Cache Hit')) {
     console.log("==> CACHE HIT SUCCESSFUL");
  } else {
     console.log("==> LLM INVOCATION (CACHE MISS)");
  }
}

async function run() {
  await ask("Show me regional sales");
  await new Promise(r => setTimeout(r, 6000));
  await ask("What is the revenue by region?");
}
run();
