import { useEffect, useState } from 'react';

async function api(url, options = {}) {
    const res = await fetch(url, {
        ...options,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
    });

    if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Something went wrong.');
    }

    return res.status === 204 ? null : res.json();
}

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    useEffect(() => {
        api('/api/tasks')
            .then(setTasks)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function addTask(e) {
        e.preventDefault();
        setError('');
        try {
            const task = await api('/api/tasks', {
                method: 'POST',
                body: JSON.stringify({ title }),
            });
            setTasks((prev) => [task, ...prev]);
            setTitle('');
        } catch (err) {
            setError(err.message);
        }
    }

    async function toggleTask(task) {
        setError('');
        try {
            const updated = await api(`/api/tasks/${task.id}`, {
                method: 'PATCH',
                body: JSON.stringify({ is_done: !task.is_done }),
            });
            setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteTask(id) {
        setError('');
        try {
            await api(`/api/tasks/${id}`, { method: 'DELETE' });
            setTasks((prev) => prev.filter((t) => t.id !== id));
        } catch (err) {
            setError(err.message);
        }
    }

    function startEdit(task) {
        setEditingId(task.id);
        setEditTitle(task.title);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditTitle('');
    }

    async function saveEdit(e) {
        e.preventDefault();
        setError('');
        try {
            const updated = await api(`/api/tasks/${editingId}`, {
                method: 'PATCH',
                body: JSON.stringify({ title: editTitle }),
            });
            setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            cancelEdit();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <main className="mx-auto max-w-md p-6">
            <h1 className="mb-4 text-2xl font-bold">To-Do List</h1>

            <form onSubmit={addTask} className="mb-4 flex gap-2">
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    maxLength={255}
                    className="flex-1 rounded border border-gray-300 bg-white px-3 py-2"
                />
                <button
                    type="submit"
                    disabled={!title.trim()}
                    className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    Add
                </button>
            </form>

            {error && <p className="mb-4 text-red-600">{error}</p>}

            {loading && <p className="text-gray-500">Loading…</p>}

            {!loading && tasks.length === 0 && (
                <p className="text-gray-500">No tasks yet.</p>
            )}

            <ul className="space-y-2">
                {tasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-3 rounded bg-white px-3 py-2 shadow-sm">
                        <input
                            type="checkbox"
                            checked={task.is_done}
                            onChange={() => toggleTask(task)}
                        />
                        {editingId === task.id ? (
                            <form onSubmit={saveEdit} className="flex flex-1 gap-2">
                                <input
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Escape' && cancelEdit()}
                                    maxLength={255}
                                    autoFocus
                                    className="flex-1 rounded border border-gray-300 px-2 py-1"
                                />
                                <button
                                    type="submit"
                                    disabled={!editTitle.trim()}
                                    className="text-sm text-blue-600 hover:underline disabled:opacity-50"
                                >
                                    Save
                                </button>
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="text-sm text-gray-500 hover:underline"
                                >
                                    Cancel
                                </button>
                            </form>
                        ) : (
                            <>
                                <span className={`flex-1 ${task.is_done ? 'text-gray-400 line-through' : ''}`}>
                                    {task.title}
                                </span>
                                <button
                                    onClick={() => startEdit(task)}
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="text-sm text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </main>
    );
}
