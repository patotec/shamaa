import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/components/auth/AuthProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Shamaa – Online Lottery Platform',
  description: 'Pick your lucky numbers and win big with Shamaa!',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            theme="dark"
            toastOptions={{
              style: {
                background: 'hsl(222 47% 10%)',
                border: '1px solid hsl(222 47% 18%)',
                color: 'white',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
