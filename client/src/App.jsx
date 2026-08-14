import React, { useEffect, useState } from 'react'
import { getBoard, getBoardTasks, createTask, updateTask, deleteTask, moveTask } from './api'
import Board from './components/Board'
import TaskForm from './components/TaskForm'

export default function App() {
    const [board, setBoard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [editing, setEditing] = useState(null)
    const [priorityFilter, setPriorityFilter] = useState('All')

    async function loadBoard() {
        setLoading(true)
        setError(null)
        try {
            const b = await getBoard(1)
            setBoard(b)
        } catch (e) {
            setError(e)
        } finally {
            setLoading(false)
        }
    }

    async function loadBoardTasksWithFilter() {
        setLoading(true)
        setError(null)
        try {
            if (priorityFilter === 'All') {
                await loadBoard()
            } else {
                const res = await getBoardTasks(1, priorityFilter)
                // res contains { board_id, tasks } or { board_id, priority, tasks }
                // Map tasks into columns while preserving column structure
                if (!board) {
                    await loadBoard()
                    return
                }
                const tasks = res.tasks || res
                const columns = board.columns.map((c) => ({ ...c, tasks: tasks.filter((t) => t.column_id === c.id) }))
                setBoard({ ...board, columns })
                setLoading(false)
            }
        } catch (e) {
            setError(e)
            setLoading(false)
        }
    }

    useEffect(() => { loadBoard() }, [])

    useEffect(() => { if (board) loadBoardTasksWithFilter() }, [priorityFilter])

    async function handleCreate(payload) {
        try {
            await createTask(payload)
            setShowForm(false)
            await loadBoard()
        } catch (e) {
            alert(e.body && e.body.error ? e.body.error : 'Failed to create task')
        }
    }

    async function handleEditSubmit(payload) {
        try {
            await updateTask(editing.id, payload)
            setEditing(null)
            setShowForm(false)
            await loadBoard()
        } catch (e) {
            alert(e.body && e.body.error ? e.body.error : 'Failed to update task')
        }
    }

    async function handleDelete(task) {
        if (!window.confirm('Are you sure you want to delete this task?')) return
        try {
            await deleteTask(task.id)
            await loadBoard()
        } catch (e) {
            alert(e.body && e.body.error ? e.body.error : 'Failed to delete task')
        }
    }

    async function handleMove(task, targetColumnId) {
        try {
            await moveTask(task.id, { column_id: targetColumnId, position: 0 })
            await loadBoard()
        } catch (e) {
            alert(e.body && e.body.error ? e.body.error : 'Failed to move task')
        }
    }

    function handleEdit(task) {
        setEditing(task)
        setShowForm(true)
    }

    function handleOpenCreate() {
        setEditing(null)
        setShowForm(true)
    }

    if (loading) return <div className="app"><h1>TaskFlow</h1><p>Loading...</p></div>
    if (error) return <div className="app"><h1>TaskFlow</h1><p>Error loading board.</p></div>
    if (!board) return <div className="app"><h1>TaskFlow</h1><p>Board not found.</p></div>

    return (
        <div className="app">
            <header className="topbar">
                <div>
                    <h1>TaskFlow</h1>
                    <div className="subtitle">{board.name}</div>
                </div>
                <div className="controls">
                    <label>Priority:
                        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                            <option>All</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </label>
                    <button onClick={handleOpenCreate} className="add-btn">+ Add Task</button>
                </div>
            </header>

            <main>
                <Board board={board} onEdit={handleEdit} onDelete={handleDelete} onMove={handleMove} />
            </main>

            {showForm && (
                <div className="modal">
                    <div className="modal-content">
                        <h3>{editing ? 'Edit Task' : 'Add Task'}</h3>
                        <TaskForm columns={board.columns} initial={editing || {}} onCancel={() => setShowForm(false)} onSubmit={editing ? handleEditSubmit : handleCreate} />
                    </div>
                </div>
            )}

        </div>
    )
}
