import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata = {
    title: 'SHRAMIC ERP - Intern Management System',
    description: 'Professional intern management and attendance tracking system',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}