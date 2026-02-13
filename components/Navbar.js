'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { FiLogOut, FiMenu, FiX, FiUser, FiChevronDown } from 'react-icons/fi';
import Sidebar from '@/components/Sidebar';
import styles from './navbar.module.css';

export default function Navbar() {
    const { user, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileRef = useRef(null);

    // Helper to get image URL
    const getProfileImage = () => {
        if (user?.profile_picture) {
            return `${process.env.NEXT_PUBLIC_API_URL}/static/uploads/${user.profile_picture}`;
        }
        return null;
    };

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    const toggleProfile = () => {
        setIsProfileOpen(!isProfileOpen);
    };

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <>
            <nav className={styles.navbar}>
                <div className={styles.container}>
                    {/* Mobile Menu Button */}
                    <button
                        className={styles.menuButton}
                        onClick={toggleMobileMenu}
                        aria-label="Toggle menu"
                    >
                        {isMobileMenuOpen ? (
                            <FiX size={22} />
                        ) : (
                            <FiMenu size={22} />
                        )}
                    </button>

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
                        <div className={styles.divider}></div>

                        {/* Profile Dropdown */}
                        <div className={styles.profileDropdownContainer} ref={profileRef}>
                            <button
                                className={styles.profileButton}
                                onClick={toggleProfile}
                                aria-label="Profile menu"
                            >
                                <div className={styles.userMenu}>
                                    <div className={styles.userDetails}>
                                        <p className={styles.userName}>{user?.name || 'Guest User'}</p>
                                        <p className={styles.userRole}>{user?.usn || 'ID: --'}</p>
                                    </div>

                                    {/* Profile Image */}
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

                                    <FiChevronDown
                                        size={16}
                                        className={`${styles.chevron} ${isProfileOpen ? styles.chevronOpen : ''}`}
                                    />
                                </div>
                            </button>

                            {/* Dropdown Menu */}
                            {isProfileOpen && (
                                <div className={styles.profileDropdown}>
                                    <div className={styles.dropdownHeader}>
                                        <p className={styles.dropdownName}>{user?.name || 'Guest User'}</p>
                                        <p className={styles.dropdownEmail}>{user?.email || user?.usn || 'No email'}</p>
                                    </div>

                                    <div className={styles.dropdownDivider}></div>

                                    <Link
                                        href="/profile"
                                        className={styles.dropdownItem}
                                        onClick={() => setIsProfileOpen(false)}
                                    >
                                        <FiUser size={16} />
                                        <span>My Profile</span>
                                    </Link>

                                    <div className={styles.dropdownDivider}></div>

                                    <button
                                        onClick={logout}
                                        className={`${styles.dropdownItem} ${styles.logoutItem}`}
                                    >
                                        <FiLogOut size={16} />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Logout Button (visible on mobile) */}
                        <button
                            onClick={logout}
                            className={styles.logoutBtn}
                            title="Logout"
                        >
                            <FiLogOut size={18} />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Mobile Sidebar - Only rendered on mobile */}
            <div className={styles.mobileMenu}>
                <Sidebar isOpen={isMobileMenuOpen} onClose={closeMobileMenu} />
            </div>
        </>
    );
}