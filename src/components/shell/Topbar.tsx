'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu, PanelLeftClose, PanelLeftOpen, Search, Bell, Sun, Moon, Monitor, LogOut, UserCog, ChevronDown, Check,
} from 'lucide-react';
import { useSession, PERSONAS } from '@/lib/auth';
import { usePrefs } from '@/lib/prefs';
import { useCollection } from '@/lib/db';
import { findNavItem } from '@/lib/nav';
import { Avatar, Badge, Button, useClickAway } from '@/components/ui';
import { cn, relativeTime } from '@/lib/utils';

export function Topbar({
  onOpenMobile,
  onToggleCollapse,
  collapsed,
  onOpenPalette,
}: {
  onOpenMobile: () => void;
  onToggleCollapse: () => void;
  collapsed: boolean;
  onOpenPalette: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signIn, signOut } = useSession();
  const { prefs, setPrefs } = usePrefs();
  const notifications = useCollection('notifications');
  const [menu, setMenu] = useState<'none' | 'user' | 'bell'>('none');
  const ref = useClickAway<HTMLDivElement>(() => setMenu('none'));

  const page = findNavItem(pathname);
  const unread = notifications.filter((n) => !n.read).length;

  const cycleTheme = () => {
    const next = prefs.theme === 'light' ? 'dark' : prefs.theme === 'dark' ? 'system' : 'light';
    setPrefs({ theme: next });
  };
  const ThemeIcon = prefs.theme === 'light' ? Sun : prefs.theme === 'dark' ? Moon : Monitor;

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-ink-200/80 bg-white/85 px-3 backdrop-blur sm:px-5 dark:border-white/10 dark:bg-ink-950/85">
      <Button variant="ghost" size="icon" onClick={onOpenMobile} className="lg:hidden" aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="hidden lg:inline-flex" aria-label="Toggle sidebar">
        {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </Button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{page?.label ?? 'EduCloud'}</p>
        {page?.description && <p className="hidden truncate text-xs text-ink-500 sm:block dark:text-ink-400">{page.description}</p>}
      </div>

      <button
        onClick={onOpenPalette}
        className="hidden items-center gap-2 rounded-lg border border-ink-200 bg-ink-50 px-3 py-1.5 text-xs text-ink-500 transition hover:bg-ink-100 md:flex dark:border-white/10 dark:bg-white/5 dark:text-ink-400 dark:hover:bg-white/10"
      >
        <Search className="h-3.5 w-3.5" />
        Search everything
        <kbd className="rounded border border-ink-200 bg-white px-1 py-0.5 text-[10px] dark:border-white/15 dark:bg-white/10">⌘K</kbd>
      </button>
      <Button variant="ghost" size="icon" onClick={onOpenPalette} className="md:hidden" aria-label="Search">
        <Search className="h-5 w-5" />
      </Button>

      <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label={`Theme: ${prefs.theme}`} title={`Theme: ${prefs.theme}`}>
        <ThemeIcon className="h-5 w-5" />
      </Button>

      <div className="relative" ref={ref}>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMenu(menu === 'bell' ? 'none' : 'bell')}
            className="relative rounded-lg p-2 text-ink-600 transition hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/10"
            aria-label={`Notifications (${unread} unread)`}
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>

          <button
            onClick={() => setMenu(menu === 'user' ? 'none' : 'user')}
            className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-ink-100 dark:hover:bg-white/10"
          >
            <Avatar name={user?.name ?? 'Guest'} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block max-w-[9rem] truncate text-xs font-semibold text-ink-900 dark:text-white">{user?.name ?? 'Guest'}</span>
              <span className="block max-w-[9rem] truncate text-[11px] text-ink-500 dark:text-ink-400">{user?.roleLabel ?? '—'}</span>
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-ink-400 sm:block" />
          </button>
        </div>

        {menu === 'bell' && (
          <div className="absolute right-0 top-12 w-[min(22rem,calc(100vw-1.5rem))] animate-slide-up overflow-hidden rounded-xl border border-ink-200 bg-white shadow-lift dark:border-white/10 dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-200/80 px-4 py-2.5 dark:border-white/10">
              <p className="text-sm font-semibold">Notifications</p>
              <Badge tone="brand">{unread} new</Badge>
            </div>
            <ul className="scrollbar-slim max-h-80 divide-y divide-ink-200/70 overflow-y-auto dark:divide-white/10">
              {notifications.slice(0, 8).map((n) => (
                <li key={n.id} className={cn('px-4 py-3', !n.read && 'bg-brand-50/50 dark:bg-brand-500/5')}>
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                        n.severity === 'critical' ? 'bg-rose-500' : n.severity === 'warning' ? 'bg-amber-500' : 'bg-brand-500',
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-900 dark:text-white">{n.title}</p>
                      <p className="mt-0.5 text-[11px] text-ink-400">
                        {n.type} · {relativeTime(n.createdAt)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
              {notifications.length === 0 && <li className="px-4 py-6 text-center text-xs text-ink-400">Nothing to see here.</li>}
            </ul>
          </div>
        )}

        {menu === 'user' && (
          <div className="absolute right-0 top-12 w-[min(20rem,calc(100vw-1.5rem))] animate-slide-up overflow-hidden rounded-xl border border-ink-200 bg-white shadow-lift dark:border-white/10 dark:bg-ink-900">
            <div className="border-b border-ink-200/80 px-4 py-3 dark:border-white/10">
              <p className="text-sm font-semibold text-ink-900 dark:text-white">{user?.name}</p>
              <p className="truncate text-xs text-ink-500 dark:text-ink-400">{user?.email}</p>
            </div>
            <div className="px-2 py-2">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">Switch role</p>
              <ul className="scrollbar-slim max-h-56 overflow-y-auto">
                {PERSONAS.map((p) => (
                  <li key={p.key}>
                    <button
                      onClick={() => {
                        signIn(p);
                        setMenu('none');
                        router.push(p.landing);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-ink-50 dark:hover:bg-white/5"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-medium">{p.roleLabel}</span>
                        <span className="block truncate text-[11px] text-ink-400">{p.name}</span>
                      </span>
                      {user?.key === p.key && <Check className="h-4 w-4 shrink-0 text-brand-600" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-ink-200/80 p-2 dark:border-white/10">
              <Link
                href="/settings"
                onClick={() => setMenu('none')}
                className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition hover:bg-ink-50 dark:hover:bg-white/5"
              >
                <UserCog className="h-4 w-4 text-ink-400" /> Settings
              </Link>
              <button
                onClick={() => {
                  signOut();
                  router.push('/login');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
