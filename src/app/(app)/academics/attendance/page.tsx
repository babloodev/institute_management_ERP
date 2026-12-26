'use client';

import { useMemo, useState } from 'react';
import { ClipboardCheck, CheckCheck, Save, Download, CalendarDays, Users } from 'lucide-react';
import { insert, labelOf, update, useCollection } from '@/lib/db';
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, PageHeader, Progress, SearchInput, SelectInput, Stat, Tabs } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { BarChart, CHART_COLORS } from '@/components/charts';
import { cn, downloadFile, groupBy, num, toCSV, today } from '@/lib/utils';

const STATUSES = ['Present', 'Absent', 'Late', 'Leave'] as const;
type Status = (typeof STATUSES)[number];

const STATUS_STYLE: Record<Status, string> = {
  Present: 'bg-emerald-500 text-white border-emerald-500',
  Absent: 'bg-rose-500 text-white border-rose-500',
  Late: 'bg-amber-500 text-white border-amber-500',
  Leave: 'bg-brand-500 text-white border-brand-500',
};

export default function AttendancePage() {
  const attendance = useCollection('attendance');
  const students = useCollection('students');
  const batches = useCollection('batches');
  const toast = useToast();

  const [tab, setTab] = useState('mark');
  const [batchId, setBatchId] = useState('');
  const [date, setDate] = useState(today());
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState<Record<string, Status>>({});

  const batchOptions = batches.map((b) => ({ value: b.id, label: b.name as string }));
  const activeBatch = batchId || batchOptions[0]?.value || '';

  const roster = useMemo(
    () => students.filter((s) => s.batchId === activeBatch && s.status === 'Active'),
    [students, activeBatch],
  );

  const existing = useMemo(() => {
    const map: Record<string, Record<string, any>> = {};
    attendance.filter((a) => a.date === date && a.batchId === activeBatch).forEach((a) => {
      map[String(a.studentId)] = a;
    });
    return map;
  }, [attendance, date, activeBatch]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter((s) => String(s.name).toLowerCase().includes(q) || String(s.rollNo).toLowerCase().includes(q));
  }, [roster, query]);

  const statusOf = (studentId: string): Status =>
    draft[studentId] ?? (existing[studentId]?.status as Status) ?? 'Present';

  const setStatus = (studentId: string, status: Status) => setDraft((d) => ({ ...d, [studentId]: status }));

  const markAll = (status: Status) => {
    setDraft(Object.fromEntries(roster.map((s) => [s.id, status])));
    toast.info(`All ${roster.length} students set to ${status}`);
  };

  const save = () => {
    let created = 0;
    let updated = 0;
    roster.forEach((s) => {
      const status = statusOf(s.id);
      const row = existing[s.id];
      if (row) {
        if (row.status !== status) {
          update('attendance', row.id, { status });
          updated++;
        }
      } else {
        insert('attendance', {
          date,
          studentId: s.id,
          batchId: activeBatch,
          status,
          markedById: batches.find((b) => b.id === activeBatch)?.classTeacherId ?? '',
          remark: '',
        });
        created++;
      }
    });
    setDraft({});
    toast.success('Attendance saved', `${created} created · ${updated} updated`);
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { Present: 0, Absent: 0, Late: 0, Leave: 0 };
    roster.forEach((s) => (c[statusOf(s.id)] += 1));
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roster, draft, existing]);

  const rate = roster.length ? Math.round((counts.Present / roster.length) * 100) : 0;

  /* ------------------------------ register ------------------------------ */
  const register = useMemo(() => {
    const rows = attendance.filter((a) => a.batchId === activeBatch);
    const dates = [...new Set(rows.map((r) => String(r.date)))].sort().slice(-12);
    const byStudent = groupBy(rows, (r) => String(r.studentId));
    const data = roster.map((s) => {
      const own = byStudent[s.id] ?? [];
      const present = own.filter((o) => o.status === 'Present').length;
      return {
        student: s,
        marks: Object.fromEntries(own.map((o) => [String(o.date), String(o.status)])),
        pct: own.length ? Math.round((present / own.length) * 100) : 0,
        total: own.length,
      };
    });
    return { dates, data };
  }, [attendance, activeBatch, roster]);

  const trend = useMemo(() => {
    const rows = attendance.filter((a) => a.batchId === activeBatch);
    const byDate = groupBy(rows, (r) => String(r.date));
    return Object.keys(byDate)
      .sort()
      .slice(-10)
      .map((d) => {
        const list = byDate[d];
        return {
          label: new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          value: list.length ? Math.round((list.filter((x) => x.status === 'Present').length / list.length) * 100) : 0,
        };
      });
  }, [attendance, activeBatch]);

  const exportRegister = () => {
    const data = register.data.map((r) => ({
      Roll: r.student.rollNo,
      Student: r.student.name,
      ...Object.fromEntries(register.dates.map((d) => [d, r.marks[d] ?? '—'])),
      'Attendance %': r.pct,
    }));
    downloadFile(`attendance-${labelOf('batches', activeBatch)}.csv`, toCSV(data), 'text/csv');
    toast.success('Register exported');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Attendance"
        description="Mark the daily register and review the batch attendance history."
        icon={ClipboardCheck}
        actions={
          tab === 'mark' ? (
            <>
              <Button variant="secondary" icon={CheckCheck} onClick={() => markAll('Present')}>
                <span className="hidden sm:inline">All present</span>
              </Button>
              <Button variant="primary" icon={Save} onClick={save}>
                Save
              </Button>
            </>
          ) : (
            <Button variant="secondary" icon={Download} onClick={exportRegister}>
              Export
            </Button>
          )
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="On roll" value={num(roster.length)} icon={Users} tone="brand" />
        <Stat label="Present" value={num(counts.Present)} hint={`${rate}% of the batch`} icon={CheckCheck} tone="emerald" />
        <Stat label="Absent" value={num(counts.Absent)} icon={ClipboardCheck} tone="rose" />
        <Stat label="Late / leave" value={num(counts.Late + counts.Leave)} icon={CalendarDays} tone="amber" />
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectInput label="Batch" value={activeBatch} onChange={(e) => setBatchId(e.target.value)} options={batchOptions} placeholder="Select batch" />
          <label className="block">
            <span className="label mb-1.5 block">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field" />
          </label>
          <div>
            <span className="label mb-1.5 block">Session attendance</span>
            <div className="flex h-9 items-center gap-3">
              <Progress value={rate} tone={rate >= 85 ? 'emerald' : rate >= 75 ? 'amber' : 'rose'} />
              <span className="tnum shrink-0 text-sm font-semibold">{rate}%</span>
            </div>
          </div>
        </div>
      </Card>

      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { key: 'mark', label: 'Mark register', count: roster.length },
          { key: 'register', label: 'History', count: register.dates.length },
          { key: 'insights', label: 'Insights' },
        ]}
      />

      {tab === 'mark' && (
        <Card padded={false}>
          <div className="border-b border-ink-200/80 p-3 dark:border-white/10">
            <SearchInput value={query} onChange={setQuery} placeholder="Find a student…" className="max-w-sm" />
          </div>
          {visible.length === 0 ? (
            <EmptyState icon={Users} title="No students in this batch" description="Pick another batch from the selector above." />
          ) : (
            <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
              {visible.map((s) => {
                const status = statusOf(s.id);
                return (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 p-3">
                    <Avatar name={String(s.name)} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{s.name}</p>
                      <p className="truncate text-xs text-ink-400">{s.rollNo}</p>
                    </div>
                    <div className="flex gap-1" role="group" aria-label={`Attendance for ${s.name}`}>
                      {STATUSES.map((st) => (
                        <button
                          key={st}
                          onClick={() => setStatus(s.id, st)}
                          aria-pressed={status === st}
                          className={cn(
                            'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
                            status === st
                              ? STATUS_STYLE[st]
                              : 'border-ink-200 text-ink-500 hover:bg-ink-100 dark:border-white/10 dark:text-ink-400 dark:hover:bg-white/10',
                          )}
                        >
                          {st[0]}
                          <span className="ml-1 hidden sm:inline">{st.slice(1)}</span>
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {tab === 'register' && (
        <Card padded={false}>
          <div className="scrollbar-slim overflow-x-auto p-3">
            <table className="w-full min-w-[48rem] text-sm">
              <thead>
                <tr className="border-b border-ink-200 dark:border-white/10">
                  <th className="sticky left-0 bg-white px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:bg-ink-900">
                    Student
                  </th>
                  {register.dates.map((d) => (
                    <th key={d} className="px-1 py-2 text-center text-[10px] font-semibold text-ink-400">
                      {new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-400">%</th>
                </tr>
              </thead>
              <tbody>
                {register.data.map((r) => (
                  <tr key={r.student.id} className="border-b border-ink-200/60 last:border-0 dark:border-white/5">
                    <td className="sticky left-0 max-w-[12rem] truncate bg-white px-3 py-2 dark:bg-ink-900">
                      <span className="block truncate text-sm font-medium text-ink-900 dark:text-white">{r.student.name}</span>
                      <span className="block truncate text-[11px] text-ink-400">{r.student.rollNo}</span>
                    </td>
                    {register.dates.map((d) => {
                      const v = r.marks[d];
                      return (
                        <td key={d} className="px-1 py-2 text-center">
                          <span
                            title={`${d}: ${v ?? 'not marked'}`}
                            className={cn(
                              'mx-auto grid h-6 w-6 place-items-center rounded text-[10px] font-bold',
                              v === 'Present' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : v === 'Absent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              : v === 'Late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                              : v === 'Leave' ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                              : 'bg-ink-100 text-ink-300 dark:bg-white/5',
                            )}
                          >
                            {v ? v[0] : '·'}
                          </span>
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-right">
                      <Badge tone={r.pct >= 75 ? 'positive' : r.pct >= 60 ? 'warning' : 'negative'}>{r.pct}%</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'insights' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Daily present rate" subtitle="Last 10 recorded sessions" icon={ClipboardCheck} />
            <BarChart
              data={trend.map((t) => ({
                ...t,
                color: t.value >= 85 ? CHART_COLORS[2] : t.value >= 75 ? CHART_COLORS[3] : CHART_COLORS[5],
              }))}
              formatValue={(n) => `${Math.round(n)}%`}
            />
          </Card>
          <Card>
            <CardHeader title="Students below 75%" subtitle="Shortfall risk for exam eligibility" icon={Users} />
            {register.data.filter((r) => r.pct < 75 && r.total > 0).length === 0 ? (
              <EmptyState icon={CheckCheck} title="Everyone is above the threshold" />
            ) : (
              <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
                {register.data
                  .filter((r) => r.pct < 75 && r.total > 0)
                  .sort((a, b) => a.pct - b.pct)
                  .slice(0, 10)
                  .map((r) => (
                    <li key={r.student.id} className="flex items-center gap-3 py-2.5">
                      <Avatar name={String(r.student.name)} size="xs" />
                      <span className="min-w-0 flex-1 truncate text-sm">{r.student.name}</span>
                      <div className="w-24">
                        <Progress value={r.pct} tone={r.pct >= 60 ? 'amber' : 'rose'} />
                      </div>
                      <span className="tnum w-10 text-right text-xs font-semibold">{r.pct}%</span>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
