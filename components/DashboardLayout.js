'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({ children }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        console.log('Toggle clicked, current state:', isSidebarOpen);
        setIsSidebarOpen(prev => !prev);
    };

    const closeSidebar = () => {
        console.log('Closing sidebar');
        setIsSidebarOpen(false);
    };

    return (
        <div style={{ minHeight: '100vh', background: '#000' }}>
            <Navbar
                onMenuToggle={toggleSidebar}
                isMenuOpen={isSidebarOpen}
            />
            <div style={{ display: 'flex' }}>
                <Sidebar
                    isOpen={isSidebarOpen}
                    onClose={closeSidebar}
                />
                <main style={{
                    flex: 1,
                    padding: '32px',
                    minHeight: 'calc(100vh - 70px)'
                }}>
                    {children}
                </main>
            </div>
        </div>
    );
}