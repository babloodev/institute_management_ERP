'use client';

import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import type { Field, Resource } from '@/lib/schema';
import { FieldCell, isNumericField } from './fields';
import { EmptyState } from '@/components/ui';
import { cn } from '@/lib/utils';

export type SortState = { field: string; dir: 'asc' | 'desc' } | null;

export function DataTable({
  resource,
  rows,
  columns,
  selected,
  onToggleRow,
  onToggleAll,
  onOpen,
  rowActions,
  pageSize = 12,
}: {
  resource: Resource;
  rows: Record<string, any>[];
  columns: Field[];
  selected: Set<string>;
  onToggleRow: (id: string) => void;
  onToggleAll: (ids: string[]) => void;
  onOpen: (row: Record<string, any>) => void;
  rowActions?: (row: Record<string, any>) => React.ReactNode;
  pageSize?: number;
}) {
  const [sort, setSort] = useState<SortState>(resource.defaultSort ?? null);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sort.field];
      const bv = b[sort.field];
      if (av === bv) return 0;
      if (av === undefined || av === null || av === '') return 1;
      if (bv === undefined || bv === null || bv === '') return -1;
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [rows, sort]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const pageRows = sorted.slice(current * pageSize, current * pageSize + pageSize);
  const pageIds = pageRows.map((r) => r.id as string);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const toggleSort = (name: string) => {
    setSort((s) => (s?.field === name ? { field: name, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field: name, dir: 'asc' }));
    setPage(0);
  };

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title={`No ${resource.title.toLowerCase()} match your filters`}
        description="Adjust the search term or status filter, or add a new record."
      />
    );
  }

  return (
    <div>
      {/* ---------- table (md and up) ---------- */}
      <div className="scrollbar-slim hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink-200 dark:border-white/10">
              <th className="w-10 px-3 py-2.5 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onToggleAll(pageIds)}
                  aria-label="Select all rows on this page"
                  className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                />
              </th>
              {columns.map((c) => (
                <th
                  key={c.name}
                  className={cn('whitespace-nowrap px-3 py-2.5 font-medium', isNumericField(c) ? 'text-right' : 'text-left')}
                >
                  <button
                    onClick={() => toggleSort(c.name)}
                    className={cn(
                      'inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-500 transition hover:text-ink-900 dark:text-ink-400 dark:hover:text-white',
                      isNumericField(c) && 'flex-row-reverse',
                    )}
                  >
                    {c.label}
                    {sort?.field === c.name &&
                      (sort.dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
                  </button>
                </th>
              ))}
              {rowActions && <th className="w-24 px-3 py-2.5" />}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  'group cursor-pointer border-b border-ink-200/60 transition last:border-0 hover:bg-brand-50/40 dark:border-white/5 dark:hover:bg-white/[0.04]',
                  selected.has(row.id) && 'bg-brand-50/70 dark:bg-brand-500/10',
                )}
                onClick={() => onOpen(row)}
              >
                <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() => onToggleRow(row.id)}
                    aria-label="Select row"
                    className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                  />
                </td>
                {columns.map((c) => (
                  <td key={c.name} className={cn('max-w-[18rem] truncate px-3 py-2.5', isNumericField(c) && 'text-right')}>
                    <FieldCell field={c} row={row} resource={resource} />
                  </td>
                ))}
                {rowActions && (
                  <td className="px-3 py-2.5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                      {rowActions(row)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- cards (small screens) ---------- */}
      <ul className="space-y-2 md:hidden">
        {pageRows.map((row) => {
          const primary = columns.find((c) => c.primary) ?? columns[0];
          const rest = columns.filter((c) => c !== primary).slice(0, 4);
          return (
            <li key={row.id}>
              <button
                onClick={() => onOpen(row)}
                className="w-full rounded-xl border border-ink-200 bg-white p-3 text-left transition active:scale-[0.995] dark:border-white/10 dark:bg-ink-900/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-900 dark:text-white">
                    <FieldCell field={primary} row={row} resource={resource} />
                  </span>
                  {resource.statusField && (
                    <FieldCell
                      field={{ name: resource.statusField, label: '', type: 'select' }}
                      row={row}
                      resource={resource}
                    />
                  )}
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
                  {rest.map((c) => (
                    <div key={c.name} className="min-w-0">
                      <dt className="truncate text-[10px] uppercase tracking-wider text-ink-400">{c.label}</dt>
                      <dd className="truncate text-xs text-ink-700 dark:text-ink-200">
                        <FieldCell field={c} row={row} resource={resource} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </button>
            </li>
          );
        })}
      </ul>

      {/* ---------- pagination ---------- */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink-200/70 pt-3 dark:border-white/10">
        <p className="tnum text-xs text-ink-500 dark:text-ink-400">
          Showing {current * pageSize + 1}–{Math.min((current + 1) * pageSize, sorted.length)} of {sorted.length}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={current === 0}
            className="rounded-lg border border-ink-200 p-1.5 text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/10"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="tnum px-2 text-xs text-ink-600 dark:text-ink-300">
            {current + 1} / {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            disabled={current >= pages - 1}
            className="rounded-lg border border-ink-200 p-1.5 text-ink-600 transition hover:bg-ink-100 disabled:opacity-40 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/10"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
