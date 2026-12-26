'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { BarChart3, IndianRupee, TrendingDown, AlertTriangle, Wallet, PiggyBank, ArrowRight, Receipt } from 'lucide-react';
import { labelOf, useDatabase } from '@/lib/db';
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader, Progress, Stat } from '@/components/ui';
import { BarChart, CHART_COLORS, DonutChart, GaugeRing, LineChart } from '@/components/charts';
import { compactMoney, formatDate, groupBy, money, num, sum } from '@/lib/utils';

export default function FinanceOverviewPage() {
  const db = useDatabase();

  const m = useMemo(() => {
    const invoices = db.invoices ?? [];
    const payments = db.payments ?? [];
    const expenses = db.expenses ?? [];
    const payroll = db.payroll ?? [];
    const scholarships = db.scholarships ?? [];

    const billed = sum(invoices, (i) => i.amount);
    const collected = sum(invoices, (i) => i.paid);
    const outstanding = sum(invoices, (i) => i.balance);
    const spend = sum(expenses.filter((e) => e.status === 'Approved'), (e) => e.amount);
    const payrollCost = sum(payroll, (p) => p.net);
    const concessions = sum(scholarships.filter((s) => s.status === 'Approved'), (s) => s.amount);

    const monthKey = (iso: string) => (iso || '').slice(0, 7);
    const months = [...new Set([...invoices.map((i) => monthKey(i.issueDate)), ...expenses.map((e) => monthKey(e.date))])]
      .filter(Boolean)
      .sort()
      .slice(-8);
    const labels = months.map((mo) => new Date(`${mo}-01`).toLocaleDateString('en-IN', { month: 'short' }));
    const income = months.map((mo) => sum(payments.filter((p) => monthKey(p.date) === mo), (p) => p.amount));
    const outflow = months.map((mo) => sum(expenses.filter((e) => monthKey(e.date) === mo), (e) => e.amount));

    const modeMix = Object.entries(groupBy(payments, (p) => String(p.mode)))
      .map(([mode, rows]) => ({ label: mode, value: Math.round(sum(rows, (r) => r.amount)) }))
      .sort((a, b) => b.value - a.value);

    const expenseMix = Object.entries(groupBy(expenses, (e) => String(e.category)))
      .map(([cat, rows]) => ({ label: cat, value: Math.round(sum(rows, (r) => r.amount)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);

    /* ageing buckets on unpaid balance */
    const todayMs = Date.now();
    const buckets = [
      { label: 'Not due', min: -Infinity, max: 0 },
      { label: '1–30 d', min: 0, max: 30 },
      { label: '31–60 d', min: 30, max: 60 },
      { label: '61–90 d', min: 60, max: 90 },
      { label: '90 d +', min: 90, max: Infinity },
    ];
    const ageing = buckets.map((b, i) => {
      const value = sum(
        invoices.filter((inv) => {
          if (Number(inv.balance) <= 0) return false;
          const days = (todayMs - new Date(String(inv.dueDate)).getTime()) / 86400000;
          return days > b.min && days <= b.max;
        }),
        (inv) => inv.balance,
      );
      return { label: b.label, value: Math.round(value), color: CHART_COLORS[i % CHART_COLORS.length] };
    });

    const byProgram = Object.entries(
      groupBy(invoices, (i) => String((db.students ?? []).find((s) => s.id === i.studentId)?.programId ?? 'other')),
    )
      .map(([pid, rows]) => ({ label: (db.programs ?? []).find((p) => p.id === pid)?.code ?? 'Other', value: Math.round(sum(rows, (r) => r.paid)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);

    const defaulters = invoices
      .filter((i) => Number(i.balance) > 0)
      .sort((a, b) => Number(b.balance) - Number(a.balance))
      .slice(0, 8);

    return {
      billed, collected, outstanding, spend, payrollCost, concessions,
      net: collected - spend,
      collectionRate: billed ? (collected / billed) * 100 : 0,
      labels, income, outflow, modeMix, expenseMix, ageing, byProgram, defaulters,
      overdueCount: invoices.filter((i) => i.status === 'Overdue').length,
      pendingExpense: expenses.filter((e) => e.status === 'Pending').length,
    };
  }, [db]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Finance Overview"
        description="Receivables, collections, spend and surplus across the academic year."
        icon={BarChart3}
        actions={
          <Link href="/finance/invoices">
            <Button variant="primary" icon={Receipt}>
              Invoices
            </Button>
          </Link>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total invoiced" value={compactMoney(m.billed)} hint="academic year to date" icon={Receipt} tone="brand" />
        <Stat label="Collected" value={compactMoney(m.collected)} hint={`${m.collectionRate.toFixed(1)}% of billing`} icon={IndianRupee} tone="emerald" trend={5.9} />
        <Stat label="Outstanding" value={compactMoney(m.outstanding)} hint={`${m.overdueCount} invoices overdue`} icon={AlertTriangle} tone="rose" trend={-2.8} />
        <Stat label="Operating surplus" value={compactMoney(m.net)} hint={`spend ${compactMoney(m.spend)}`} icon={PiggyBank} tone="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Cash in vs cash out" subtitle="Receipts against approved expense vouchers" icon={BarChart3} />
          <LineChart
            labels={m.labels}
            series={[
              { name: 'Receipts', points: m.income, color: CHART_COLORS[2] },
              { name: 'Expenses', points: m.outflow, color: CHART_COLORS[5] },
            ]}
            formatValue={(n) => compactMoney(n)}
          />
        </Card>

        <Card>
          <CardHeader title="Collection efficiency" subtitle="Receipts over invoiced value" icon={Wallet} />
          <div className="flex flex-col items-center gap-4">
            <GaugeRing value={m.collectionRate} label="collected" color={CHART_COLORS[0]} size={160} />
            <dl className="w-full space-y-2.5">
              <Row label="Invoiced" value={money(m.billed)} />
              <Row label="Collected" value={money(m.collected)} tone="emerald" />
              <Row label="Outstanding" value={money(m.outstanding)} tone="rose" />
              <Row label="Concessions" value={money(m.concessions)} />
            </dl>
          </div>
        </Card>

        <Card>
          <CardHeader title="Receivables ageing" subtitle="Unpaid balance by days past due" icon={AlertTriangle} />
          <BarChart data={m.ageing} horizontal formatValue={(n) => compactMoney(n)} />
        </Card>

        <Card>
          <CardHeader title="Collection by mode" subtitle="Share of receipts" icon={IndianRupee} />
          <DonutChart
            data={m.modeMix}
            centerValue={compactMoney(m.collected)}
            centerLabel="collected"
            size={160}
            formatValue={compactMoney}
          />
        </Card>

        <Card>
          <CardHeader title="Expense mix" subtitle="Approved and pending vouchers" icon={TrendingDown} />
          <BarChart data={m.expenseMix} horizontal formatValue={(n) => compactMoney(n)} />
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Revenue by program" subtitle="Collected fees mapped to the student's program" icon={BarChart3} />
          <BarChart data={m.byProgram} formatValue={(n) => compactMoney(n)} height={230} />
        </Card>

        <Card>
          <CardHeader
            title="Largest outstanding"
            subtitle={`${m.overdueCount} invoices overdue`}
            icon={AlertTriangle}
            action={
              <Link href="/finance/invoices">
                <Button size="sm" variant="ghost">
                  All <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            }
          />
          {m.defaulters.length === 0 ? (
            <EmptyState icon={Receipt} title="All clear" description="No outstanding balances." />
          ) : (
            <ul className="divide-y divide-ink-200/70 dark:divide-white/10">
              {m.defaulters.map((i) => (
                <li key={i.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-900 dark:text-white">
                        {labelOf('students', i.studentId as string)}
                      </p>
                      <p className="text-xs text-ink-400">
                        {i.invoiceNo} · due {formatDate(i.dueDate as string)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tnum text-sm font-semibold text-rose-600 dark:text-rose-400">{money(i.balance)}</p>
                      <Badge>{String(i.status)}</Badge>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Progress value={(Number(i.paid) / Number(i.amount)) * 100} tone="amber" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'emerald' | 'rose' }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink-200/60 pb-2 last:border-0 dark:border-white/10">
      <dt className="text-xs text-ink-500 dark:text-ink-400">{label}</dt>
      <dd
        className={`tnum text-sm font-semibold ${
          tone === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' : tone === 'rose' ? 'text-rose-600 dark:text-rose-400' : 'text-ink-900 dark:text-white'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
