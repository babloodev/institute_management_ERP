'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { useSession } from '@/lib/auth';
import { usePrefs } from '@/lib/prefs';
import { getDB } from '@/lib/db';
import { BRAND, COPYRIGHT } from '@/lib/brand';
import { LogoMark } from '@/components/Logo';
import { cn } from '@/lib/utils';

function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 dark:bg-ink-950">
      <div className="flex flex-col items-center gap-3">
        <LogoMark size="xl" className="text-ink-900 dark:text-white" />
        <div className="h-1 w-28 overflow-hidden rounded-full bg-ink-200 dark:bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-brand-500" />
        </div>
        <p className="text-xs text-ink-400">Loading {BRAND.productFull}…</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, role } = useSession();
  const { prefs, setPrefs } = usePrefs();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    getDB(); // seed on first visit
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) router.replace('/login');
  }, [mounted, user, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  if (!mounted || !user) return <Splash />;

  return (
    <div className="min-h-screen overflow-x-clip bg-ink-50 dark:bg-ink-950">
      <Sidebar
        role={role}
        collapsed={prefs.sidebarCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={cn('flex min-h-screen flex-col transition-[padding] duration-200', prefs.sidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-64')}>
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          onToggleCollapse={() => setPrefs({ sidebarCollapsed: !prefs.sidebarCollapsed })}
          collapsed={prefs.sidebarCollapsed}
          onOpenPalette={() => setPaletteOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-5 sm:px-5 lg:px-7">{children}</main>
        <footer className="no-print border-t border-ink-200/70 px-5 py-4 text-center text-[11px] text-ink-400 dark:border-white/10">
          {COPYRIGHT} · {BRAND.vendorLegal} · {BRAND.productFull} v{BRAND.version} ·{' '}
          <span className="text-ink-400">Demo data lives in your browser only</span>
        </footer>
      </div>
      <CommandPalette role={role} open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
