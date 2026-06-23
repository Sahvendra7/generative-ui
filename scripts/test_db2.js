const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function test() {
  try {
    const { rows } = await pool.query('SELECT prompt, tool_name, tool_args, tool_result FROM semantic_cache WHERE tool_result IS NOT NULL LIMIT 1');
    console.log(JSON.stringify(rows[0], null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
test();
