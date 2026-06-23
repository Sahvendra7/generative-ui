const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const { rows } = await pool.query(`
     SELECT a.prompt as p1, b.prompt as p2, a.embedding <=> b.embedding as dist
     FROM semantic_cache a, semantic_cache b
     WHERE a.id != b.id
  `);
  console.log(rows);
  pool.end();
}
run();
