import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { LowPolyBackground } from '@/components/LowPoly';
import TopBar from '@/components/TopBar';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'LabSafe HIRARC', template: '%s · LabSafe HIRARC' },
  description: 'IT Workplace HIRARC Risk Assessment Tool: BIK20703 Assignment 2 prototype (Group 4).',
  applicationName: 'LabSafe HIRARC',
  appleWebApp: { capable: true, title: 'LabSafe', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#2a7fa8',
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LowPolyBackground />
        <TopBar />
        <main className="shell">{children}</main>
        <footer className="foot no-print">
          BIK20703 Professional Ethics &amp; Occupational Safety · Group 4 · Assignment 2 prototype. All data stays on this device.
        </footer>
      </body>
    </html>
  );
}
