const path = require('path');
const { Pool } = require('pg');

// Load environment variables from the repository root .env if present.
// Do not log or expose secrets.
try {
    const envPath = path.resolve(__dirname, '../../../.env');
    require('dotenv').config({ path: envPath });
} catch (e) {
    // If dotenv isn't available or file is missing, we silently continue.
}

// Allow tests to override the database via TEST_DATABASE_URL
const connectionString = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

async function testConnection() {
    if (!connectionString) {
        throw new Error('DATABASE_URL or TEST_DATABASE_URL environment variable is not set');
    }
    const res = await pool.query('SELECT 1 AS ok');
    return res.rows[0];
}

module.exports = { pool, testConnection };
