const express = require('express');
const router = express.Router();
const boardsController = require('../controllers/boardsController');

// GET /api/boards/:id
router.get('/:id', boardsController.getBoard);

// GET /api/boards/:id/tasks
router.get('/:id/tasks', boardsController.getBoardTasks);

module.exports = router;
