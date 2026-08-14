import React from 'react'

export default function TaskCard({ task, columns, onEdit, onDelete, onMove }) {
    return (
        <div className={`task-card priority-${task.priority}`}>
            <div className="task-title">{task.title}</div>
            {task.description ? <div className="task-desc">{task.description}</div> : null}
            <div className="task-meta">
                <span className="priority">{task.priority}</span>
                <div className="task-actions">
                    <button onClick={() => onEdit(task)}>Edit</button>
                    <button onClick={() => onDelete(task)}>Delete</button>
                </div>
            </div>
            <div className="move-control">
                <label>Move to:
                    <select value={task.column_id} onChange={(e) => onMove(task, Number(e.target.value))}>
                        {columns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </label>
            </div>
        </div>
    )
}
