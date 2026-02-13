'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiClock, FiCalendar, FiCheckSquare, FiUser } from 'react-icons/fi';
import styles from './sidebar.module.css';

const menuItems = [
    { icon: FiHome, label: 'Dashboard', path: '/dashboard' },
    { icon: FiClock, label: 'Attendance', path: '/attendance' },
    { icon: FiCalendar, label: 'Leave Requests', path: '/leaves' },
    { icon: FiCheckSquare, label: 'My Tasks', path: '/tasks' },
    { icon: FiUser, label: 'Profile', path: '/profile' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className={styles.sidebar}>
            <div className={styles.menuLabel}>MENU</div>
            <nav className={styles.menu}>
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.path;

                    return (
                        <Link
                            key={item.path}
                            href={item.path}
                            className={`${styles.menuItem} ${isActive ? styles.active : ''}`}
                        >
                            <Icon size={18} className={styles.icon} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </aside>
    );
}