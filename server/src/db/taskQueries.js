const { pool } = require('./index');

async function getTasksForBoard(boardId) {
    const res = await pool.query(
        `SELECT t.id, t.column_id, t.title, t.description, t.priority, t.position, t.created_at,
            c.name AS column_name
     FROM tasks t
     JOIN columns c ON t.column_id = c.id
     WHERE c.board_id = $1
     ORDER BY c.position, t.position`,
        [boardId]
    );
    return res.rows;
}

async function getTaskById(taskId) {
    const res = await pool.query(
        `SELECT id, column_id, title, description, priority, position, created_at
     FROM tasks WHERE id = $1`,
        [taskId]
    );
    return res.rows[0] || null;
}

async function getColumnById(columnId) {
    const res = await pool.query(
        `SELECT id, board_id, name, position, created_at FROM columns WHERE id = $1`,
        [columnId]
    );
    return res.rows[0] || null;
}

async function createTask({ column_id, title, description = null, priority = 'Medium', position = 0 }) {
    const res = await pool.query(
        `INSERT INTO tasks (column_id, title, description, priority, position)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, column_id, title, description, priority, position, created_at`,
        [column_id, title, description, priority, position]
    );
    return res.rows[0];
}

async function updateTask(taskId, fields = {}) {
    const allowed = ['column_id', 'title', 'description', 'priority', 'position'];
    const set = [];
    const vals = [];
    let idx = 1;
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(fields, key)) {
            set.push(`${key} = $${idx}`);
            vals.push(fields[key]);
            idx += 1;
        }
    }
    if (set.length === 0) return getTaskById(taskId);
    vals.push(taskId);
    const sql = `UPDATE tasks SET ${set.join(', ')} WHERE id = $${idx} RETURNING id, column_id, title, description, priority, position, created_at`;
    const res = await pool.query(sql, vals);
    return res.rows[0] || null;
}

async function deleteTask(taskId) {
    const res = await pool.query(`DELETE FROM tasks WHERE id = $1 RETURNING id`, [taskId]);
    return res.rowCount > 0;
}

async function moveTask(taskId, targetColumnId, targetPosition = 0) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const updateRes = await client.query(
            `UPDATE tasks SET column_id = $1, position = $2 WHERE id = $3 RETURNING id, column_id, position`,
            [targetColumnId, targetPosition, taskId]
        );

        await client.query('COMMIT');
        return updateRes.rows[0] || null;
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

async function filterTasksByPriority(priority, boardId) {
    const res = await pool.query(
        `SELECT t.id, t.title, t.description, t.priority, t.created_at, c.id AS column_id, c.name AS column_name
     FROM tasks t
     JOIN columns c ON t.column_id = c.id
     WHERE t.priority = $1 AND c.board_id = $2
     ORDER BY t.created_at DESC`,
        [priority, boardId]
    );
    return res.rows;
}

module.exports = {
    getTasksForBoard,
    getTaskById,
    getColumnById,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    filterTasksByPriority,
};
