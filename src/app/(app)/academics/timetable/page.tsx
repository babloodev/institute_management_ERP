'use client';

import { useMemo, useState } from 'react';
import { CalendarClock, Download, Printer } from 'lucide-react';
import { labelOf, update, useCollection } from '@/lib/db';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, SelectInput } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { cn, downloadFile, toCSV, WEEKDAYS } from '@/lib/utils';

export default function TimetablePage() {
  const slots = useCollection('timetable');
  const batches = useCollection('batches');
  const subjects = useCollection('subjects');
  const staff = useCollection('staff');
  const toast = useToast();

  const batchOptions = useMemo(
    () => [...new Set(slots.map((s) => String(s.batchId)))].map((id) => ({ value: id, label: labelOf('batches', id) })),
    [slots],
  );

  const [batchId, setBatchId] = useState('');
  const activeBatch = batchId || batchOptions[0]?.value || '';
  const [editing, setEditing] = useState<Record<string, any> | null>(null);

  const rows = useMemo(() => slots.filter((s) => s.batchId === activeBatch), [slots, activeBatch]);
  const periods = useMemo(() => [...new Set(rows.map((r) => Number(r.period)))].sort((a, b) => a - b), [rows]);
  const cell = (day: string, period: number) => rows.find((r) => r.day === day && Number(r.period) === period);

  const exportCsv = () => {
    const data = rows.map((r) => ({
      Day: r.day,
      Period: r.period,
      Time: `${r.startTime}–${r.endTime}`,
      Subject: labelOf('subjects', r.subjectId as string),
      Faculty: labelOf('staff', r.facultyId as string),
      Room: r.room,
    }));
    downloadFile(`timetable-${labelOf('batches', activeBatch)}.csv`, toCSV(data), 'text/csv');
    toast.success('Timetable exported');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Timetable"
        description="Weekly class schedule per batch. Tap any period to reassign it."
        icon={CalendarClock}
        actions={
          <>
            <Button variant="secondary" icon={Printer} onClick={() => window.print()}>
              <span className="hidden sm:inline">Print</span>
            </Button>
            <Button variant="secondary" icon={Download} onClick={exportCsv}>
              <span className="hidden sm:inline">Export</span>
            </Button>
          </>
        }
      />

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <SelectInput
            label="Batch"
            value={activeBatch}
            onChange={(e) => setBatchId(e.target.value)}
            options={batchOptions}
            placeholder="Select batch"
          />
          <div>
            <span className="label mb-1.5 block">Class teacher</span>
            <p className="field flex items-center">{labelOf('staff', String(batches.find((b) => b.id === activeBatch)?.classTeacherId ?? ''))}</p>
          </div>
          <div>
            <span className="label mb-1.5 block">Periods per week</span>
            <p className="field flex items-center tnum">{rows.length}</p>
          </div>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon={CalendarClock} title="No periods scheduled" description="Pick another batch to see its weekly plan." />
        </Card>
      ) : (
        <Card padded={false}>
          <div className="scrollbar-slim overflow-x-auto p-3">
            <table className="w-full min-w-[46rem] border-separate border-spacing-1 text-sm">
              <thead>
                <tr>
                  <th className="w-24 px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400">Period</th>
                  {WEEKDAYS.map((d) => (
                    <th key={d} className="px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                      {d.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {periods.map((p) => {
                  const sample = rows.find((r) => Number(r.period) === p);
                  return (
                    <tr key={p}>
                      <th className="rounded-lg bg-ink-100 px-2 py-2 text-left align-middle dark:bg-white/5">
                        <span className="block text-xs font-semibold text-ink-800 dark:text-ink-100">P{p}</span>
                        <span className="tnum block text-[10px] text-ink-400">
                          {sample?.startTime}–{sample?.endTime}
                        </span>
                      </th>
                      {WEEKDAYS.map((d) => {
                        const c = cell(d, p);
                        if (!c)
                          return (
                            <td key={d} className="rounded-lg border border-dashed border-ink-200 p-2 text-center text-[11px] text-ink-300 dark:border-white/10">
                              Free
                            </td>
                          );
                        const subject = subjects.find((s) => s.id === c.subjectId);
                        const tone =
                          subject?.type === 'Lab' ? 'bg-violet-50 dark:bg-violet-500/10'
                          : subject?.type === 'Elective' ? 'bg-amber-50 dark:bg-amber-500/10'
                          : 'bg-brand-50 dark:bg-brand-500/10';
                        return (
                          <td key={d} className="p-0">
                            <button
                              onClick={() => setEditing(c)}
                              className={cn(
                                'h-full w-full rounded-lg p-2 text-left transition hover:ring-2 hover:ring-brand-500/40',
                                tone,
                              )}
                            >
                              <span className="block truncate text-xs font-semibold text-ink-900 dark:text-white">
                                {subject?.name ?? '—'}
                              </span>
                              <span className="block truncate text-[11px] text-ink-500 dark:text-ink-400">
                                {labelOf('staff', c.facultyId as string)}
                              </span>
                              <span className="mt-1 block text-[10px] text-ink-400">Room {c.room}</span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-ink-200/70 px-4 py-3 text-xs text-ink-500 dark:border-white/10">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-brand-50 ring-1 ring-brand-200 dark:bg-brand-500/20" /> Core
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-amber-50 ring-1 ring-amber-200 dark:bg-amber-500/20" /> Elective
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-violet-50 ring-1 ring-violet-200 dark:bg-violet-500/20" /> Lab
            </span>
          </div>
        </Card>
      )}

      {editing && (
        <Modal
          open
          onClose={() => setEditing(null)}
          title={`${editing.day} · Period ${editing.period}`}
          description={`${editing.startTime}–${editing.endTime} · ${labelOf('batches', editing.batchId)}`}
          size="sm"
          footer={<Button onClick={() => setEditing(null)}>Done</Button>}
        >
          <div className="grid gap-4">
            <SelectInput
              label="Subject"
              value={String(editing.subjectId)}
              onChange={(e) => {
                const subjectId = e.target.value;
                const facultyId = subjects.find((s) => s.id === subjectId)?.facultyId ?? editing.facultyId;
                update('timetable', editing.id, { subjectId, facultyId });
                setEditing({ ...editing, subjectId, facultyId });
                toast.success('Period updated');
              }}
              options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))}
            />
            <SelectInput
              label="Faculty"
              value={String(editing.facultyId)}
              onChange={(e) => {
                update('timetable', editing.id, { facultyId: e.target.value });
                setEditing({ ...editing, facultyId: e.target.value });
                toast.success('Faculty reassigned');
              }}
              options={staff.filter((s) => s.role === 'Teacher').map((s) => ({ value: s.id, label: s.name as string }))}
            />
            <div className="surface-muted p-3 text-xs text-ink-500 dark:text-ink-400">
              Room <Badge tone="neutral">{String(editing.room)}</Badge> · changes save immediately to this browser.
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
