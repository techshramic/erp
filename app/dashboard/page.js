'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';
import {
    FiClock,
    FiCalendar,
    FiCheckSquare,
    FiTrendingUp,
    FiActivity,
    FiAward,
    FiArrowRight,
    FiMapPin
} from 'react-icons/fi';
import styles from './dashboard.module.css';

export default function DashboardPage() {
    const [stats, setStats] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [profileRes, attendanceRes, tasksRes] = await Promise.all([
                    api.get('/profile'),
                    api.get('/attendance/history?limit=5'),
                    api.get('/tasks/my-tasks?status=all')
                ]);

                setStats(profileRes.data.stats);
                setAttendance(attendanceRes.data.records);
                setTasks(tasksRes.data.tasks);
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return {
            day: date.getDate(),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
            full: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        };
    };

    const formatTime = (time) => {
        if (!time) return '--:--';
        return new Date(`1970-01-01T${time}`).toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true
        });
    };

    // Helper function to get performance styling
    const getPerformanceClass = (label) => {
        if (!label) return styles.perfDefault;

        const classMap = {
            'Start Working': styles.perfStart,
            'Top Performer': styles.perfTop,
            'Excellent': styles.perfExcellent,
            'Good': styles.perfGood,
            'Average': styles.perfAverage,
            'Needs Improvement': styles.perfNeedsImprovement
        };

        return classMap[label] || styles.perfDefault;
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
                    {/* Header Section */}
                    <div className={styles.header}>
                        <div className={styles.headerContent}>
                            <h1 className={styles.greeting}>
                                {getGreeting()}, <span className={styles.userName}>Intern</span>
                            </h1>
                            <p className={styles.subtitle}>Here is your daily activity overview.</p>
                        </div>
                        <div className={styles.dateBadge}>
                            <FiCalendar />
                            <span>{new Date().toLocaleDateString('en-US', {
                                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                            })}</span>
                        </div>
                    </div>

                    {/* KPI Stats Grid */}
                    <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                            <div className={`${styles.iconBox} ${styles.blueIcon}`}>
                                <FiClock />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Attendance</span>
                                <h3 className={styles.statValue}>{stats?.total_attendance || 0} <span className={styles.unit}>Days</span></h3>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={`${styles.iconBox} ${styles.orangeIcon}`}>
                                <FiCalendar />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Pending Leaves</span>
                                <h3 className={styles.statValue}>{stats?.pending_leaves || 0} <span className={styles.unit}>Reqs</span></h3>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={`${styles.iconBox} ${styles.greenIcon}`}>
                                <FiCheckSquare />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Active Tasks</span>
                                <h3 className={styles.statValue}>{stats?.active_tasks || 0} <span className={styles.unit}>Tasks</span></h3>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={`${styles.iconBox} ${styles.purpleIcon}`}>
                                <FiAward />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Performance</span>
                                <h3 className={`${styles.statValue} ${getPerformanceClass(stats?.performance_label)}`}>
                                    {stats?.performance_label || 'N/A'}
                                </h3>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Split */}
                    <div className={styles.contentGrid}>

                        {/* Left Column: Attendance */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h3><FiActivity /> Recent Attendance</h3>
                                <Link href="/attendance" className={styles.viewAll}>View All</Link>
                            </div>
                            <div className={styles.cardBody}>
                                {attendance.length > 0 ? (
                                    <div className={styles.activityFeed}>
                                        {attendance.map((record) => {
                                            const dateObj = formatDate(record.date);
                                            return (
                                                <div key={record.id} className={styles.activityItem}>
                                                    <div className={styles.dateBox}>
                                                        <span className={styles.dateDay}>{dateObj.day}</span>
                                                        <span className={styles.dateMonth}>{dateObj.month}</span>
                                                    </div>
                                                    <div className={styles.activityDetails}>
                                                        <div className={styles.activityTop}>
                                                            <span className={styles.timeRange}>
                                                                {formatTime(record.check_in_time)} - {record.check_out_time ? formatTime(record.check_out_time) : 'Working'}
                                                            </span>
                                                            <span className={`badge ${record.check_out_time ? 'badge-success' : 'badge-warning'}`}>
                                                                {record.check_out_time ? 'Present' : 'Active'}
                                                            </span>
                                                        </div>
                                                        <div className={styles.location}>
                                                            <FiMapPin size={12} />
                                                            {record.location || 'Office'}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>
                                        <div className={styles.emptyIcon}><FiClock /></div>
                                        <p>No attendance records found</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Tasks */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h3><FiCheckSquare /> Pending Tasks</h3>
                                <Link href="/tasks" className={styles.viewAll}>View All</Link>
                            </div>
                            <div className={styles.cardBody}>
                                {tasks.length > 0 ? (
                                    <div className={styles.taskList}>
                                        {tasks.slice(0, 4).map((task) => (
                                            <div key={task.id} className={styles.taskItem}>
                                                <div className={styles.taskContent}>
                                                    <h4>{task.title}</h4>
                                                    <div className={styles.taskMeta}>
                                                        <span>By: {task.assigned_by_name}</span>
                                                        {task.due_date && <span>Due: {formatDate(task.due_date).full}</span>}
                                                    </div>
                                                </div>
                                                <div className={styles.taskStatus}>
                                                    <span className={`badge ${task.priority === 'high' ? 'badge-danger' :
                                                        task.priority === 'medium' ? 'badge-warning' : 'badge-info'
                                                        }`}>
                                                        {task.priority}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>
                                        <div className={styles.emptyIcon}><FiCheckSquare /></div>
                                        <p>No pending tasks</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions Footer */}
                    <div className={styles.quickActionsSection}>
                        <h3 className={styles.sectionTitle}>Quick Actions</h3>
                        <div className={styles.actionsGrid}>
                            <Link href="/attendance" className={styles.actionCard}>
                                <div className={styles.actionIcon}><FiClock /></div>
                                <div className={styles.actionText}>
                                    <h4>Punch In/Out</h4>
                                    <p>Manage daily attendance</p>
                                </div>
                                <FiArrowRight className={styles.arrowIcon} />
                            </Link>

                            <Link href="/leaves" className={styles.actionCard}>
                                <div className={styles.actionIcon}><FiCalendar /></div>
                                <div className={styles.actionText}>
                                    <h4>Apply Leave</h4>
                                    <p>Request time off</p>
                                </div>
                                <FiArrowRight className={styles.arrowIcon} />
                            </Link>

                            <Link href="/tasks" className={styles.actionCard}>
                                <div className={styles.actionIcon}><FiCheckSquare /></div>
                                <div className={styles.actionText}>
                                    <h4>My Tasks</h4>
                                    <p>View assignments</p>
                                </div>
                                <FiArrowRight className={styles.arrowIcon} />
                            </Link>

                            <Link href="/profile" className={styles.actionCard}>
                                <div className={styles.actionIcon}><FiTrendingUp /></div>
                                <div className={styles.actionText}>
                                    <h4>My Profile</h4>
                                    <p>Edit details & photo</p>
                                </div>
                                <FiArrowRight className={styles.arrowIcon} />
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}