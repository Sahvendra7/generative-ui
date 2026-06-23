const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const { embed } = require('ai');
  const { google } = require('@ai-sdk/google');
  
  // 1. Manually insert a cache record
  const p = "Show me regional sales";
  const { embedding: e } = await embed({ model: google.textEmbeddingModel('text-embedding-004'), value: p });
  
  await pool.query(
    'INSERT INTO semantic_cache (prompt, embedding, tool_name, tool_args, tool_result) VALUES ($1, $2, $3, $4, $5)',
    [p, JSON.stringify(e), 'getRevenueByRegion', JSON.stringify({}), JSON.stringify({ type: 'pie', title: 'Cached Title', data: [{ name: 'Test', value: 100 }] })]
  );
  console.log("Inserted fake cache record.");
  
  // 2. Query via the API
  const res = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: "What is the revenue by region?" }] })
  });
  
  const text = await res.text();
  if (text.includes('Instant Semantic Cache Hit')) {
     console.log("==> CACHE HIT SUCCESSFUL");
  } else {
     console.log("==> CACHE MISS", text.substring(0, 100));
  }
  pool.end();
}
run();
