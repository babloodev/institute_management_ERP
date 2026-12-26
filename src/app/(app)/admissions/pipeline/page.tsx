'use client';

import { useMemo, useState } from 'react';
import { Filter, GripVertical, Phone, Mail, IndianRupee, Plus, CalendarClock } from 'lucide-react';
import { labelOf, update, useCollection } from '@/lib/db';
import { Avatar, Badge, Button, Card, PageHeader, SearchInput, Stat } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { cn, formatDate, money, num, sum } from '@/lib/utils';

const STAGES = [
  { key: 'New', tint: 'border-t-slate-400' },
  { key: 'Contacted', tint: 'border-t-brand-400' },
  { key: 'Counselling', tint: 'border-t-violet-400' },
  { key: 'Application', tint: 'border-t-amber-400' },
  { key: 'Admitted', tint: 'border-t-emerald-500' },
  { key: 'Lost', tint: 'border-t-rose-400' },
];

export default function PipelinePage() {
  const leads = useCollection('admissions');
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        String(l.name).toLowerCase().includes(q) ||
        String(l.leadNo).toLowerCase().includes(q) ||
        String(l.city).toLowerCase().includes(q),
    );
  }, [leads, query]);

  const byStage = useMemo(
    () => Object.fromEntries(STAGES.map((s) => [s.key, filtered.filter((l) => l.stage === s.key)])),
    [filtered],
  );

  const move = (id: string, stage: string) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.stage === stage) return;
    update('admissions', id, { stage, status: stage === 'Lost' ? 'Closed' : 'Open' });
    toast.success(`${lead.name} moved to ${stage}`);
  };

  const admitted = byStage['Admitted']?.length ?? 0;
  const conversion = filtered.length ? (admitted / filtered.length) * 100 : 0;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Admissions Pipeline"
        description="Drag a card between columns, or use the stage selector on touch devices."
        icon={Filter}
        actions={
          <Button variant="primary" icon={Plus} onClick={() => toast.info('Add leads from the Enquiries register')}>
            New lead
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Leads in funnel" value={num(filtered.length)} icon={Filter} tone="brand" />
        <Stat label="Admitted" value={num(admitted)} hint={`${conversion.toFixed(1)}% conversion`} icon={Plus} tone="emerald" />
        <Stat label="Pipeline value" value={money(sum(filtered, (l) => l.expectedFee))} icon={IndianRupee} tone="violet" />
        <Stat
          label="Follow-ups due"
          value={num(filtered.filter((l) => String(l.followUpDate) <= new Date().toISOString().slice(0, 10) && l.status === 'Open').length)}
          icon={CalendarClock}
          tone="amber"
        />
      </div>

      <div className="mb-4 max-w-sm">
        <SearchInput value={query} onChange={setQuery} placeholder="Search prospects…" />
      </div>

      <div className="scrollbar-slim scroll-x -mx-3 flex gap-3 px-3 pb-3">
        {STAGES.map((stage) => {
          const items = byStage[stage.key] ?? [];
          return (
            <section
              key={stage.key}
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(stage.key);
              }}
              onDragLeave={() => setOverStage((s) => (s === stage.key ? null : s))}
              onDrop={() => {
                if (dragId) move(dragId, stage.key);
                setDragId(null);
                setOverStage(null);
              }}
              className={cn(
                'flex w-[17rem] shrink-0 flex-col rounded-xl border border-t-4 bg-ink-100/50 transition dark:bg-white/[0.03]',
                stage.tint,
                overStage === stage.key && 'ring-2 ring-brand-500/40',
              )}
            >
              <header className="flex items-center justify-between gap-2 px-3 py-2.5">
                <h2 className="text-sm font-semibold text-ink-900 dark:text-white">{stage.key}</h2>
                <span className="tnum rounded-md bg-white px-1.5 py-0.5 text-xs font-semibold text-ink-600 dark:bg-white/10 dark:text-ink-300">
                  {items.length}
                </span>
              </header>
              <div className="scrollbar-slim flex max-h-[62vh] flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {items.length === 0 && (
                  <p className="rounded-lg border border-dashed border-ink-300 px-3 py-6 text-center text-xs text-ink-400 dark:border-white/10">
                    Drop a lead here
                  </p>
                )}
                {items.map((lead) => (
                  <article
                    key={lead.id}
                    draggable
                    onDragStart={() => setDragId(lead.id)}
                    onDragEnd={() => setDragId(null)}
                    className={cn(
                      'group cursor-grab rounded-lg border border-ink-200 bg-white p-3 shadow-sm transition active:cursor-grabbing dark:border-white/10 dark:bg-ink-900',
                      dragId === lead.id && 'opacity-50',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <Avatar name={String(lead.name)} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink-900 dark:text-white">{lead.name}</p>
                        <p className="truncate text-[11px] text-ink-400">
                          {lead.leadNo} · {lead.city}
                        </p>
                      </div>
                      <GripVertical className="h-4 w-4 shrink-0 text-ink-300 opacity-0 transition group-hover:opacity-100" />
                    </div>

                    <p className="mt-2 truncate text-xs text-ink-600 dark:text-ink-300">
                      {labelOf('programs', lead.programId as string)}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">{String(lead.source)}</Badge>
                      <Badge tone={Number(lead.score) >= 70 ? 'positive' : Number(lead.score) >= 45 ? 'warning' : 'neutral'}>
                        Score {String(lead.score)}
                      </Badge>
                    </div>

                    <dl className="mt-2.5 flex items-center justify-between text-[11px] text-ink-500 dark:text-ink-400">
                      <dt className="sr-only">Expected fee</dt>
                      <dd className="tnum font-semibold text-ink-800 dark:text-ink-100">{money(lead.expectedFee)}</dd>
                      <dd>{formatDate(lead.followUpDate as string)}</dd>
                    </dl>

                    <div className="mt-2.5 flex items-center gap-1 border-t border-ink-200/70 pt-2 dark:border-white/10">
                      <a
                        href={`tel:${lead.phone}`}
                        className="rounded p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-600 dark:hover:bg-white/10"
                        aria-label={`Call ${lead.name}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={`mailto:${lead.email}`}
                        className="rounded p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-brand-600 dark:hover:bg-white/10"
                        aria-label={`Email ${lead.name}`}
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                      <select
                        value={String(lead.stage)}
                        onChange={(e) => move(lead.id, e.target.value)}
                        aria-label={`Move ${lead.name} to another stage`}
                        className="ml-auto rounded-md border border-ink-200 bg-white px-1.5 py-1 text-[11px] text-ink-600 dark:border-white/10 dark:bg-ink-950 dark:text-ink-300"
                      >
                        {STAGES.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.key}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
