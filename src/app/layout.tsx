/* =========================================
   LUXE AI REAL ESTATE - ROOT LAYOUT
   ========================================= */

import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './globals.css';
import { QueryClientProvider } from '@/components/shared/Providers';
import { AuthProvider } from '@/components/shared/AuthContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Luxe AI Real Estate - Premium Property Intelligence',
  description: 'Discover your perfect property with AI-powered real estate intelligence. Premium homes, curated with precision.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Added data-scroll-behavior to prevent Next.js route transition interference
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <QueryClientProvider>
          <AuthProvider>
            {children}
            <ToastContainer position="top-right" autoClose={4000} theme="dark" />
          </AuthProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}