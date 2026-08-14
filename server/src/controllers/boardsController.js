const boardQueries = require('../db/boardQueries');
const taskQueries = require('../db/taskQueries');

function parsePositiveInt(value) {
    const n = Number(value);
    if (!Number.isInteger(n) || n <= 0) return null;
    return n;
}

async function getBoard(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'board id must be a positive integer' });

    try {
        const board = await boardQueries.getBoardWithColumnsAndTasks(id);
        if (!board) return res.status(404).json({ error: 'board not found' });
        return res.status(200).json(board);
    } catch (err) {
        console.error('Error fetching board:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

async function getBoardTasks(req, res) {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'board id must be a positive integer' });

    try {
        const board = await boardQueries.getBoardById(id);
        if (!board) return res.status(404).json({ error: 'board not found' });

        const { priority } = req.query;
        if (priority) {
            if (!['Low', 'Medium', 'High'].includes(priority)) return res.status(400).json({ error: 'invalid priority filter' });
            const tasks = await taskQueries.filterTasksByPriority(priority, id);
            return res.status(200).json({ board_id: id, priority, tasks });
        }

        const tasks = await taskQueries.getTasksForBoard(id);
        return res.status(200).json({ board_id: id, tasks });
    } catch (err) {
        console.error('Error fetching tasks for board:', err.message);
        return res.status(500).json({ error: 'internal server error' });
    }
}

module.exports = {
    getBoard,
    getBoardTasks,
};
