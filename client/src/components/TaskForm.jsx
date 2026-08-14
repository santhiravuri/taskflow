import React, { useState, useEffect } from 'react'

export default function TaskForm({ columns, initial = {}, onCancel, onSubmit }) {
    const [title, setTitle] = useState(initial.title || '')
    const [description, setDescription] = useState(initial.description || '')
    const [priority, setPriority] = useState(initial.priority || 'Medium')
    const [columnId, setColumnId] = useState(initial.column_id || (columns[0] && columns[0].id) || '')
    const [error, setError] = useState(null)

    useEffect(() => {
        setTitle(initial.title || '')
        setDescription(initial.description || '')
        setPriority(initial.priority || 'Medium')
        setColumnId(initial.column_id || (columns[0] && columns[0].id) || '')
        setError(null)
    }, [initial, columns])

    function handleSubmit(e) {
        e.preventDefault()
        setError(null)
        if (!title.trim()) return setError('Title is required')
        onSubmit({ column_id: Number(columnId), title: title.trim(), description: description.trim() || null, priority, position: 0 })
    }

    return (
        <form onSubmit={handleSubmit} className="task-form">
            {error && <div className="error">{error}</div>}
            <label>Title
                <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>Description
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <label>Priority
                <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                </select>
            </label>
            <label>Column
                <select value={columnId} onChange={(e) => setColumnId(e.target.value)}>
                    {columns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </label>
            <div className="form-actions">
                <button type="button" onClick={onCancel}>Cancel</button>
                <button type="submit">Create</button>
            </div>
        </form>
    )
}
