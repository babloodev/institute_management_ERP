'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { navForRole } from '@/lib/nav';
import type { RoleKey } from '@/lib/auth';
import { BRAND } from '@/lib/brand';
import { Logo, LogoMark } from '@/components/Logo';
import { cn } from '@/lib/utils';

export function Sidebar({
  role,
  collapsed,
  mobileOpen,
  onCloseMobile,
}: {
  role: RoleKey;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const groups = navForRole(role);
  const current = pathname.replace(/\/$/, '') || '/';

  const content = (
    <div className="flex h-full flex-col bg-ink-900 text-ink-100 dark:bg-ink-950">
      {/* brand */}
      <div className={cn('flex h-16 shrink-0 items-center border-b border-white/10', collapsed ? 'justify-center px-2' : 'justify-between px-4')}>
        <Link href="/dashboard" className="flex min-w-0 items-center" aria-label={`${BRAND.productFull} home`}>
          {collapsed ? <LogoMark size="sm" className="text-white" /> : <Logo size="sm" tone="onDark" />}
        </Link>
        <button
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* nav */}
      <nav className="scrollbar-slim flex-1 overflow-y-auto px-2 py-3" aria-label="Main">
        {groups.map((group) => (
          <div key={group.label} className="mb-4 last:mb-0">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = current === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
                        collapsed && 'justify-center px-2',
                        active
                          ? 'bg-brand-500 font-medium text-white shadow-sm'
                          : 'text-white/70 hover:bg-white/10 hover:text-white',
                      )}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* vendor footer */}
      {!collapsed && (
        <div className="shrink-0 border-t border-white/10 p-3">
          <p className="text-[10px] leading-relaxed text-white/40">
            {BRAND.productFull} · v{BRAND.version}
            <br />
            Built by {BRAND.vendor}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* desktop */}
      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-40 hidden shrink-0 transition-[width] duration-200 lg:block',
          collapsed ? 'w-[68px]' : 'w-64',
        )}
      >
        {content}
      </aside>

      {/* mobile */}
      <div className={cn('no-print fixed inset-0 z-50 lg:hidden', mobileOpen ? '' : 'pointer-events-none')}>
        <div
          className={cn('absolute inset-0 bg-ink-950/60 transition-opacity', mobileOpen ? 'opacity-100' : 'opacity-0')}
          onClick={onCloseMobile}
        />
        <aside
          className={cn(
            'absolute inset-y-0 left-0 w-[17rem] max-w-[82vw] shadow-2xl transition-transform duration-200',
            mobileOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {content}
        </aside>
      </div>
    </>
  );
}
