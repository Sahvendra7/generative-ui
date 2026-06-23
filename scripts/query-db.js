const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function run() {
  const res = await pool.query("SELECT tool_name, tool_args, tool_result FROM semantic_cache");
  console.log(JSON.stringify(res.rows, null, 2));
  pool.end();
}
run().catch(console.error);
