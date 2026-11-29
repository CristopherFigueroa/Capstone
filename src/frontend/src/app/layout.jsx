import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/src/providers/AppProviders';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata = { title: 'Anglo Electric', description: 'Plataforma de e-commerce e instalaciones solares' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50">
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}