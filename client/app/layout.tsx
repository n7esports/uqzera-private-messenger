import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { OverlayProvider } from '../components/OverlayProvider';

export const metadata: Metadata = {
  title: 'UQZERA',
  description: 'Encrypted messaging workspace',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A0D14',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Material+Symbols+Outlined&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen text-primary font-sans">
        <Providers>
          <OverlayProvider>
            {children}
          </OverlayProvider>
        </Providers>
      </body>
    </html>
  );
}