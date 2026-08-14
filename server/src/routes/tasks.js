const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasksController');

// POST /api/tasks
router.post('/', tasksController.createTask);

// GET /api/tasks/:id
router.get('/:id', tasksController.getTask);

// PUT /api/tasks/:id
router.put('/:id', tasksController.updateTask);

// DELETE /api/tasks/:id
router.delete('/:id', tasksController.deleteTask);

// PATCH /api/tasks/:id/move
router.patch('/:id/move', tasksController.moveTask);

module.exports = router;
