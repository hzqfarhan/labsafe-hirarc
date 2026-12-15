'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ROLES } from '@/lib/hirarc';
import { roleStore } from '@/lib/store';
import type { Role } from '@/lib/types';
import { Logo } from './LowPoly';

const LINKS: [string, string][] = [
  ['/', 'Dashboard'],
  ['/assess', 'New assessment'],
  ['/register', 'Register'],
  ['/worksheet', 'Worksheet'],
  ['/report', 'Report hazard'],
  ['/guide', 'Guide'],
];

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}

export default function TopBar() {
  const path = usePathname();
  const role = roleStore.use();
  const [install, setInstall] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => setInstall(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const active = (href: string) =>
    href === '/' ? path === '/' : path.startsWith(href) || (href === '/register' && path.startsWith('/hazard'));

  return (
    <header className="top no-print">
      <div className="top-inner">
        <Link href="/" className="brand">
          <Logo size={38} />
          <span>
            LabSafe HIRARC
            <small>IT Workplace Risk Assessment</small>
          </span>
        </Link>
        <div className="top-right">
          <label className="role">
            <span>Acting as</span>
            <select value={role ?? 'Technical staff'} onChange={(e) => roleStore.set(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          {install && (
            <button
              className="btn sm"
              onClick={async () => {
                await install.prompt();
                setInstall(null);
              }}
            >
              Install app
            </button>
          )}
        </div>
        <nav className="tabs" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={active(href) ? 'active' : ''}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
