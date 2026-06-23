async function ask(question) {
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
  
  console.log("Status:", res.status);
  console.log("Headers:");
  for(let [k,v] of res.headers.entries()) console.log(k, ":", v);
  console.log("\nBody:");
  console.log(await res.text());
}
ask("What is the revenue by region?");
