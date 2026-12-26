'use client';

import { useMemo } from 'react';
import {
  Gauge, ClipboardCheck, Receipt, BookOpen, CalendarClock, NotebookPen, Megaphone, Award, IndianRupee,
} from 'lucide-react';
import { labelOf, useDatabase } from '@/lib/db';
import { useSession } from '@/lib/auth';
import { Avatar, Badge, Card, CardHeader, EmptyState, PageHeader, Progress, Stat } from '@/components/ui';
import { BarChart, CHART_COLORS, GaugeRing } from '@/components/charts';
import { formatDate, groupBy, money, num, relativeTime, sum, WEEKDAYS } from '@/lib/utils';

export default function PortalPage() {
  const db = useDatabase();
  const { user, role } = useSession();

  const data = useMemo(() => {
    const students = (db.students ?? []).filter((s) => s.status === 'Active');
    const me = students[0];
    if (!me) return null;

    const attendance = (db.attendance ?? []).filter((a) => a.studentId === me.id);
    const present = attendance.filter((a) => a.status === 'Present').length;
    const attendancePct = attendance.length ? Math.round((present / attendance.length) * 100) : 0;

    const invoices = (db.invoices ?? []).filter((i) => i.studentId === me.id);
    const due = sum(invoices, (i) => i.balance);
    const paid = sum(invoices, (i) => i.paid);

    const grades = (db.grades ?? []).filter((g) => g.studentId === me.id);
    const bySubject = Object.entries(groupBy(grades, (g) => String(g.subjectId))).map(([sid, rows], i) => ({
      label: labelOf('subjects', sid),
      value: Math.round(rows.reduce((a, r) => a + (Number(r.marks) || 0), 0) / rows.length),
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
    const avgScore = grades.length ? grades.reduce((a, g) => a + (Number(g.marks) || 0), 0) / grades.length : 0;

    const todayName = WEEKDAYS[(new Date().getDay() + 6) % 7] ?? 'Monday';
    const timetable = (db.timetable ?? [])
      .filter((t) => t.batchId === me.batchId && t.day === todayName)
      .sort((a, b) => Number(a.period) - Number(b.period));

    const assignments = (db.assignments ?? [])
      .filter((a) => a.batchId === me.batchId && a.status === 'Published')
      .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))
      .slice(0, 5);

    const certificates = (db.certificates ?? []).filter((c) => c.studentId === me.id);

    return {
      me, attendancePct, attendanceCount: attendance.length, due, paid, invoices,
      bySubject, avgScore, timetable, todayName, assignments, certificates,
      announcements: (db.announcements ?? []).filter((a) => a.status === 'Published').slice(0, 4),
    };
  }, [db]);

  if (!data) {
    return (
      <Card>
        <EmptyState icon={Gauge} title="No student record available" description="Restore the demo dataset from Data Manager." />
      </Card>
    );
  }

  const { me } = data;
  const viewerLabel = role === 'parent' ? `Ward: ${me.name}` : String(me.name);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={role === 'parent' ? 'Parent Portal' : 'My Portal'}
        description={`${viewerLabel} · ${labelOf('programs', me.programId as string)} · ${labelOf('batches', me.batchId as string)}`}
        icon={Gauge}
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={String(me.name)} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold text-ink-900 dark:text-white">{me.name}</p>
            <p className="text-sm text-ink-500 dark:text-ink-400">
              {me.admissionNo} · Roll {me.rollNo} · {me.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>{String(me.status)}</Badge>
            <Badge tone="neutral">{String(me.category)}</Badge>
            {me.hostel === 'Yes' && <Badge tone="brand">Hosteller</Badge>}
            {me.transport === 'Yes' && <Badge tone="brand">Transport</Badge>}
          </div>
        </div>
      </Card>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Attendance" value={`${data.attendancePct}%`} hint={`${data.attendanceCount} sessions recorded`} icon={ClipboardCheck} tone={data.attendancePct >= 75 ? 'emerald' : 'rose'} />
        <Stat label="Average score" value={`${data.avgScore.toFixed(1)}`} hint="across published results" icon={Award} tone="violet" />
        <Stat label="Fees paid" value={money(data.paid)} icon={IndianRupee} tone="brand" />
        <Stat label="Balance due" value={money(data.due)} hint={data.due > 0 ? 'payment pending' : 'all clear'} icon={Receipt} tone={data.due > 0 ? 'amber' : 'emerald'} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Attendance standing" subtitle="Threshold for exam eligibility is 75%" icon={ClipboardCheck} />
          <div className="flex flex-col items-center gap-3">
            <GaugeRing
              value={data.attendancePct}
              label="present"
              color={data.attendancePct >= 75 ? CHART_COLORS[2] : CHART_COLORS[5]}
              size={160}
            />
            <p className="text-center text-xs text-ink-500 dark:text-ink-400">
              {data.attendancePct >= 75
                ? 'Comfortably above the minimum requirement.'
                : 'Below the 75% threshold — attendance needs to improve.'}
            </p>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Subject performance" subtitle="Average marks per subject" icon={BookOpen} />
          {data.bySubject.length === 0 ? (
            <EmptyState icon={BookOpen} title="No results published yet" />
          ) : (
            <BarChart data={data.bySubject} horizontal formatValue={(n) => `${Math.round(n)}`} />
          )}
        </Card>

        <Card>
          <CardHeader title={`Today · ${data.todayName}`} subtitle="Class schedule" icon={CalendarClock} />
          {data.timetable.length === 0 ? (
            <EmptyState icon={CalendarClock} title="No classes today" />
          ) : (
            <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
              {data.timetable.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-2.5">
                  <span className="tnum w-16 shrink-0 text-xs font-semibold text-ink-500 dark:text-ink-400">{String(t.startTime)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">
                      {labelOf('subjects', t.subjectId as string)}
                    </p>
                    <p className="truncate text-xs text-ink-400">
                      {labelOf('staff', t.facultyId as string)} · {t.room}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Assignments due" subtitle="Published to your batch" icon={NotebookPen} />
          {data.assignments.length === 0 ? (
            <EmptyState icon={NotebookPen} title="Nothing pending" />
          ) : (
            <ul className="space-y-3">
              {data.assignments.map((a) => (
                <li key={a.id}>
                  <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{a.title}</p>
                  <p className="text-xs text-ink-400">
                    Due {formatDate(a.dueDate as string)} · {a.maxMarks} marks
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Fee statement" subtitle={`${data.invoices.length} invoices raised`} icon={Receipt} />
          <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
            {data.invoices.map((i) => (
              <li key={i.id} className="py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{i.term}</p>
                    <p className="text-xs text-ink-400">
                      {i.invoiceNo} · due {formatDate(i.dueDate as string)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="tnum text-sm font-semibold">{money(i.amount)}</p>
                    <Badge>{String(i.status)}</Badge>
                  </div>
                </div>
                <div className="mt-2">
                  <Progress value={(Number(i.paid) / Number(i.amount)) * 100} tone={Number(i.balance) === 0 ? 'emerald' : 'amber'} />
                </div>
              </li>
            ))}
            {data.invoices.length === 0 && <li className="py-6 text-center text-xs text-ink-400">No invoices raised.</li>}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Announcements" subtitle="From the institute" icon={Megaphone} />
          <ul className="space-y-3">
            {data.announcements.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 border-b border-ink-200/60 pb-3 last:border-0 last:pb-0 dark:border-white/10">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{a.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-500 dark:text-ink-400">{a.body}</p>
                  <p className="mt-1 text-[11px] text-ink-400">{relativeTime(a.createdAt)}</p>
                </div>
                <Badge>{String(a.priority)}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Certificates" subtitle={`${data.certificates.length} issued`} icon={Award} />
          {data.certificates.length === 0 ? (
            <EmptyState icon={Award} title="No certificates yet" />
          ) : (
            <ul className="space-y-2.5">
              {data.certificates.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{c.type}</p>
                    <p className="truncate text-xs text-ink-400">{c.certificateNo}</p>
                  </div>
                  <Badge>{String(c.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
