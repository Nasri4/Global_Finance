import { Inter } from 'next/font/google';
import './globals.css';
// FIX: Use relative path (../) instead of @
import { ThemeProvider } from '../context/ThemeContext'; 

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Aurum | Premium Financial Suite',
  description: 'Executive Financial Management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}