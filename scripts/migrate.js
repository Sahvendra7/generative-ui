const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function migrate() {
  try {
    await pool.query('CREATE EXTENSION IF NOT EXISTS vector;');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS semantic_cache (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          prompt TEXT NOT NULL,
          embedding VECTOR(768) NOT NULL,
          tool_name TEXT NOT NULL,
          tool_args JSONB NOT NULL,
          tool_result JSONB NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log("Migration successful");
  } catch (e) {
    console.error("Migration failed:", e);
  } finally {
    await pool.end();
  }
}
migrate();
