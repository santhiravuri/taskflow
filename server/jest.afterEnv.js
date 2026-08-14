// Ensure the shared pg Pool is closed after the test run to avoid open handles.
// This file is loaded via Jest's `setupFilesAfterEnv` configuration.
try {
    const { pool } = require('./src/db/index');

    if (!global.__PG_POOL_REGISTERED) {
        global.__PG_POOL_REGISTERED = true;
        afterAll(async () => {
            try {
                await pool.end();
            } catch (e) {
                // ignore errors during shutdown
            }
        });
    }
} catch (e) {
    // If loading the pool fails, do not crash tests here; tests will fail elsewhere with clearer errors.
}
