'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';
import { FiClock, FiLogIn, FiLogOut, FiCalendar, FiMapPin, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import styles from './attendance.module.css';

export default function AttendancePage() {
    const [todayStatus, setTodayStatus] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchData();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statusRes, historyRes] = await Promise.all([
                api.get('/attendance/status'),
                api.get('/attendance/history?limit=30')
            ]);

            setTodayStatus(statusRes.data);
            setHistory(historyRes.data.records);
        } catch (error) {
            console.error('Failed to fetch attendance data:', error);
            setMessage({ type: 'error', text: 'Failed to load attendance data' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            setActionLoading(true);
            setMessage({ type: '', text: '' });
            await api.post('/attendance/checkin', {
                location: 'Office',
                notes: ''
            });
            setMessage({ type: 'success', text: 'Good Morning! Checked in successfully.' });
            fetchData();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to check in'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setActionLoading(true);
            setMessage({ type: '', text: '' });
            await api.post('/attendance/checkout', {
                notes: ''
            });
            setMessage({ type: 'success', text: 'Have a great evening! Checked out successfully.' });
            fetchData();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to check out'
            });
        } finally {
            setActionLoading(false);
        }
    };

    const formatTime = (time) => {
        return new Date(`1970-01-01T${time}`).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const calculateDuration = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return 'In Progress';

        const start = new Date(`1970-01-01T${checkIn}`);
        const end = new Date(`1970-01-01T${checkOut}`);
        const diff = (end - start) / 1000 / 60 / 60; // hours

        const hours = Math.floor(diff);
        const minutes = Math.round((diff - hours) * 60);

        return `${hours}h ${minutes}m`;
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
                            <h1>Attendance Tracker</h1>
                            <p>Manage your work hours and view history</p>
                        </div>
                    </div>

                    {message.text && (
                        <div className={`${styles.alert} ${message.type === 'success' ? styles.alertSuccess : styles.alertError}`}>
                            {message.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
                            {message.text}
                        </div>
                    )}

                    <div className={styles.dashboardGrid}>
                        {/* Clock & Actions Card */}
                        <div className={styles.clockCard}>
                            <div className={styles.clockHeader}>
                                <div className={styles.liveIndicator}>
                                    <span className={styles.blinkDot}></span> LIVE
                                </div>
                                <div className={styles.dateDisplay}>
                                    {currentTime.toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </div>
                            </div>

                            <div className={styles.timeDisplay}>
                                {currentTime.toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true
                                })}
                            </div>

                            <div className={styles.actionContainer}>
                                {todayStatus?.status === 'not_checked_in' && (
                                    <button
                                        onClick={handleCheckIn}
                                        disabled={actionLoading}
                                        className={`${styles.pushBtn} ${styles.greenBtn}`}
                                    >
                                        <span className={styles.btnShadow}></span>
                                        <span className={styles.btnEdge}></span>
                                        <span className={styles.btnFront}>
                                            {actionLoading ? 'PUNCHING IN...' : 'PUNCH IN'}
                                            <FiLogIn className={styles.btnIcon} />
                                        </span>
                                    </button>
                                )}

                                {todayStatus?.status === 'checked_in' && (
                                    <button
                                        onClick={handleCheckOut}
                                        disabled={actionLoading}
                                        className={`${styles.pushBtn} ${styles.redBtn}`}
                                    >
                                        <span className={styles.btnShadow}></span>
                                        <span className={styles.btnEdge}></span>
                                        <span className={styles.btnFront}>
                                            {actionLoading ? 'PUNCHING OUT...' : 'PUNCH OUT'}
                                            <FiLogOut className={styles.btnIcon} />
                                        </span>
                                    </button>
                                )}

                                {todayStatus?.status === 'checked_out' && (
                                    <div className={styles.completedState}>
                                        <div className={styles.completedIcon}>
                                            <FiCheckCircle />
                                        </div>
                                        <h3>Shift Completed</h3>
                                        <p>Great job today! See you tomorrow.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Today's Stats Card */}
                        <div className={styles.statsCard}>
                            <h3>Today's Activity</h3>
                            <div className={styles.statsList}>
                                <div className={styles.statRow}>
                                    <div className={styles.statIconWrapper} style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                                        <FiLogIn />
                                    </div>
                                    <div className={styles.statDetails}>
                                        <span className={styles.statLabel}>Check In</span>
                                        <span className={styles.statValue}>
                                            {todayStatus?.record?.check_in_time
                                                ? formatTime(todayStatus.record.check_in_time)
                                                : '--:--'}
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.statRow}>
                                    <div className={styles.statIconWrapper} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
                                        <FiLogOut />
                                    </div>
                                    <div className={styles.statDetails}>
                                        <span className={styles.statLabel}>Check Out</span>
                                        <span className={styles.statValue}>
                                            {todayStatus?.record?.check_out_time
                                                ? formatTime(todayStatus.record.check_out_time)
                                                : '--:--'}
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.statRow}>
                                    <div className={styles.statIconWrapper} style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                                        <FiClock />
                                    </div>
                                    <div className={styles.statDetails}>
                                        <span className={styles.statLabel}>Duration</span>
                                        <span className={styles.statValue}>
                                            {todayStatus?.record
                                                ? calculateDuration(todayStatus.record.check_in_time, todayStatus.record.check_out_time)
                                                : '--'}
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.statRow}>
                                    <div className={styles.statIconWrapper} style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                                        <FiMapPin />
                                    </div>
                                    <div className={styles.statDetails}>
                                        <span className={styles.statLabel}>Location</span>
                                        <span className={styles.statValue}>
                                            {todayStatus?.record?.location || 'Remote'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.historySection}>
                        <div className={styles.historyHeader}>
                            <h2>
                                <FiCalendar />
                                Recent History
                            </h2>
                        </div>

                        {history.length > 0 ? (
                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Check In</th>
                                            <th>Check Out</th>
                                            <th>Duration</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {history.map((record) => (
                                            <tr key={record.id}>
                                                <td>
                                                    <div className={styles.dateCell}>
                                                        <span>
                                                            {new Date(record.date).toLocaleDateString('en-US', {
                                                                weekday: 'short',
                                                                month: 'short',
                                                                day: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className={styles.monoFont}>
                                                    {record.check_in_time ? formatTime(record.check_in_time) : '-'}
                                                </td>
                                                <td className={styles.monoFont}>
                                                    {record.check_out_time ? formatTime(record.check_out_time) : '-'}
                                                </td>
                                                <td className={styles.highlightText}>
                                                    {calculateDuration(record.check_in_time, record.check_out_time)}
                                                </td>
                                                <td>
                                                    <span className={`${styles.badge} ${record.check_out_time ? styles.badgeComplete : styles.badgeProgress}`}>
                                                        {record.check_out_time ? 'Completed' : 'Working'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <FiCalendar size={64} />
                                <p>No attendance records found</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}