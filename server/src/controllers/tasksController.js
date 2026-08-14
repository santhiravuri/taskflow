const taskQueries = require('../db/taskQueries');

function parsePositiveInt(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n <= 0) return null;
    return n;
}

function parseNonNegativeInt(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 0) return null;
    return n;
}

function validatePriority(p) {
    return p === 'Low' || p === 'Medium' || p === 'High';
}

async function createTask(req, res) {
    const { column_id, title, description, priority, position } = req.body;

    const colId = parsePositiveInt(column_id);
    if (!colId) return res.status(400).json({ error: 'column_id must be a positive integer' });
    if (!title || typeof title !== 'string' || title.trim() === '') return res.status(400).json({ error: 'title is required' });
    if (priority && !validatePriority(priority)) return res.status(400).json({ error: 'priority must be Low, Medium, or High' });
    if (position !== undefined && parseNonNegativeInt(position) === null) return res.status(400).json({ error: 'position must be a non-negative integer' });

    try {
        const column = await taskQueries.getColumnById(colId);
        if (!column) return res.status(404).json({ error: 'target column not found' });

        const created = await taskQueries.createTask({ column_id: colId, title: title.trim(), description: description || null, priority: priority || 'Medium', position: position || 0 });
        return res.status(201).json(created);
    } catch (err) {
        console.error('Error creating task:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

async function getTask(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'task id must be a positive integer' });

    try {
        const task = await taskQueries.getTaskById(id);
        if (!task) return res.status(404).json({ error: 'task not found' });
        return res.status(200).json(task);
    } catch (err) {
        console.error('Error fetching task:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

async function updateTask(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'task id must be a positive integer' });

    const fields = {};
    const allowed = ['column_id', 'title', 'description', 'priority', 'position'];
    for (const k of allowed) {
        if (Object.prototype.hasOwnProperty.call(req.body, k)) fields[k] = req.body[k];
    }

    if (Object.keys(fields).length === 0) return res.status(400).json({ error: 'no valid fields provided for update' });

    if (fields.column_id !== undefined) {
        const colId = parsePositiveInt(fields.column_id);
        if (!colId) return res.status(400).json({ error: 'column_id must be a positive integer' });
        const column = await taskQueries.getColumnById(colId);
        if (!column) return res.status(404).json({ error: 'target column not found' });
        fields.column_id = colId;
    }

    if (fields.title !== undefined) {
        if (typeof fields.title !== 'string' || fields.title.trim() === '') return res.status(400).json({ error: 'title must be a non-empty string' });
        fields.title = fields.title.trim();
    }

    if (fields.priority !== undefined) {
        if (!validatePriority(fields.priority)) return res.status(400).json({ error: 'priority must be Low, Medium, or High' });
    }

    if (fields.position !== undefined) {
        if (parseNonNegativeInt(fields.position) === null) return res.status(400).json({ error: 'position must be a non-negative integer' });
    }

    try {
        // Ensure task exists
        const existing = await taskQueries.getTaskById(id);
        if (!existing) return res.status(404).json({ error: 'task not found' });

        const updated = await taskQueries.updateTask(id, fields);
        return res.status(200).json(updated);
    } catch (err) {
        console.error('Error updating task:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

async function deleteTask(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'task id must be a positive integer' });

    try {
        const existing = await taskQueries.getTaskById(id);
        if (!existing) return res.status(404).json({ error: 'task not found' });

        const ok = await taskQueries.deleteTask(id);
        if (ok) return res.status(204).send();
        return res.status(500).json({ error: 'failed to delete task' });
    } catch (err) {
        console.error('Error deleting task:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

async function moveTask(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'task id must be a positive integer' });

    const { column_id, position } = req.body;
    const colId = parsePositiveInt(column_id);
    if (!colId) return res.status(400).json({ error: 'column_id must be a positive integer' });
    if (position !== undefined && parseNonNegativeInt(position) === null) return res.status(400).json({ error: 'position must be a non-negative integer' });

    try {
        const existing = await taskQueries.getTaskById(id);
        if (!existing) return res.status(404).json({ error: 'task not found' });

        const column = await taskQueries.getColumnById(colId);
        if (!column) return res.status(404).json({ error: 'target column not found' });

        const updated = await taskQueries.moveTask(id, colId, position || 0);
        return res.status(200).json(updated);
    } catch (err) {
        console.error('Error moving task:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

module.exports = {
    createTask,
    getTask,
    updateTask,
    deleteTask,
    moveTask,
};
