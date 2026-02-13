'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { FiLogOut, FiBell } from 'react-icons/fi';
import styles from './navbar.module.css';

export default function Navbar() {
    const { user, logout } = useAuth();

    // Helper to get image URL
    const getProfileImage = () => {
        if (user?.profile_picture) {
            return `${process.env.NEXT_PUBLIC_API_URL}/static/uploads/${user.profile_picture}`;
        }
        return null;
    };

    return (
        <nav className={styles.navbar}>
            <div className={styles.container}>
                {/* Logo Section */}
                <Link href="/dashboard" className={styles.logo}>
                    <div className={styles.logoImageWrapper}>
                        <Image
                            src="/2ae97167b2eb497fa84cd00c91c82aef.png"
                            alt="Shramic Logo"
                            width={40}
                            height={40}
                            style={{ objectFit: 'contain' }}
                            priority
                        />
                    </div>
                    <span className={styles.logoText}>SHRAMIC ERP</span>
                </Link>

                {/* Right Side Actions */}
                <div className={styles.navRight}>
                    <button className={styles.iconBtn}>
                        <FiBell size={20} />
                        <span className={styles.badge}>3</span>
                    </button>

                    <div className={styles.divider}></div>

                    <div className={styles.userMenu}>
                        <div className={styles.userDetails}>
                            <p className={styles.userName}>{user?.name || 'Guest User'}</p>
                            <p className={styles.userRole}>{user?.usn || 'ID: --'}</p>
                        </div>

                        {/* Profile Image Logic */}
                        <div className={styles.avatarContainer}>
                            {getProfileImage() ? (
                                <img
                                    src={getProfileImage()}
                                    alt="Profile"
                                    className={styles.avatarImage}
                                />
                            ) : (
                                <div className={styles.avatarPlaceholder}>
                                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                            )}
                        </div>
                    </div>

                    <button onClick={logout} className={styles.logoutBtn} title="Logout">
                        <FiLogOut size={18} />
                    </button>
                </div>
            </div>
        </nav>
    );
}