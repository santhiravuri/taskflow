// Integration tests for TaskFlow API
const request = require('supertest');

// Ensure tests run against TEST_DATABASE_URL
if (!process.env.TEST_DATABASE_URL) {
    console.error('TEST_DATABASE_URL is not set. Set it to a PostgreSQL test database before running tests.');
    process.exit(1);
}

// Use TEST_DATABASE_URL for the app's db connection
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

const app = require('../../index');

describe('Boards API', () => {
    test('GET /api/boards/1 -> 200', async () => {
        const res = await request(app).get('/api/boards/1');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('id', 1);
    });

    test('GET /api/boards/999 -> 404', async () => {
        const res = await request(app).get('/api/boards/999');
        expect(res.statusCode).toBe(404);
    });

    test('GET /api/boards/abc -> 400', async () => {
        const res = await request(app).get('/api/boards/abc');
        expect(res.statusCode).toBe(400);
    });
});

describe('Tasks API', () => {
    test('GET /api/tasks/1 -> 200', async () => {
        const res = await request(app).get('/api/tasks/1');
        expect(res.statusCode).toBe(200);
    });

    test('GET /api/tasks/999 -> 404', async () => {
        const res = await request(app).get('/api/tasks/999');
        expect(res.statusCode).toBe(404);
    });

    let createdId = null;

    test('POST /api/tasks valid -> 201', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({ column_id: 1, title: 'Test task', description: 'desc', priority: 'Medium', position: 1 });
        expect(res.statusCode).toBe(201);
        expect(res.body).toHaveProperty('id');
        createdId = res.body.id;
    });

    test('POST /api/tasks missing title -> 400', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({ column_id: 1, description: 'desc', priority: 'Medium', position: 1 });
        expect(res.statusCode).toBe(400);
    });

    test('POST /api/tasks invalid priority -> 400', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({ column_id: 1, title: 'T', priority: 'Invalid' });
        expect(res.statusCode).toBe(400);
    });

    test('POST /api/tasks nonexistent column -> 404', async () => {
        const res = await request(app)
            .post('/api/tasks')
            .send({ column_id: 9999, title: 'T' });
        expect(res.statusCode).toBe(404);
    });

    test('PUT /api/tasks/:id -> 200', async () => {
        const res = await request(app)
            .put(`/api/tasks/${createdId}`)
            .send({ title: 'Updated title' });
        expect(res.statusCode).toBe(200);
        expect(res.body.title).toBe('Updated title');
    });

    test('PATCH /api/tasks/:id/move -> 200', async () => {
        const res = await request(app)
            .patch(`/api/tasks/${createdId}/move`)
            .send({ column_id: 2, position: 0 });
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('column_id', 2);
    });

    test('DELETE /api/tasks/:id -> 204', async () => {
        const res = await request(app).delete(`/api/tasks/${createdId}`);
        expect(res.statusCode).toBe(204);
    });
});

describe('Filter tests', () => {
    test('GET /api/boards/1/tasks?priority=High -> 200', async () => {
        const res = await request(app).get('/api/boards/1/tasks?priority=High');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('tasks');
    });

    test('GET /api/boards/1/tasks?priority=Invalid -> 400', async () => {
        const res = await request(app).get('/api/boards/1/tasks?priority=Invalid');
        expect(res.statusCode).toBe(400);
    });
});
