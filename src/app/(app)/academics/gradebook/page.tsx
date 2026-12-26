'use client';

import { useMemo, useState } from 'react';
import { LayoutList, Download, Trophy, Percent, Users, TrendingUp } from 'lucide-react';
import { insert, labelOf, update, useCollection } from '@/lib/db';
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, PageHeader, SelectInput, Stat } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { BarChart, CHART_COLORS, DonutChart } from '@/components/charts';
import { cn, downloadFile, num, toCSV } from '@/lib/utils';

function letterFor(pct: number) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

export default function GradebookPage() {
  const grades = useCollection('grades');
  const exams = useCollection('exams');
  const students = useCollection('students');
  const subjects = useCollection('subjects');
  const batches = useCollection('batches');
  const toast = useToast();

  const examOptions = exams.map((e) => ({ value: e.id, label: `${e.name} (${e.type})` }));
  const [examId, setExamId] = useState('');
  const activeExam = examId || exams.find((e) => e.status === 'Completed')?.id || exams[0]?.id || '';

  const batchOptions = batches.map((b) => ({ value: b.id, label: b.name as string }));
  const [batchId, setBatchId] = useState('');

  const scoped = useMemo(
    () => grades.filter((g) => g.examId === activeExam && (!batchId || g.batchId === batchId)),
    [grades, activeExam, batchId],
  );

  const subjectIds = useMemo(() => [...new Set(scoped.map((g) => String(g.subjectId)))], [scoped]);
  const studentIds = useMemo(() => [...new Set(scoped.map((g) => String(g.studentId)))], [scoped]);

  const matrix = useMemo(() => {
    const rows = studentIds.map((sid) => {
      const student = students.find((s) => s.id === sid);
      const cells = subjectIds.map((subId) => scoped.find((g) => g.studentId === sid && g.subjectId === subId));
      const obtained = cells.reduce((a, c) => a + (Number(c?.marks) || 0), 0);
      const total = cells.reduce((a, c) => a + (Number(c?.maxMarks) || 0), 0);
      const pct = total ? (obtained / total) * 100 : 0;
      return { sid, student, cells, obtained, total, pct, grade: letterFor(pct) };
    });
    rows.sort((a, b) => b.pct - a.pct);
    return rows.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [studentIds, subjectIds, scoped, students]);

  const stats = useMemo(() => {
    const pcts = matrix.map((m) => m.pct).filter((p) => p > 0);
    const avg = pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : 0;
    const passed = matrix.filter((m) => m.pct >= 40).length;
    const dist = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'].map((g, i) => ({
      label: g,
      value: matrix.filter((m) => m.grade === g).length,
      color: CHART_COLORS[i % CHART_COLORS.length],
    })).filter((d) => d.value > 0);
    const bySubject = subjectIds.map((subId, i) => {
      const cells = scoped.filter((g) => g.subjectId === subId);
      const avgSub = cells.length ? cells.reduce((a, c) => a + (Number(c.marks) || 0) / (Number(c.maxMarks) || 100) * 100, 0) / cells.length : 0;
      return { label: labelOf('subjects', subId), value: Math.round(avgSub), color: CHART_COLORS[i % CHART_COLORS.length] };
    });
    return { avg, passed, passRate: matrix.length ? (passed / matrix.length) * 100 : 0, dist, bySubject };
  }, [matrix, subjectIds, scoped]);

  const setMark = (studentId: string, subjectId: string, value: string) => {
    const marks = value === '' ? null : Math.max(0, Math.min(100, Number(value)));
    const existing = scoped.find((g) => g.studentId === studentId && g.subjectId === subjectId);
    if (existing) {
      update('grades', existing.id, {
        marks,
        grade: letterFor(((marks ?? 0) / (Number(existing.maxMarks) || 100)) * 100),
        result: (marks ?? 0) >= 40 ? 'Pass' : 'Fail',
      });
    } else {
      insert('grades', {
        examId: activeExam,
        studentId,
        subjectId,
        batchId: students.find((s) => s.id === studentId)?.batchId ?? '',
        marks,
        maxMarks: 100,
        grade: letterFor(marks ?? 0),
        result: (marks ?? 0) >= 40 ? 'Pass' : 'Fail',
        remarks: '',
        status: 'Draft',
      });
    }
  };

  const exportCsv = () => {
    const data = matrix.map((r) => ({
      Rank: r.rank,
      Roll: r.student?.rollNo ?? '',
      Student: r.student?.name ?? '',
      ...Object.fromEntries(subjectIds.map((s, i) => [labelOf('subjects', s), r.cells[i]?.marks ?? ''])),
      Obtained: r.obtained,
      Total: r.total,
      Percentage: r.pct.toFixed(1),
      Grade: r.grade,
    }));
    downloadFile(`gradebook-${activeExam}.csv`, toCSV(data), 'text/csv');
    toast.success('Gradebook exported');
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Gradebook"
        description="Enter marks subject by subject; totals, grades and ranks recalculate instantly."
        icon={LayoutList}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={exportCsv}>
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                scoped.forEach((g) => update('grades', g.id, { status: 'Published' }));
                toast.success('Results published', `${scoped.length} entries marked as published.`);
              }}
            >
              Publish
            </Button>
          </>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Students assessed" value={num(matrix.length)} icon={Users} tone="brand" />
        <Stat label="Class average" value={`${stats.avg.toFixed(1)}%`} icon={Percent} tone="violet" />
        <Stat label="Pass rate" value={`${stats.passRate.toFixed(0)}%`} hint={`${stats.passed} passed`} icon={TrendingUp} tone="emerald" />
        <Stat label="Topper" value={matrix[0]?.student?.name?.split(' ')[0] ?? '—'} hint={matrix[0] ? `${matrix[0].pct.toFixed(1)}%` : ''} icon={Trophy} tone="amber" />
      </div>

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectInput label="Examination" value={activeExam} onChange={(e) => setExamId(e.target.value)} options={examOptions} placeholder="Select exam" />
          <SelectInput label="Batch" value={batchId} onChange={(e) => setBatchId(e.target.value)} options={batchOptions} placeholder="All batches" />
        </div>
      </Card>

      {matrix.length === 0 ? (
        <Card>
          <EmptyState
            icon={LayoutList}
            title="No marks recorded for this selection"
            description="Choose a completed examination, or a different batch, to see the marks matrix."
          />
        </Card>
      ) : (
        <>
          <Card padded={false} className="mb-4">
            <div className="scrollbar-slim overflow-x-auto p-3">
              <table className="w-full min-w-[46rem] text-sm">
                <thead>
                  <tr className="border-b border-ink-200 dark:border-white/10">
                    <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400 dark:bg-ink-900">
                      Rank · Student
                    </th>
                    {subjectIds.map((s) => (
                      <th key={s} className="min-w-[6rem] px-2 py-2 text-center text-[11px] font-semibold text-ink-400">
                        {labelOf('subjects', s)}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-400">Total</th>
                    <th className="px-3 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-400">%</th>
                    <th className="px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-ink-400">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.map((r) => (
                    <tr key={r.sid} className="border-b border-ink-200/60 last:border-0 dark:border-white/5">
                      <td className="sticky left-0 z-10 bg-white px-3 py-2 dark:bg-ink-900">
                        <div className="flex items-center gap-2">
                          <span className="tnum w-6 shrink-0 text-xs font-bold text-ink-400">{r.rank}</span>
                          <Avatar name={String(r.student?.name ?? '?')} size="xs" />
                          <span className="min-w-0">
                            <span className="block max-w-[10rem] truncate text-sm font-medium text-ink-900 dark:text-white">
                              {r.student?.name}
                            </span>
                            <span className="block text-[11px] text-ink-400">{r.student?.rollNo}</span>
                          </span>
                        </div>
                      </td>
                      {subjectIds.map((subId, i) => {
                        const cell = r.cells[i];
                        const v = cell?.marks;
                        return (
                          <td key={subId} className="px-2 py-2 text-center">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              defaultValue={v ?? ''}
                              onBlur={(e) => setMark(r.sid, subId, e.target.value)}
                              aria-label={`Marks for ${r.student?.name} in ${labelOf('subjects', subId)}`}
                              className={cn(
                                'tnum h-8 w-16 rounded-md border px-1 text-center text-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20',
                                Number(v) < 40
                                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300'
                                  : 'border-ink-200 bg-white dark:border-white/10 dark:bg-ink-950',
                              )}
                            />
                          </td>
                        );
                      })}
                      <td className="tnum px-3 py-2 text-right text-sm font-medium">
                        {r.obtained}/{r.total}
                      </td>
                      <td className="tnum px-3 py-2 text-right text-sm font-semibold">{r.pct.toFixed(1)}%</td>
                      <td className="px-3 py-2 text-center">
                        <Badge tone={r.pct >= 60 ? 'positive' : r.pct >= 40 ? 'warning' : 'negative'}>{r.grade}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Grade distribution" subtitle="Across the selected cohort" icon={Trophy} />
              <DonutChart data={stats.dist} centerValue={num(matrix.length)} centerLabel="students" size={170} />
            </Card>
            <Card>
              <CardHeader title="Subject averages" subtitle="Mean score per subject" icon={Percent} />
              <BarChart data={stats.bySubject} horizontal formatValue={(n) => `${Math.round(n)}%`} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
