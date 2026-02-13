'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';
import { FiCalendar, FiPlus, FiX, FiCheckCircle, FiXCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import styles from './leaves.module.css';

export default function LeavesPage() {
    const [leaves, setLeaves] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [formData, setFormData] = useState({
        leave_type: 'sick',
        start_date: '',
        end_date: '',
        reason: '',
    });

    useEffect(() => {
        fetchLeaves();
    }, []);

    const fetchLeaves = async () => {
        try {
            setLoading(true);
            const response = await api.get('/leave/my-requests');
            setLeaves(response.data.requests);
        } catch (error) {
            console.error('Failed to fetch leaves:', error);
            setMessage({ type: 'error', text: 'Failed to load leave requests' });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (!formData.start_date || !formData.end_date || !formData.reason) {
            setMessage({ type: 'error', text: 'Please fill in all required fields' });
            return;
        }

        if (new Date(formData.end_date) < new Date(formData.start_date)) {
            setMessage({ type: 'error', text: 'End date cannot be before start date' });
            return;
        }

        try {
            setSubmitting(true);
            await api.post('/leave/request', formData);
            setMessage({ type: 'success', text: 'Leave request submitted successfully!' });
            setShowModal(false);
            setFormData({
                leave_type: 'sick',
                start_date: '',
                end_date: '',
                reason: '',
            });
            fetchLeaves();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to submit leave request'
            });
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved': return FiCheckCircle;
            case 'rejected': return FiXCircle;
            case 'pending': return FiClock;
            default: return FiClock;
        }
    };

    const calculateDays = (start, end) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    };

    const stats = {
        total: leaves.length,
        pending: leaves.filter(l => l.status === 'pending').length,
        approved: leaves.filter(l => l.status === 'approved').length,
        rejected: leaves.filter(l => l.status === 'rejected').length,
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
                        <div className={styles.headerText}>
                            <h1>Leave Requests</h1>
                            <p>Manage and track your leave applications</p>
                        </div>
                        <button
                            onClick={() => setShowModal(true)}
                            className={styles.createBtn}
                        >
                            <FiPlus />
                            <span>Request Leave</span>
                        </button>
                    </div>

                    {message.text && (
                        <div className={`${styles.alert} ${message.type === 'success' ? styles.alertSuccess : styles.alertError}`}>
                            {message.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
                            {message.text}
                        </div>
                    )}

                    <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                                <FiCalendar />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Total</span>
                                <span className={styles.statValue}>{stats.total}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                                <FiClock />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Pending</span>
                                <span className={styles.statValue}>{stats.pending}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                <FiCheckCircle />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Approved</span>
                                <span className={styles.statValue}>{stats.approved}</span>
                            </div>
                        </div>

                        <div className={styles.statCard}>
                            <div className={styles.statIcon} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
                                <FiXCircle />
                            </div>
                            <div className={styles.statInfo}>
                                <span className={styles.statLabel}>Rejected</span>
                                <span className={styles.statValue}>{stats.rejected}</span>
                            </div>
                        </div>
                    </div>

                    {leaves.length > 0 ? (
                        <div className={styles.leavesGrid}>
                            {leaves.map((leave) => {
                                const StatusIcon = getStatusIcon(leave.status);
                                const days = calculateDays(leave.start_date, leave.end_date);

                                return (
                                    <div key={leave.id} className={styles.leaveCard}>
                                        <div className={styles.cardTop}>
                                            <div className={styles.leaveType}>
                                                <span className={styles.typeIcon}>
                                                    <FiCalendar />
                                                </span>
                                                <span className={styles.typeText}>{leave.leave_type.replace('_', ' ')}</span>
                                            </div>
                                            <span className={`${styles.statusBadge} ${styles[leave.status]}`}>
                                                <StatusIcon size={14} />
                                                {leave.status}
                                            </span>
                                        </div>

                                        <div className={styles.datesContainer}>
                                            <div className={styles.dateGroup}>
                                                <label>Start</label>
                                                <span>
                                                    {new Date(leave.start_date).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                            <div className={styles.dateArrow}>→</div>
                                            <div className={styles.dateGroup}>
                                                <label>End</label>
                                                <span>
                                                    {new Date(leave.end_date).toLocaleDateString('en-US', {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                            <div className={styles.durationBadge}>
                                                {days} Day{days > 1 ? 's' : ''}
                                            </div>
                                        </div>

                                        <div className={styles.reasonSection}>
                                            <label>Reason</label>
                                            <p>{leave.reason}</p>
                                        </div>

                                        {leave.admin_remarks && (
                                            <div className={styles.adminSection}>
                                                <label>Admin Remarks</label>
                                                <p>{leave.admin_remarks}</p>
                                            </div>
                                        )}

                                        <div className={styles.cardFooter}>
                                            <span className={styles.footerDate}>
                                                Applied on {new Date(leave.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIcon}><FiCalendar /></div>
                            <h3>No Leave Requests</h3>
                            <p>You haven't submitted any leave requests yet.</p>
                        </div>
                    )}

                    {/* Modal */}
                    {showModal && (
                        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
                            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                                <div className={styles.modalHeader}>
                                    <h2>Request Leave</h2>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className={styles.closeBtn}
                                    >
                                        <FiX />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className={styles.form}>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Leave Type</label>
                                        <div className={styles.selectWrapper}>
                                            <select
                                                name="leave_type"
                                                value={formData.leave_type}
                                                onChange={handleChange}
                                                className={styles.select}
                                                disabled={submitting}
                                            >
                                                <option value="sick">Sick Leave</option>
                                                <option value="casual">Casual Leave</option>
                                                <option value="vacation">Vacation Leave</option>
                                                <option value="emergency">Emergency Leave</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className={styles.formRow}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>Start Date</label>
                                            <input
                                                type="date"
                                                name="start_date"
                                                value={formData.start_date}
                                                onChange={handleChange}
                                                className={styles.input}
                                                min={new Date().toISOString().split('T')[0]}
                                                disabled={submitting}
                                                required
                                            />
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>End Date</label>
                                            <input
                                                type="date"
                                                name="end_date"
                                                value={formData.end_date}
                                                onChange={handleChange}
                                                className={styles.input}
                                                min={formData.start_date || new Date().toISOString().split('T')[0]}
                                                disabled={submitting}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Reason</label>
                                        <textarea
                                            name="reason"
                                            value={formData.reason}
                                            onChange={handleChange}
                                            className={styles.textarea}
                                            placeholder="Explain why you need leave..."
                                            rows="4"
                                            disabled={submitting}
                                            required
                                        />
                                    </div>

                                    <div className={styles.modalFooter}>
                                        <button
                                            type="button"
                                            onClick={() => setShowModal(false)}
                                            className={styles.cancelBtn}
                                            disabled={submitting}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className={styles.submitBtn}
                                            disabled={submitting}
                                        >
                                            {submitting ? 'Submitting...' : 'Submit Request'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </ProtectedRoute>
    );
}