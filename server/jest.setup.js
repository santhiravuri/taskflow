const path = require('path');
const fs = require('fs');

// Load environment variables from repository root .env before tests run.
try {
    const rootEnv = path.resolve(__dirname, '../.env');
    if (fs.existsSync(rootEnv)) {
        require('dotenv').config({ path: rootEnv });
    }
} catch (e) {
    // Fail silently; tests will check for TEST_DATABASE_URL and report if missing.
}
