import 'dotenv/config';
import pool from '../src/lib/db';
async function test() {
  const { rows } = await pool.query('SELECT prompt, tool_name, tool_args, tool_result FROM semantic_cache LIMIT 1');
  console.log(JSON.stringify(rows[0], null, 2));
  process.exit(0);
}
test();
