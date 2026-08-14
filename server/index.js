const express = require('express')
const app = express()
const PORT = process.env.PORT || 4000

const boardsRouter = require('./src/routes/boards');
const tasksRouter = require('./src/routes/tasks');

app.use(express.json());

// Minimal CORS middleware to allow the Vite dev server to call the API during development.
app.use((req, res, next) => {
    const origin = req.headers.origin;
    // Allow localhost origins (covers dev servers on various ports)
    if (origin && origin.includes('localhost')) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' })
})

// Mount boards routes
app.use('/api/boards', boardsRouter);
// Mount tasks routes
app.use('/api/tasks', tasksRouter);

// Only start the server when this file is run directly, so tests can import the app.
if (require.main === module) {
    app.listen(PORT, () => {
        // simple startup log (no secrets)
        console.log(`Server listening on port ${PORT}`);
    });
}

module.exports = app;
