'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Image from 'next/image';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn } from 'react-icons/fi';
import styles from './login.module.css';

export default function LoginPage() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            router.push('/dashboard');
        }
    }, [user, router]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!formData.email || !formData.password) {
            setError('Please fill in all fields');
            setLoading(false);
            return;
        }

        const result = await login(formData.email, formData.password);

        if (!result.success) {
            setError(result.error);
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.loginBox}>
                <div className={styles.loginLeft}>
                    <div className={styles.brandSection}>
                        <div className={styles.brandLogoContainer}>
                            <Image
                                src="/2ae97167b2eb497fa84cd00c91c82aef.png"
                                alt="Company Logo"
                                width={120}
                                height={120}
                                style={{ objectFit: 'contain' }}
                                priority
                            />
                        </div>
                        <h1 className={styles.brandTitle}>SHRAMIC ERP</h1>
                        <p className={styles.brandSubtitle}>Intern Management System</p>
                    </div>

                    <div className={styles.features}>
                        <div className={styles.featureItem}>
                            <span className={styles.checkmark}>✓</span>
                            <span>Track attendance in real-time</span>
                        </div>
                        <div className={styles.featureItem}>
                            <span className={styles.checkmark}>✓</span>
                            <span>Manage leave requests</span>
                        </div>
                        <div className={styles.featureItem}>
                            <span className={styles.checkmark}>✓</span>
                            <span>View assigned tasks</span>
                        </div>
                        <div className={styles.featureItem}>
                            <span className={styles.checkmark}>✓</span>
                            <span>Monitor your progress</span>
                        </div>
                    </div>
                </div>

                <div className={styles.loginRight}>
                    <div className={styles.formContainer}>
                        <div className={styles.formHeader}>
                            <h2>Welcome Back!</h2>
                            <p>Sign in to continue to your account</p>
                        </div>

                        {error && (
                            <div className={styles.errorAlert}>
                                <span className={styles.errorIcon}>⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Email Address</label>
                                <div className={styles.inputGroup}>
                                    <FiMail className={styles.inputIcon} />
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={styles.input}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Password</label>
                                <div className={styles.inputGroup}>
                                    <FiLock className={styles.inputIcon} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={styles.input}
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={styles.eyeBtn}
                                        disabled={loading}
                                    >
                                        {showPassword ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className={styles.submitBtn}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <div className="spinner spinner-small"></div>
                                        <span>Signing in...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiLogIn />
                                        <span>Sign In</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className={styles.formFooter}>
                            <p>Don&apos;t have an account?</p>
                            <Link href="/register" className={styles.registerLink}>
                                Register as Intern
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}