'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  Users, IndianRupee, ClipboardCheck, UserPlus, AlertTriangle, CalendarDays, ArrowRight, Receipt,
  GraduationCap, LifeBuoy, Megaphone, Wallet, TrendingUp,
} from 'lucide-react';
import { useDatabase } from '@/lib/db';
import { useSession } from '@/lib/auth';
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader, Progress, Stat } from '@/components/ui';
import { BarChart, CHART_COLORS, DonutChart, GaugeRing, LineChart, StackedBar } from '@/components/charts';
import { compactMoney, formatDate, groupBy, money, num, relativeTime, sum, today } from '@/lib/utils';

export default function DashboardPage() {
  const db = useDatabase();
  const { user, role } = useSession();
  const showFinance = ['superadmin', 'principal', 'accountant'].includes(role);
  const showAdmissions = ['superadmin', 'principal', 'admissions'].includes(role);

  const m = useMemo(() => {
    const students = db.students ?? [];
    const invoices = db.invoices ?? [];
    const payments = db.payments ?? [];
    const attendance = db.attendance ?? [];
    const admissions = db.admissions ?? [];
    const tickets = db.tickets ?? [];
    const expenses = db.expenses ?? [];

    const active = students.filter((s) => s.status === 'Active');
    const billed = sum(invoices, (i) => i.amount);
    const collected = sum(invoices, (i) => i.paid);
    const outstanding = sum(invoices, (i) => i.balance);
    const overdue = invoices.filter((i) => i.status === 'Overdue');

    /* attendance over the most recent recorded days */
    const byDate = groupBy(attendance, (a) => a.date as string);
    const days = Object.keys(byDate).sort().slice(-10);
    const attendanceSeries = days.map((d) => {
      const rows = byDate[d];
      const present = rows.filter((r) => r.status === 'Present').length;
      return rows.length ? Math.round((present / rows.length) * 100) : 0;
    });
    const latestRate = attendanceSeries.at(-1) ?? 0;

    /* fee trend by month */
    const monthKey = (iso: string) => (iso || '').slice(0, 7);
    const months = Array.from(new Set(invoices.map((i) => monthKey(i.issueDate)))).filter(Boolean).sort().slice(-8);
    const billedByMonth = months.map((mo) => sum(invoices.filter((i) => monthKey(i.issueDate) === mo), (i) => i.amount));
    const collectedByMonth = months.map((mo) => sum(payments.filter((p) => monthKey(p.date) === mo), (p) => p.amount));
    const monthLabels = months.map((mo) => new Date(`${mo}-01`).toLocaleDateString('en-IN', { month: 'short' }));

    /* admissions funnel */
    const stages = ['New', 'Contacted', 'Counselling', 'Application', 'Admitted', 'Lost'];
    const funnel = stages.map((s, i) => ({
      label: s,
      value: admissions.filter((a) => a.stage === s).length,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));

    /* enrolment by program */
    const byProgram = groupBy(active, (s) => String(s.programId));
    const programMix = Object.entries(byProgram)
      .map(([pid, rows]) => ({
        label: (db.programs ?? []).find((p) => p.id === pid)?.code ?? 'Other',
        value: rows.length,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    /* collections mix */
    const payMix = Object.entries(groupBy(payments, (p) => String(p.mode))).map(([mode, rows]) => ({
      label: mode,
      value: rows.length,
    }));

    return {
      activeCount: active.length,
      totalStudents: students.length,
      staffCount: (db.staff ?? []).length,
      billed,
      collected,
      outstanding,
      collectionRate: billed ? (collected / billed) * 100 : 0,
      overdueCount: overdue.length,
      overdueValue: sum(overdue, (i) => i.balance),
      attendanceSeries,
      attendanceLabels: days.map((d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })),
      latestRate,
      monthLabels,
      billedByMonth,
      collectedByMonth,
      funnel,
      programMix,
      payMix,
      newLeads: admissions.filter((a) => a.stage === 'New').length,
      admitted: admissions.filter((a) => a.stage === 'Admitted').length,
      openTickets: tickets.filter((t) => ['Open', 'In Progress', 'On Hold'].includes(String(t.status))).length,
      expenseTotal: sum(expenses, (e) => e.amount),
      recentPayments: [...payments].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6),
      overdueInvoices: overdue.slice(0, 6),
      upcomingEvents: (db.events ?? [])
        .filter((e) => String(e.startDate) >= today())
        .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)))
        .slice(0, 5),
      announcements: (db.announcements ?? []).filter((a) => a.status === 'Published').slice(0, 4),
      pendingLeaves: (db.leaves ?? []).filter((l) => l.status === 'Pending').length,
      pendingPayroll: (db.payroll ?? []).filter((p) => p.status === 'Pending').length,
    };
  }, [db]);

  const studentById = (id: string) => (db.students ?? []).find((s) => s.id === id)?.name ?? '—';

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`Good to see you, ${user?.name?.split(' ')[0] ?? 'there'}`}
        description={`${user?.roleLabel} · academic year ${(db.settings?.[0]?.academicYear as string) ?? '2026-27'}`}
        icon={TrendingUp}
        actions={
          <>
            <Link href="/reports">
              <Button variant="secondary">Report centre</Button>
            </Link>
            {showAdmissions && (
              <Link href="/admissions/pipeline">
                <Button variant="primary" icon={UserPlus}>
                  Pipeline
                </Button>
              </Link>
            )}
          </>
        }
      />

      {/* ------------------------------- KPIs ------------------------------- */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Active students" value={num(m.activeCount)} hint={`${num(m.totalStudents)} on record`} icon={Users} tone="brand" trend={4.2} />
        <Stat label="Attendance today" value={`${m.latestRate}%`} hint="last recorded day" icon={ClipboardCheck} tone="emerald" trend={m.latestRate >= 85 ? 1.4 : -2.1} />
        {showFinance ? (
          <>
            <Stat label="Fees collected" value={compactMoney(m.collected)} hint={`of ${compactMoney(m.billed)} billed`} icon={IndianRupee} tone="violet" trend={6.8} />
            <Stat label="Outstanding" value={compactMoney(m.outstanding)} hint={`${m.overdueCount} invoices overdue`} icon={AlertTriangle} tone="rose" trend={-3.4} />
          </>
        ) : (
          <>
            <Stat label="Open tickets" value={num(m.openTickets)} hint="helpdesk queue" icon={LifeBuoy} tone="amber" />
            <Stat label="Faculty & staff" value={num(m.staffCount)} hint="on the payroll" icon={GraduationCap} tone="violet" />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* --------------------------- fee trend --------------------------- */}
        {showFinance && (
          <Card className="lg:col-span-2">
            <CardHeader
              title="Billing vs collection"
              subtitle="Last 8 months of invoiced value against receipts"
              icon={IndianRupee}
              action={
                <Link href="/finance/overview">
                  <Button size="sm" variant="ghost">
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              }
            />
            <LineChart
              labels={m.monthLabels}
              series={[
                { name: 'Invoiced', points: m.billedByMonth, color: CHART_COLORS[1] },
                { name: 'Collected', points: m.collectedByMonth, color: CHART_COLORS[0] },
              ]}
              formatValue={(n) => compactMoney(n)}
            />
          </Card>
        )}

        {/* --------------------------- collection gauge --------------------------- */}
        {showFinance ? (
          <Card>
            <CardHeader title="Collection efficiency" subtitle="Receipts as a share of invoiced value" icon={Wallet} />
            <div className="flex flex-col items-center gap-4">
              <GaugeRing value={m.collectionRate} label="collected" color={CHART_COLORS[2]} size={150} />
              <dl className="grid w-full grid-cols-2 gap-3">
                <div className="surface-muted p-3">
                  <dt className="label">Collected</dt>
                  <dd className="tnum mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">{money(m.collected)}</dd>
                </div>
                <div className="surface-muted p-3">
                  <dt className="label">Outstanding</dt>
                  <dd className="tnum mt-1 text-sm font-semibold text-rose-600 dark:text-rose-400">{money(m.outstanding)}</dd>
                </div>
              </dl>
            </div>
          </Card>
        ) : (
          <Card>
            <CardHeader title="Attendance trend" subtitle="Daily present rate" icon={ClipboardCheck} />
            <LineChart labels={m.attendanceLabels} series={[{ name: 'Present %', points: m.attendanceSeries }]} formatValue={(n) => `${Math.round(n)}%`} height={200} />
          </Card>
        )}

        {/* --------------------------- attendance --------------------------- */}
        <Card className={showFinance ? 'lg:col-span-2' : 'lg:col-span-2'}>
          <CardHeader
            title="Attendance, last 10 sessions"
            subtitle="Share of students marked present"
            icon={ClipboardCheck}
            action={
              <Link href="/academics/attendance">
                <Button size="sm" variant="ghost">
                  Mark <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            }
          />
          <BarChart
            data={m.attendanceLabels.map((l, i) => ({
              label: l,
              value: m.attendanceSeries[i],
              color: m.attendanceSeries[i] >= 85 ? CHART_COLORS[2] : m.attendanceSeries[i] >= 75 ? CHART_COLORS[3] : CHART_COLORS[5],
            }))}
            formatValue={(n) => `${Math.round(n)}%`}
            height={220}
          />
        </Card>

        {/* --------------------------- programme mix --------------------------- */}
        <Card>
          <CardHeader title="Enrolment by program" subtitle="Active students" icon={GraduationCap} />
          <DonutChart data={m.programMix} centerValue={num(m.activeCount)} centerLabel="students" size={170} />
        </Card>

        {/* --------------------------- admissions funnel --------------------------- */}
        {showAdmissions && (
          <Card>
            <CardHeader
              title="Admissions funnel"
              subtitle={`${m.newLeads} new · ${m.admitted} admitted`}
              icon={UserPlus}
              action={
                <Link href="/admissions/pipeline">
                  <Button size="sm" variant="ghost">
                    Board <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              }
            />
            <BarChart data={m.funnel} horizontal />
          </Card>
        )}

        {/* --------------------------- overdue --------------------------- */}
        {showFinance && (
          <Card>
            <CardHeader title="Overdue invoices" subtitle={`${money(m.overdueValue)} at risk`} icon={AlertTriangle} />
            {m.overdueInvoices.length === 0 ? (
              <EmptyState icon={Receipt} title="Nothing overdue" description="Every invoice is within its due date." />
            ) : (
              <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
                {m.overdueInvoices.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{studentById(i.studentId)}</p>
                      <p className="text-xs text-ink-400">
                        {i.invoiceNo} · due {formatDate(i.dueDate)}
                      </p>
                    </div>
                    <span className="tnum shrink-0 text-sm font-semibold text-rose-600 dark:text-rose-400">{money(i.balance)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {/* --------------------------- recent payments --------------------------- */}
        {showFinance && (
          <Card>
            <CardHeader title="Recent receipts" subtitle="Latest collections" icon={Receipt} />
            <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
              {m.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{studentById(p.studentId)}</p>
                    <p className="text-xs text-ink-400">
                      {p.receiptNo} · {p.mode}
                    </p>
                  </div>
                  <span className="tnum shrink-0 text-sm font-semibold text-emerald-600 dark:text-emerald-400">{money(p.amount)}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* --------------------------- events --------------------------- */}
        <Card>
          <CardHeader
            title="Upcoming events"
            subtitle="Next on the academic calendar"
            icon={CalendarDays}
            action={
              <Link href="/calendar">
                <Button size="sm" variant="ghost">
                  Calendar <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            }
          />
          {m.upcomingEvents.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No events scheduled" />
          ) : (
            <ul className="space-y-2.5">
              {m.upcomingEvents.map((e) => (
                <li key={e.id} className="flex items-start gap-3">
                  <span className="grid h-10 w-11 shrink-0 place-items-center rounded-lg bg-brand-50 text-center dark:bg-brand-500/10">
                    <span className="block text-[10px] font-semibold uppercase text-brand-600 dark:text-brand-300">
                      {new Date(e.startDate as string).toLocaleDateString('en-IN', { month: 'short' })}
                    </span>
                    <span className="tnum -mt-0.5 block text-sm font-bold text-brand-700 dark:text-brand-200">
                      {new Date(e.startDate as string).getDate()}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900 dark:text-white">{e.title}</p>
                    <p className="truncate text-xs text-ink-400">
                      {e.venue} · {e.type}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* --------------------------- announcements --------------------------- */}
        <Card>
          <CardHeader
            title="Latest announcements"
            subtitle="Published to the community"
            icon={Megaphone}
            action={
              <Link href="/announcements">
                <Button size="sm" variant="ghost">
                  All <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            }
          />
          <ul className="space-y-3">
            {m.announcements.map((a) => (
              <li key={a.id}>
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink-900 dark:text-white">{a.title}</p>
                  <Badge>{String(a.priority)}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-ink-400">
                  {a.audience} · {relativeTime(a.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>

        {/* --------------------------- workload --------------------------- */}
        <Card>
          <CardHeader title="Needs attention" subtitle="Items waiting on a decision" icon={AlertTriangle} />
          <ul className="space-y-3.5">
            <WorkItem label="Leave requests pending" value={m.pendingLeaves} href="/operations/leaves" max={20} />
            <WorkItem label="Payroll runs pending" value={m.pendingPayroll} href="/finance/payroll" max={45} />
            <WorkItem label="Helpdesk tickets open" value={m.openTickets} href="/engagement/tickets" max={40} />
            <WorkItem label="Invoices overdue" value={m.overdueCount} href="/finance/invoices" max={60} />
          </ul>
          <div className="mt-4">
            <p className="label mb-2">Payment mix</p>
            <StackedBar data={m.payMix} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function WorkItem({ label, value, href, max }: { label: string; value: number; href: string; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <li>
      <Link href={href} className="group block">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-sm text-ink-700 transition group-hover:text-brand-600 dark:text-ink-200">{label}</span>
          <span className="tnum text-sm font-semibold text-ink-900 dark:text-white">{value}</span>
        </div>
        <Progress value={pct} tone={pct > 66 ? 'rose' : pct > 33 ? 'amber' : 'emerald'} />
      </Link>
    </li>
  );
}
