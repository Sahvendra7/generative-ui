const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  await pool.query('DROP TABLE IF EXISTS semantic_cache;');
  await pool.query(`
    CREATE TABLE semantic_cache (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        prompt TEXT NOT NULL,
        embedding VECTOR(3072) NOT NULL,
        tool_name TEXT NOT NULL,
        tool_args JSONB NOT NULL,
        tool_result JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  await pool.query('CREATE INDEX IF NOT EXISTS idx_semantic_cache_embedding ON semantic_cache USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);');
  console.log("Database recreated with 3072 dimensions.");
  pool.end();
}
run();
