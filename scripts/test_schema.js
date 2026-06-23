const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function test() {
  try {
    const { rows } = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'semantic_cache'");
    console.log(rows);
  } catch (e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}
test();
