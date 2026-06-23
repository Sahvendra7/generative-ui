const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function check() {
  const { rows } = await pool.query('SELECT prompt FROM semantic_cache');
  console.log("Cached prompts:", rows);
  pool.end();
}
check();
