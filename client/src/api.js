const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

async function request(path, opts) {
    const res = await fetch(`${API_BASE}${path}`, opts);
    if (!res.ok) {
        const err = new Error('API error');
        err.status = res.status;
        try { err.body = await res.json(); } catch (e) { }
        throw err;
    }
    // No content
    if (res.status === 204) return null;
    return res.json();
}

export function getBoard(id = 1) {
    return request(`/api/boards/${id}`);
}

export function getBoardTasks(boardId = 1, priority) {
    const q = priority ? `?priority=${encodeURIComponent(priority)}` : '';
    return request(`/api/boards/${boardId}/tasks${q}`);
}

export function createTask(payload) {
    return request(`/api/tasks`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

export function updateTask(id, payload) {
    return request(`/api/tasks/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

export function deleteTask(id) {
    return request(`/api/tasks/${id}`, { method: 'DELETE' });
}

export function moveTask(id, payload) {
    return request(`/api/tasks/${id}/move`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
}

export default { getBoard, getBoardTasks, createTask, updateTask, deleteTask, moveTask };
