import React from 'react'
import TaskCard from './TaskCard'

export default function Column({ column, columns, onEdit, onDelete, onMove }) {
    return (
        <div className="column">
            <h3>{column.name}</h3>
            <div className="tasks-list">
                {column.tasks && column.tasks.length > 0 ? column.tasks.map((t) => (
                    <TaskCard key={t.id} task={t} columns={columns} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />
                )) : <div className="empty">No tasks</div>}
            </div>
        </div>
    )
}
