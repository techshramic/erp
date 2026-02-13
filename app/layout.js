import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata = {
    title: 'SHRAMIC ERP',
    description: 'Employee Resource Planning System',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body suppressHydrationWarning>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}