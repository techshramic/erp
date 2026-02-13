'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiCalendar, FiEdit2, FiSave, FiX, FiCamera, FiHash } from 'react-icons/fi';
import styles from './profile.module.css';

export default function ProfilePage() {
    const { user, checkAuth } = useAuth();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        department: '',
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await api.get('/profile');
            setProfile(response.data.user);
            setStats(response.data.stats);
            setFormData({
                name: response.data.user.name,
                phone: response.data.user.phone || '',
                department: response.data.user.department || '',
            });
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            setMessage({ type: 'error', text: 'Failed to load profile' });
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

        try {
            setSaving(true);
            await api.put('/profile/update', formData);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            setIsEditing(false);
            fetchProfile();
            checkAuth();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to update profile'
            });
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            name: profile.name,
            phone: profile.phone || '',
            department: profile.department || '',
        });
        setIsEditing(false);
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setMessage({ type: 'error', text: 'Please select an image file' });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage({ type: 'error', text: 'Image size should be less than 5MB' });
            return;
        }

        try {
            const formData = new FormData();
            formData.append('file', file);

            await api.post('/profile/upload-picture', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setMessage({ type: 'success', text: 'Profile picture updated!' });
            fetchProfile();
            checkAuth();
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.error || 'Failed to upload image'
            });
        }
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
                        <h1>My Profile</h1>
                        <p>View and manage your profile information</p>
                    </div>

                    {message.text && (
                        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className={styles.profileGrid}>
                        <div className={styles.profileCard}>
                            <div className={styles.avatarSection}>
                                <div className={styles.avatarWrapper}>
                                    {profile?.profile_picture ? (
                                        <img
                                            src={`${process.env.NEXT_PUBLIC_API_URL}/static/uploads/${profile.profile_picture}`}
                                            alt={profile.name}
                                            className={styles.avatar}
                                        />
                                    ) : (
                                        <div className={styles.avatarPlaceholder}>
                                            {profile?.name?.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <label className={styles.uploadBtn}>
                                        <FiCamera />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            style={{ display: 'none' }}
                                        />
                                    </label>
                                </div>
                                <div className={styles.profileInfo}>
                                    <h2>{profile?.name}</h2>
                                    <p className={styles.usn}>{profile?.usn}</p>
                                    <span className={`badge badge-${profile?.status === 'approved' ? 'success' : 'warning'}`}>
                                        {profile?.status}
                                    </span>
                                </div>
                            </div>

                            <div className={styles.statsSection}>
                                <div className={styles.statItem}>
                                    <span className={styles.statValue}>{stats?.total_attendance || 0}</span>
                                    <span className={styles.statLabel}>Total Attendance</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statValue}>{stats?.pending_leaves || 0}</span>
                                    <span className={styles.statLabel}>Pending Leaves</span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statValue}>{stats?.active_tasks || 0}</span>
                                    <span className={styles.statLabel}>Active Tasks</span>
                                </div>
                            </div>
                        </div>

                        <div className={styles.detailsCard}>
                            <div className={styles.cardHeader}>
                                <h3>Personal Information</h3>
                                {!isEditing ? (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className={styles.editBtn}
                                    >
                                        <FiEdit2 />
                                        <span>Edit Profile</span>
                                    </button>
                                ) : (
                                    <div className={styles.editActions}>
                                        <button
                                            onClick={handleCancel}
                                            className={styles.cancelBtn}
                                            disabled={saving}
                                        >
                                            <FiX />
                                            <span>Cancel</span>
                                        </button>
                                        <button
                                            onClick={handleSubmit}
                                            className={styles.saveBtn}
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <>
                                                    <div className="spinner spinner-small"></div>
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FiSave />
                                                    <span>Save</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className={styles.cardBody}>
                                {isEditing ? (
                                    <form onSubmit={handleSubmit} className={styles.form}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>
                                                <FiUser /> Full Name
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className={styles.input}
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>
                                                <FiPhone /> Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Enter phone number"
                                                disabled={saving}
                                            />
                                        </div>

                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>
                                                <FiBriefcase /> Department
                                            </label>
                                            <input
                                                type="text"
                                                name="department"
                                                value={formData.department}
                                                onChange={handleChange}
                                                className={styles.input}
                                                placeholder="Enter department"
                                                disabled={saving}
                                            />
                                        </div>
                                    </form>
                                ) : (
                                    <div className={styles.infoGrid}>
                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiHash />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>USN / ID</span>
                                                <span className={styles.infoValue}>{profile?.usn}</span>
                                            </div>
                                        </div>

                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiUser />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>Full Name</span>
                                                <span className={styles.infoValue}>{profile?.name}</span>
                                            </div>
                                        </div>

                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiMail />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>Email Address</span>
                                                <span className={styles.infoValue}>{profile?.email}</span>
                                            </div>
                                        </div>

                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiPhone />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>Phone Number</span>
                                                <span className={styles.infoValue}>{profile?.phone || 'Not provided'}</span>
                                            </div>
                                        </div>

                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiBriefcase />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>Department</span>
                                                <span className={styles.infoValue}>{profile?.department || 'Not specified'}</span>
                                            </div>
                                        </div>

                                        <div className={styles.infoItem}>
                                            <div className={styles.infoIcon}>
                                                <FiCalendar />
                                            </div>
                                            <div className={styles.infoContent}>
                                                <span className={styles.infoLabel}>Joining Date</span>
                                                <span className={styles.infoValue}>
                                                    {profile?.joining_date ? new Date(profile.joining_date).toLocaleDateString('en-US', {
                                                        month: 'long',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    }) : 'N/A'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}