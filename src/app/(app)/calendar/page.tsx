'use client';

import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Dot } from 'lucide-react';
import { labelOf, useDatabase } from '@/lib/db';
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader } from '@/components/ui';
import { cn, formatDate } from '@/lib/utils';

type Entry = { id: string; date: string; title: string; kind: string; meta?: string };

const KIND_STYLE: Record<string, string> = {
  Event: 'bg-brand-500',
  Exam: 'bg-rose-500',
  'Live class': 'bg-violet-500',
  Assignment: 'bg-amber-500',
  Holiday: 'bg-emerald-500',
};

export default function CalendarPage() {
  const db = useDatabase();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState<string | null>(null);

  const entries = useMemo<Entry[]>(() => {
    const out: Entry[] = [];
    (db.events ?? []).forEach((e) =>
      out.push({
        id: e.id,
        date: String(e.startDate),
        title: String(e.title),
        kind: e.type === 'Holiday' ? 'Holiday' : 'Event',
        meta: `${e.venue} · ${e.audience}`,
      }),
    );
    (db.examSchedule ?? []).forEach((e) =>
      out.push({
        id: e.id,
        date: String(e.date),
        title: `${labelOf('subjects', e.subjectId as string)} exam`,
        kind: 'Exam',
        meta: `${e.startTime} · ${e.room} · ${labelOf('batches', e.batchId as string)}`,
      }),
    );
    (db.liveClasses ?? []).forEach((e) =>
      out.push({
        id: e.id,
        date: String(e.date),
        title: String(e.topic),
        kind: 'Live class',
        meta: `${e.startTime} · ${e.platform}`,
      }),
    );
    (db.assignments ?? []).forEach((a) =>
      out.push({
        id: a.id,
        date: String(a.dueDate),
        title: `Due: ${a.title}`,
        kind: 'Assignment',
        meta: labelOf('batches', a.batchId as string),
      }),
    );
    return out;
  }, [db]);

  const byDate = useMemo(() => {
    const map: Record<string, Entry[]> = {};
    entries.forEach((e) => {
      if (!e.date) return;
      (map[e.date] ||= []).push(e);
    });
    return map;
  }, [entries]);

  const grid = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: string | null; day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ date: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ date, day: d });
    }
    while (cells.length % 7 !== 0) cells.push({ date: null, day: null });
    return cells;
  }, [cursor]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const monthLabel = cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const selectedEntries = selected ? byDate[selected] ?? [] : [];

  const monthEntries = entries
    .filter((e) => e.date.startsWith(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Academic Calendar"
        description="Events, examinations, live classes and assignment deadlines in one view."
        icon={CalendarDays}
        actions={
          <>
            <Button variant="secondary" onClick={() => setCursor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
              Today
            </Button>
            <div className="flex overflow-hidden rounded-lg border border-ink-200 dark:border-white/10">
              <button
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                className="p-2 text-ink-600 transition hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-white/10"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                className="border-l border-ink-200 p-2 text-ink-600 transition hover:bg-ink-100 dark:border-white/10 dark:text-ink-300 dark:hover:bg-white/10"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Card padded={false}>
          <div className="flex items-center justify-between gap-3 border-b border-ink-200/80 p-4 dark:border-white/10">
            <h2 className="text-base font-semibold text-ink-900 dark:text-white">{monthLabel}</h2>
            <div className="flex flex-wrap gap-2.5">
              {Object.entries(KIND_STYLE).map(([k, c]) => (
                <span key={k} className="flex items-center gap-1.5 text-[11px] text-ink-500 dark:text-ink-400">
                  <span className={cn('h-2 w-2 rounded-full', c)} /> {k}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-ink-200/80 dark:border-white/10">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {grid.map((cell, i) => {
              const list = cell.date ? byDate[cell.date] ?? [] : [];
              const isToday = cell.date === todayStr;
              return (
                <button
                  key={i}
                  disabled={!cell.date}
                  onClick={() => cell.date && setSelected(cell.date)}
                  className={cn(
                    'min-h-[5.5rem] border-b border-r border-ink-200/60 p-1.5 text-left align-top transition last:border-r-0 dark:border-white/5',
                    cell.date ? 'hover:bg-brand-50/50 dark:hover:bg-white/[0.04]' : 'bg-ink-50/50 dark:bg-white/[0.015]',
                    selected === cell.date && 'bg-brand-50 ring-1 ring-inset ring-brand-400 dark:bg-brand-500/10',
                  )}
                >
                  {cell.day && (
                    <>
                      <span
                        className={cn(
                          'tnum inline-grid h-6 w-6 place-items-center rounded-full text-xs font-semibold',
                          isToday ? 'bg-brand-600 text-white' : 'text-ink-600 dark:text-ink-300',
                        )}
                      >
                        {cell.day}
                      </span>
                      <ul className="mt-1 space-y-0.5">
                        {list.slice(0, 2).map((e) => (
                          <li key={e.id} className="flex items-center gap-1">
                            <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', KIND_STYLE[e.kind])} />
                            <span className="truncate text-[10px] text-ink-600 dark:text-ink-300">{e.title}</span>
                          </li>
                        ))}
                        {list.length > 2 && <li className="pl-2.5 text-[10px] text-ink-400">+{list.length - 2} more</li>}
                      </ul>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title={selected ? formatDate(selected) : 'Pick a date'}
              subtitle={selected ? `${selectedEntries.length} scheduled` : 'Tap any day to see its schedule'}
              icon={CalendarDays}
            />
            {selectedEntries.length === 0 ? (
              <EmptyState icon={Dot} title="Nothing scheduled" description="Select another day from the grid." />
            ) : (
              <ul className="space-y-3">
                {selectedEntries.map((e) => (
                  <li key={e.id} className="flex gap-2.5">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', KIND_STYLE[e.kind])} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink-900 dark:text-white">{e.title}</p>
                      <p className="truncate text-xs text-ink-400">{e.meta}</p>
                      <Badge tone="neutral" className="mt-1">
                        {e.kind}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title="This month" subtitle={`${monthEntries.length} entries`} icon={CalendarDays} />
            <ul className="scrollbar-slim max-h-80 divide-y divide-ink-200/70 overflow-y-auto dark:divide-white/10">
              {monthEntries.slice(0, 18).map((e) => (
                <li key={`${e.kind}-${e.id}`} className="flex items-start gap-2.5 py-2">
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', KIND_STYLE[e.kind])} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-ink-800 dark:text-ink-100">{e.title}</p>
                    <p className="text-[11px] text-ink-400">{formatDate(e.date)}</p>
                  </div>
                </li>
              ))}
              {monthEntries.length === 0 && <li className="py-6 text-center text-xs text-ink-400">Nothing this month.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
