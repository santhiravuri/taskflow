const { pool, testConnection } = require('./index');

async function run() {
    try {
        const r = await testConnection();
        console.log('Database connection OK:', r);
        await pool.end();
        process.exit(0);
    } catch (err) {
        console.error('Database connection failed:', err.message);
        // ensure pool is closed if it was created
        try { await pool.end(); } catch (e) { }
        process.exit(1);
    }
}

if (require.main === module) run();
