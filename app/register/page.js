'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Image from 'next/image'; // Imported Image
import { FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff, FiUserPlus, FiHash, FiBriefcase } from 'react-icons/fi';
import styles from './register.module.css';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        usn: '',
        name: '',
        email: '',
        phone: '',
        department: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register, user } = useAuth();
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

    const validateForm = () => {
        if (!formData.usn || !formData.name || !formData.email || !formData.phone || !formData.password) {
            setError('All fields are required');
            return false;
        }

        if (formData.usn.length < 6 || formData.usn.length > 20) {
            setError('USN must be between 6 and 20 characters');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Please enter a valid email address');
            return false;
        }

        const phoneRegex = /^[0-9]{10,15}$/;
        if (!phoneRegex.test(formData.phone)) {
            setError('Please enter a valid phone number (10-15 digits)');
            return false;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!validateForm()) {
            setLoading(false);
            return;
        }

        const { confirmPassword, ...registerData } = formData;
        const result = await register(registerData);

        if (result.success) {
            setSuccess(true);
            setTimeout(() => {
                router.push('/login');
            }, 3000);
        } else {
            setError(result.error);
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className={styles.container}>
                <div className={styles.successBox}>
                    <div className={styles.successIcon}>✓</div>
                    <h2>Registration Successful!</h2>
                    <p>Your account has been created and is awaiting admin approval.</p>
                    <p className={styles.redirectText}>Redirecting to login page...</p>
                    <Link href="/login" className="btn btn-primary">
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.registerBox}>
                <div className={styles.registerLeft}>
                    <div className={styles.brandSection}>
                        {/* Updated Logo Section */}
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
                        <h1 className={styles.brandTitle}>Join SHRAMIC</h1>
                        <p className={styles.brandSubtitle}>Start your internship journey</p>
                    </div>

                    <div className={styles.steps}>
                        <div className={`${styles.step} ${styles.activeStep}`}>
                            <div className={styles.stepNumber}>1</div>
                            <div className={styles.stepContent}>
                                <h4>Register</h4>
                                <p>Create your account</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>2</div>
                            <div className={styles.stepContent}>
                                <h4>Approval</h4>
                                <p>Wait for admin approval</p>
                            </div>
                        </div>
                        <div className={styles.step}>
                            <div className={styles.stepNumber}>3</div>
                            <div className={styles.stepContent}>
                                <h4>Start</h4>
                                <p>Begin your internship</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.registerRight}>
                    <div className={styles.formContainer}>
                        <div className={styles.formHeader}>
                            <h2>Create Account</h2>
                            <p>Fill in your details to register</p>
                        </div>

                        {error && (
                            <div className={styles.errorAlert}>
                                <span className={styles.errorIcon}>⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>USN / ID</label>
                                    <div className={styles.inputGroup}>
                                        <FiHash className={styles.inputIcon} />
                                        <input
                                            type="text"
                                            name="usn"
                                            placeholder="Enter your USN"
                                            value={formData.usn}
                                            onChange={handleChange}
                                            className={styles.input}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Full Name</label>
                                    <div className={styles.inputGroup}>
                                        <FiUser className={styles.inputIcon} />
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="Enter your name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={styles.input}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Email Address</label>
                                    <div className={styles.inputGroup}>
                                        <FiMail className={styles.inputIcon} />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="your.email@example.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={styles.input}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Phone Number</label>
                                    <div className={styles.inputGroup}>
                                        <FiPhone className={styles.inputIcon} />
                                        <input
                                            type="tel"
                                            name="phone"
                                            placeholder="10-digit number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className={styles.input}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Department (Optional)</label>
                                <div className={styles.inputGroup}>
                                    <FiBriefcase className={styles.inputIcon} />
                                    <input
                                        type="text"
                                        name="department"
                                        placeholder="e.g., Computer Science"
                                        value={formData.department}
                                        onChange={handleChange}
                                        className={styles.input}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Password</label>
                                    <div className={styles.inputGroup}>
                                        <FiLock className={styles.inputIcon} />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            placeholder="Min. 6 characters"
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

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Confirm Password</label>
                                    <div className={styles.inputGroup}>
                                        <FiLock className={styles.inputIcon} />
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            name="confirmPassword"
                                            placeholder="Re-enter password"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className={styles.input}
                                            disabled={loading}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className={styles.eyeBtn}
                                            disabled={loading}
                                        >
                                            {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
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
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiUserPlus />
                                        <span>Create Account</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className={styles.formFooter}>
                            <p>Already have an account?</p>
                            <Link href="/login" className={styles.loginLink}>
                                Sign In
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}