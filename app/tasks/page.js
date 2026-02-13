'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';
import { FiCheckSquare, FiCircle, FiCheckCircle, FiClock, FiUser, FiAlertCircle } from 'react-icons/fi';
import styles from './tasks.module.css';

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchTasks();
    }, [filter]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/tasks/my-tasks?status=${filter}`);
            setTasks(response.data.tasks);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            setMessage({ type: 'error', text: 'Failed to load tasks' });
        } finally {
            setLoading(false);
        }
    };

    const updateTaskStatus = async (taskId, newStatus) => {
        try {
            await api.put(`/tasks/${taskId}/update`, { status: newStatus });
            setMessage({ type: 'success', text: 'Task updated successfully!' });
            fetchTasks();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to update task'
            });
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'danger';
            case 'medium': return 'warning';
            case 'low': return 'info';
            default: return 'info';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'success';
            case 'in_progress': return 'info';
            case 'pending': return 'warning';
            default: return 'info';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return FiCheckCircle;
            case 'in_progress': return FiClock;
            case 'pending': return FiCircle;
            default: return FiCircle;
        }
    };

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    const stats = {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'pending').length,
        inProgress: tasks.filter(t => t.status === 'in_progress').length,
        completed: tasks.filter(t => t.status === 'completed').length,
    };

    if (loading) {
        return (
            <ProtectedRoute>
                <Navbar />
                <div className={styles.layout}>
                    <Sidebar />
                    <main className={styles.main}>
                        <div className={styles.loading}>
                            <div className="spinner"></div>
                        </div>
                    </main>
                </div>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute>
            <Navbar />
            <div className={styles.layout}>
                <Sidebar />
                <main className={styles.main}>
                    <div className={styles.header}>
                        <div>
                            <h1>My Tasks</h1>
                            <p>Manage and track your assigned tasks</p>
                        </div>
                    </div>

                    {message.text && (
                        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                                <FiCheckSquare />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Total Tasks</span>
                                <span className={styles.statValue}>{stats.total}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                <FiCircle />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Pending</span>
                                <span className={styles.statValue}>{stats.pending}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}>
                                <FiClock />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>In Progress</span>
                                <span className={styles.statValue}>{stats.inProgress}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                <FiCheckCircle />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Completed</span>
                                <span className={styles.statValue}>{stats.completed}</span>
                            </div>
                        </div>
                    </div>

                    <div className={styles.filterSection}>
                        <div className={styles.filters}>
                            <button
                                onClick={() => setFilter('all')}
                                className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
                            >
                                All Tasks
                            </button>
                            <button
                                onClick={() => setFilter('pending')}
                                className={`${styles.filterBtn} ${filter === 'pending' ? styles.active : ''}`}
                            >
                                Pending
                            </button>
                            <button
                                onClick={() => setFilter('in_progress')}
                                className={`${styles.filterBtn} ${filter === 'in_progress' ? styles.active : ''}`}
                            >
                                In Progress
                            </button>
                            <button
                                onClick={() => setFilter('completed')}
                                className={`${styles.filterBtn} ${filter === 'completed' ? styles.active : ''}`}
                            >
                                Completed
                            </button>
                        </div>
                    </div>

                    {tasks.length > 0 ? (
                        <div className={styles.tasksGrid}>
                            {tasks.map((task) => {
                                const StatusIcon = getStatusIcon(task.status);
                                return (
                                    <div key={task.id} className={styles.taskCard}>
                                        <div className={styles.taskHeader}>
                                            <div className={styles.taskMeta}>
                                                <span className={`badge badge-${getPriorityColor(task.priority)}`}>
                                                    {task.priority}
                                                </span>
                                                <span className={`badge badge-${getStatusColor(task.status)}`}>
                                                    <StatusIcon size={12} />
                                                    {task.status.replace('_', ' ')}
                                                </span>
                                            </div>
                                            {task.due_date && isOverdue(task.due_date) && task.status !== 'completed' && (
                                                <span className={styles.overdueTag}>
                                                    <FiAlertCircle size={14} />
                                                    Overdue
                                                </span>
                                            )}
                                        </div>

                                        <h3 className={styles.taskTitle}>{task.title}</h3>

                                        {task.description && (
                                            <p className={styles.taskDescription}>{task.description}</p>
                                        )}

                                        <div className={styles.taskFooter}>
                                            <div className={styles.taskInfo}>
                                                <div className={styles.infoItem}>
                                                    <FiUser size={14} />
                                                    <span>Assigned by {task.assigned_by_name}</span>
                                                </div>
                                                {task.due_date && (
                                                    <div className={styles.infoItem}>
                                                        <FiClock size={14} />
                                                        <span>
                                                            Due: {new Date(task.due_date).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {task.status !== 'completed' && (
                                                <div className={styles.taskActions}>
                                                    {task.status === 'pending' && (
                                                        <button
                                                            onClick={() => updateTaskStatus(task.id, 'in_progress')}
                                                            className={`${styles.actionBtn} ${styles.startBtn}`}
                                                        >
                                                            Start Task
                                                        </button>
                                                    )}
                                                    {task.status === 'in_progress' && (
                                                        <button
                                                            onClick={() => updateTaskStatus(task.id, 'completed')}
                                                            className={`${styles.actionBtn} ${styles.completeBtn}`}
                                                        >
                                                            Mark Complete
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {task.completed_at && (
                                            <div className={styles.completedAt}>
                                                <FiCheckCircle size={14} />
                                                <span>
                                                    Completed on {new Date(task.completed_at).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className={styles.emptyState}>
                            <FiCheckSquare size={64} />
                            <p>No tasks found</p>
                            <span>Tasks assigned to you will appear here</span>
                        </div>
                    )}
                </main>
            </div>
        </ProtectedRoute>
    );
}