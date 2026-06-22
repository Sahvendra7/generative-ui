import pool from './db';
import 'dotenv/config';

async function seed() {
  const client = await pool.connect();

  try {
    console.log('🌱 Creating tables...');

    await client.query(`
      DROP TABLE IF EXISTS sales;

      CREATE TABLE sales (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        product_name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        region VARCHAR(50) NOT NULL,
        tier VARCHAR(20) NOT NULL,
        units_sold INTEGER NOT NULL,
        revenue NUMERIC(10, 2) NOT NULL,
        customer_name VARCHAR(100) NOT NULL
      );
    `);

    console.log('✅ Table created. Seeding 15000 rows...');

    const categories = ['SaaS', 'Hardware', 'Consulting', 'Support'];
    const regions = ['North', 'South', 'East', 'West', 'International'];
    const tiers = ['Starter', 'Pro', 'Enterprise'];
    const products = [
      'Analytics Suite', 'CRM Pro', 'DataPipeline',
      'CloudStorage', 'AI Assistant', 'Security Shield',
      'DevOps Kit', 'HR Manager'
    ];

    const BATCH_SIZE = 5000;
    for (let i = 0; i < 15000; i += BATCH_SIZE) {
      const values: string[] = [];
      const params: (string | number)[] = [];
      let paramIndex = 1;

      for (let j = 0; j < BATCH_SIZE; j++) {
        const date = new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        const product = products[Math.floor(Math.random() * products.length)];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const region = regions[Math.floor(Math.random() * regions.length)];
        const tier = tiers[Math.floor(Math.random() * tiers.length)];
        const units = Math.floor(Math.random() * 50) + 1;
        const revenue = (units * (Math.random() * 500 + 50)).toFixed(2);
        const customer = `Customer_${Math.floor(Math.random() * 1000)}`;

        values.push(`($${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++}, $${paramIndex++})`);
        params.push(
          date.toISOString().split('T')[0],
          product, category, region, tier,
          units, revenue, customer
        );
      }

      await client.query(
        `INSERT INTO sales (date, product_name, category, region, tier, units_sold, revenue, customer_name) VALUES ${values.join(',')}`,
        params
      );
    }

    console.log('✅ 15000 rows seeded successfully!');
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(console.error);