import { pool } from './drizzle.js'

async function migrate() {
  // Minimal migration to satisfy challenge requirement
  // Creates the "links" table if it doesn't exist with the required constraints
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(`
      CREATE TABLE IF NOT EXISTS links (
        id SERIAL PRIMARY KEY,
        original_url TEXT NOT NULL,
        short_code TEXT NOT NULL UNIQUE,
        access_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS links_created_at_idx ON links (created_at);
    `)
    await client.query('COMMIT')
    console.log('Migration completed.')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Migration failed:', err)
    process.exitCode = 1
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()

