const { pool } = require('./index');

async function getBoardById(boardId) {
    const res = await pool.query(
        `SELECT id, name, created_at FROM boards WHERE id = $1`,
        [boardId]
    );
    return res.rows[0] || null;
}

async function getBoardWithColumnsAndTasks(boardId) {
    // Fetch board
    const board = await getBoardById(boardId);
    if (!board) return null;

    // Fetch columns for the board
    const colsRes = await pool.query(
        `SELECT id, board_id, name, position, created_at
     FROM columns
     WHERE board_id = $1
     ORDER BY position`,
        [boardId]
    );
    const columns = colsRes.rows;

    if (columns.length === 0) {
        board.columns = [];
        return board;
    }

    const columnIds = columns.map((c) => c.id);

    // Fetch tasks for these columns
    const tasksRes = await pool.query(
        `SELECT id, column_id, title, description, priority, position, created_at
     FROM tasks
     WHERE column_id = ANY($1)
     ORDER BY position`,
        [columnIds]
    );
    const tasks = tasksRes.rows;

    // Attach tasks to their columns
    const tasksByColumn = new Map();
    for (const t of tasks) {
        if (!tasksByColumn.has(t.column_id)) tasksByColumn.set(t.column_id, []);
        tasksByColumn.get(t.column_id).push(t);
    }

    board.columns = columns.map((c) => ({
        ...c,
        tasks: tasksByColumn.get(c.id) || [],
    }));

    return board;
}

module.exports = {
    getBoardById,
    getBoardWithColumnsAndTasks,
};
