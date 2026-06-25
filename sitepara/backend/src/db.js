// Postgres access layer: connection pool, schema bootstrap, and product seeding.
const { Pool } = require('pg');
const { PRODUCTS } = require('./products');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on('error', (err) => {
  // Avoid crashing the whole process on idle client errors (e.g. DB restart).
  console.error('Unexpected Postgres pool error:', err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

// Postgres can take a few seconds to accept connections after `docker compose up`,
// even with a healthcheck. Retry instead of crashing immediately.
async function waitForDb(retries = 30, delayMs = 1500) {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      console.log(`Waiting for database... (${i + 1}/${retries}) ${err.message}`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw new Error('Database not reachable after retries');
}

async function createSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      cat TEXT NOT NULL,
      name TEXT NOT NULL,
      "desc" TEXT NOT NULL,
      fiche_technique JSONB NOT NULL DEFAULT '[]',
      sorts JSONB NOT NULL DEFAULT '[]'
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY,
      buyer_name TEXT NOT NULL,
      buyer_phone TEXT NOT NULL,
      buyer_notes TEXT,
      payment_method TEXT NOT NULL,
      payment_url TEXT,
      momo_ref TEXT,
      items JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

// Upsert the in-repo product catalogue into the DB on every startup, so
// editing backend/src/products.js and restarting the backend is enough
// to keep the database in sync (no separate migration step needed).
async function seedProducts() {
  for (const p of PRODUCTS) {
    await pool.query(
      `INSERT INTO products (id, cat, name, "desc", fiche_technique, sorts)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         cat = EXCLUDED.cat,
         name = EXCLUDED.name,
         "desc" = EXCLUDED.desc,
         fiche_technique = EXCLUDED.fiche_technique,
         sorts = EXCLUDED.sorts`,
      [
        p.id,
        p.cat,
        p.name,
        p.desc,
        JSON.stringify(p.ficheTechnique || []),
        JSON.stringify(p.sorts || [])
      ]
    );
  }
}

async function initDb() {
  await waitForDb();
  await createSchema();
  await seedProducts();
}

module.exports = { query, initDb, pool };
