'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Image from 'next/image'; // 1. Import this
import styles from './page.module.css';

export default function Home() {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className={styles.loading}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.hero}>
                <div className={styles.heroContent}>
                    <h1 className={styles.title}>
                        Welcome to <span className={styles.brand}>SHRAMIC ERP</span>
                    </h1>
                    <p className={styles.subtitle}>
                        Professional Intern Management & Attendance Tracking System
                    </p>
                    <div className={styles.features}>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Real-time Attendance Tracking</span>
                        </div>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Leave Management</span>
                        </div>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Task Assignment</span>
                        </div>
                        <div className={styles.feature}>
                            <span className={styles.featureIcon}>✓</span>
                            <span>Performance Analytics</span>
                        </div>
                    </div>
                    <div className={styles.buttons}>
                        <Link href="/login" className="btn btn-primary">
                            Login
                        </Link>
                        <Link href="/register" className="btn btn-outline">
                            Register as Intern
                        </Link>
                    </div>
                </div>
                <div className={styles.heroImage}>
                    <div className={styles.imageCard}>
                        {/* 2. Replaced the emoji div with this Image block */}
                        <div className={styles.imageIcon}>
                            <Image
                                src="/2ae97167b2eb497fa84cd00c91c82aef.png"
                                alt="Company Logo"
                                width={120}
                                height={120}
                                style={{ objectFit: 'contain' }}
                                priority
                            />
                        </div>
                        <h3>VTU Intern Portal</h3>
                        <p>Manage your internship journey with ease</p>
                    </div>
                </div>
            </div>
        </div>
    );
}