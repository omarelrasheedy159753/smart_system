// config/db.js — PostgreSQL connection pool
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

// If DATABASE_URL is set (Supabase), use it with SSL.
// Otherwise fall back to the local DB_* settings.
const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        max: 10,
        idleTimeoutMillis: 30000,
      }
    : {
        host:     process.env.DB_HOST     || 'localhost',
        port:     Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME     || 'smart_system',
        user:     process.env.DB_USER     || 'postgres',
        password: process.env.DB_PASSWORD,
        max: 10,
        idleTimeoutMillis: 30000,
      }
);

// Test the connection when the server starts
export async function testDbConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT current_database()');
    client.release();
    console.log(`✅ Connected to PostgreSQL database: "${result.rows[0].current_database}"`);
  } catch (err) {
    console.error('❌ Failed to connect to PostgreSQL:', err.message);
    process.exit(1);
  }
}

export default pool;
