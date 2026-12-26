'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Search, CornerDownLeft, ArrowUp, ArrowDown } from 'lucide-react';
import { navForRole } from '@/lib/nav';
import type { RoleKey } from '@/lib/auth';
import { useDatabase } from '@/lib/db';
import { cn } from '@/lib/utils';

type Entry = { id: string; label: string; group: string; href: string; hint?: string };

export function CommandPalette({ role, open, onClose }: { role: RoleKey; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const db = useDatabase();
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const entries = useMemo<Entry[]>(() => {
    const pages = navForRole(role).flatMap((g) =>
      g.items.map((i) => ({ id: i.href, label: i.label, group: g.label, href: i.href, hint: i.description })),
    );
    const students = (db.students ?? []).slice(0, 400).map((s) => ({
      id: s.id,
      label: s.name as string,
      group: 'Students',
      href: `/people/students?id=${s.id}`,
      hint: s.admissionNo as string,
    }));
    const invoices = (db.invoices ?? []).slice(0, 200).map((s) => ({
      id: s.id,
      label: s.invoiceNo as string,
      group: 'Invoices',
      href: `/finance/invoices?id=${s.id}`,
      hint: `Balance ₹${s.balance}`,
    }));
    const staff = (db.staff ?? []).map((s) => ({
      id: s.id,
      label: s.name as string,
      group: 'Staff',
      href: `/people/staff?id=${s.id}`,
      hint: s.designation as string,
    }));
    return [...pages, ...students, ...staff, ...invoices];
  }, [db, role]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.filter((e) => e.group !== 'Students' && e.group !== 'Invoices' && e.group !== 'Staff').slice(0, 9);
    return entries
      .filter((e) => e.label.toLowerCase().includes(q) || e.hint?.toLowerCase().includes(q))
      .slice(0, 14);
  }, [entries, query]);

  useEffect(() => setCursor(0), [query]);
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
    else setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCursor((c) => Math.min(c + 1, results.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCursor((c) => Math.max(c - 1, 0));
      }
      if (e.key === 'Enter' && results[cursor]) {
        e.preventDefault();
        router.push(results[cursor].href);
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, results, cursor, router, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative w-full max-w-xl animate-slide-up overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-lift dark:border-white/10 dark:bg-ink-900">
        <div className="flex items-center gap-3 border-b border-ink-200/80 px-4 dark:border-white/10">
          <Search className="h-4 w-4 shrink-0 text-ink-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a module, student, invoice…"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
          />
          <kbd className="hidden rounded border border-ink-200 px-1.5 py-0.5 text-[10px] text-ink-400 sm:block dark:border-white/15">ESC</kbd>
        </div>
        <ul className="scrollbar-slim max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-400">No matches for “{query}”.</li>}
          {results.map((r, i) => (
            <li key={`${r.group}-${r.id}`}>
              <button
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  router.push(r.href);
                  onClose();
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition',
                  i === cursor ? 'bg-brand-50 text-brand-900 dark:bg-brand-500/15 dark:text-white' : 'hover:bg-ink-50 dark:hover:bg-white/5',
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.label}</span>
                  {r.hint && <span className="block truncate text-xs text-ink-400">{r.hint}</span>}
                </span>
                <span className="shrink-0 text-[10px] uppercase tracking-wider text-ink-400">{r.group}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4 border-t border-ink-200/80 px-4 py-2 text-[11px] text-ink-400 dark:border-white/10">
          <span className="flex items-center gap-1">
            <ArrowUp className="h-3 w-3" />
            <ArrowDown className="h-3 w-3" /> navigate
          </span>
          <span className="flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" /> open
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
