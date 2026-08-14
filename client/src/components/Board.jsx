import React from 'react'
import Column from './Column'

export default function Board({ board, onEdit, onDelete, onMove }) {
    const columns = board.columns || []
    return (
        <div>
            <h2>{board.name}</h2>
            <div className="board-columns">
                {columns.map((col) => (
                    <Column key={col.id} column={col} columns={columns} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />
                ))}
            </div>
        </div>
    )
}
