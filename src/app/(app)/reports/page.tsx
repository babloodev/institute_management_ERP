'use client';

import { useMemo, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, Play, Search } from 'lucide-react';
import { labelOf, useDatabase, type Database } from '@/lib/db';
import { Badge, Button, Card, CardHeader, EmptyState, Modal, PageHeader, SearchInput, Stat, Tabs } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { cn, downloadFile, groupBy, money, num, sum, toCSV } from '@/lib/utils';

type Report = {
  id: string;
  name: string;
  category: string;
  description: string;
  run: (db: Database) => Record<string, any>[];
};

const REPORTS: Report[] = [
  {
    id: 'strength-by-program',
    name: 'Student strength by program',
    category: 'Academics',
    description: 'Active, alumni and dropped counts for every program.',
    run: (db) =>
      (db.programs ?? []).map((p) => {
        const rows = (db.students ?? []).filter((s) => s.programId === p.id);
        return {
          Program: p.name,
          Code: p.code,
          Level: p.level,
          Seats: p.seats,
          Active: rows.filter((r) => r.status === 'Active').length,
          Alumni: rows.filter((r) => r.status === 'Alumni').length,
          Dropped: rows.filter((r) => r.status === 'Dropped').length,
          'Fill rate %': p.seats ? Math.round((rows.length / Number(p.seats)) * 100) : 0,
        };
      }),
  },
  {
    id: 'attendance-by-batch',
    name: 'Attendance summary by batch',
    category: 'Academics',
    description: 'Present, absent and leave split with the overall percentage.',
    run: (db) =>
      Object.entries(groupBy(db.attendance ?? [], (a) => String(a.batchId))).map(([bid, rows]) => {
        const present = rows.filter((r) => r.status === 'Present').length;
        return {
          Batch: labelOf('batches', bid),
          Sessions: rows.length,
          Present: present,
          Absent: rows.filter((r) => r.status === 'Absent').length,
          Late: rows.filter((r) => r.status === 'Late').length,
          Leave: rows.filter((r) => r.status === 'Leave').length,
          'Attendance %': rows.length ? Math.round((present / rows.length) * 100) : 0,
        };
      }),
  },
  {
    id: 'collection-by-month',
    name: 'Fee collection by month',
    category: 'Finance',
    description: 'Receipts, invoice value and collection efficiency per month.',
    run: (db) => {
      const key = (s: string) => (s || '').slice(0, 7);
      const months = [...new Set((db.invoices ?? []).map((i) => key(String(i.issueDate))))].filter(Boolean).sort();
      return months.map((mo) => {
        const inv = (db.invoices ?? []).filter((i) => key(String(i.issueDate)) === mo);
        const pay = (db.payments ?? []).filter((p) => key(String(p.date)) === mo);
        const billed = sum(inv, (i) => i.amount);
        const received = sum(pay, (p) => p.amount);
        return {
          Month: new Date(`${mo}-01`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
          Invoices: inv.length,
          Billed: billed,
          Receipts: pay.length,
          Collected: received,
          'Efficiency %': billed ? Math.round((received / billed) * 100) : 0,
        };
      });
    },
  },
  {
    id: 'outstanding-dues',
    name: 'Outstanding dues by student',
    category: 'Finance',
    description: 'Every student carrying a balance, largest first.',
    run: (db) =>
      (db.invoices ?? [])
        .filter((i) => Number(i.balance) > 0)
        .sort((a, b) => Number(b.balance) - Number(a.balance))
        .map((i) => ({
          Student: labelOf('students', String(i.studentId)),
          Invoice: i.invoiceNo,
          Batch: labelOf('batches', String(i.batchId)),
          Term: i.term,
          Amount: i.amount,
          Paid: i.paid,
          Balance: i.balance,
          Status: i.status,
          'Due date': i.dueDate,
        })),
  },
  {
    id: 'expense-by-category',
    name: 'Expenditure by category',
    category: 'Finance',
    description: 'Approved and pending spend grouped by head.',
    run: (db) =>
      Object.entries(groupBy(db.expenses ?? [], (e) => String(e.category)))
        .map(([cat, rows]) => ({
          Category: cat,
          Vouchers: rows.length,
          Approved: sum(rows.filter((r) => r.status === 'Approved'), (r) => r.amount),
          Pending: sum(rows.filter((r) => r.status === 'Pending'), (r) => r.amount),
          Total: sum(rows, (r) => r.amount),
        }))
        .sort((a, b) => b.Total - a.Total),
  },
  {
    id: 'payroll-register',
    name: 'Payroll register',
    category: 'Finance',
    description: 'Month-wise salary disbursement per employee.',
    run: (db) =>
      (db.payroll ?? []).map((p) => ({
        Month: p.month,
        Employee: labelOf('staff', String(p.staffId)),
        Basic: p.basic,
        Allowances: p.allowances,
        Deductions: p.deductions,
        'Net pay': p.net,
        Status: p.status,
      })),
  },
  {
    id: 'exam-results',
    name: 'Examination results summary',
    category: 'Academics',
    description: 'Pass percentage and averages per examination.',
    run: (db) =>
      (db.exams ?? []).map((e) => {
        const rows = (db.grades ?? []).filter((g) => g.examId === e.id);
        const passed = rows.filter((r) => Number(r.marks) >= 40).length;
        return {
          Examination: e.name,
          Type: e.type,
          Entries: rows.length,
          Passed: passed,
          Failed: rows.length - passed,
          'Pass %': rows.length ? Math.round((passed / rows.length) * 100) : 0,
          'Average marks': rows.length ? Math.round(rows.reduce((a, r) => a + Number(r.marks || 0), 0) / rows.length) : 0,
          Status: e.status,
        };
      }),
  },
  {
    id: 'admission-source',
    name: 'Admission funnel by source',
    category: 'Admissions',
    description: 'Lead volume and conversion for each acquisition channel.',
    run: (db) =>
      Object.entries(groupBy(db.admissions ?? [], (a) => String(a.source)))
        .map(([src, rows]) => {
          const admitted = rows.filter((r) => r.stage === 'Admitted').length;
          return {
            Source: src,
            Leads: rows.length,
            Counselling: rows.filter((r) => r.stage === 'Counselling').length,
            Admitted: admitted,
            Lost: rows.filter((r) => r.stage === 'Lost').length,
            'Conversion %': rows.length ? Math.round((admitted / rows.length) * 100) : 0,
            'Pipeline value': sum(rows, (r) => r.expectedFee),
          };
        })
        .sort((a, b) => b.Leads - a.Leads),
  },
  {
    id: 'library-circulation',
    name: 'Library circulation',
    category: 'Operations',
    description: 'Issued, returned, overdue items and fines collected.',
    run: (db) =>
      Object.entries(groupBy(db.bookIssues ?? [], (b) => String(b.status))).map(([status, rows]) => ({
        Status: status,
        Transactions: rows.length,
        'Student loans': rows.filter((r) => r.memberType === 'Student').length,
        'Staff loans': rows.filter((r) => r.memberType === 'Staff').length,
        'Fines (INR)': sum(rows, (r) => r.fine),
      })),
  },
  {
    id: 'staff-directory',
    name: 'Staff directory',
    category: 'People',
    description: 'Complete employee list with department and salary.',
    run: (db) =>
      (db.staff ?? []).map((s) => ({
        'Employee ID': s.employeeId,
        Name: s.name,
        Role: s.role,
        Designation: s.designation,
        Department: labelOf('departments', String(s.departmentId)),
        Type: s.employmentType,
        'Joined on': s.joinDate,
        Salary: s.salary,
        Status: s.status,
      })),
  },
  {
    id: 'hostel-occupancy',
    name: 'Hostel occupancy',
    category: 'Operations',
    description: 'Block-wise bed utilisation and rent billed.',
    run: (db) =>
      Object.entries(groupBy(db.hostelRooms ?? [], (r) => String(r.block))).map(([block, rows]) => {
        const beds = sum(rows, (r) => r.capacity);
        const occupied = sum(rows, (r) => r.occupied);
        return {
          Block: block,
          Rooms: rows.length,
          Beds: beds,
          Occupied: occupied,
          Vacant: beds - occupied,
          'Occupancy %': beds ? Math.round((occupied / beds) * 100) : 0,
          'Monthly rent': sum(rows, (r) => Number(r.rentPerMonth) * Number(r.occupied)),
        };
      }),
  },
  {
    id: 'transport-utilisation',
    name: 'Transport utilisation',
    category: 'Operations',
    description: 'Riders, distance and fare revenue by route.',
    run: (db) =>
      (db.routes ?? []).map((r) => ({
        Route: r.name,
        Code: r.code,
        Stops: r.stops,
        'Distance (km)': r.distanceKm,
        Students: r.students,
        'Fare / month': r.farePerMonth,
        'Monthly revenue': Number(r.students) * Number(r.farePerMonth),
        Status: r.status,
      })),
  },
];

const CATEGORIES = ['All', 'Academics', 'Finance', 'Admissions', 'People', 'Operations'];

export default function ReportsPage() {
  const db = useDatabase();
  const toast = useToast();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Report | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REPORTS.filter(
      (r) =>
        (category === 'All' || r.category === category) &&
        (!q || r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)),
    );
  }, [category, query]);

  const rows = useMemo(() => (active ? active.run(db) : []), [active, db]);
  const columns = rows.length ? Object.keys(rows[0]) : [];

  const exportActive = () => {
    if (!active) return;
    downloadFile(`${active.id}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows), 'text/csv');
    toast.success('Report exported', `${rows.length} rows downloaded.`);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Report Centre"
        description="Pre-built operational and statutory reports, generated live from your data."
        icon={BarChart3}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Reports available" value={num(REPORTS.length)} icon={FileSpreadsheet} tone="brand" />
        <Stat label="Students covered" value={num((db.students ?? []).length)} icon={BarChart3} tone="emerald" />
        <Stat label="Invoices covered" value={num((db.invoices ?? []).length)} icon={BarChart3} tone="violet" />
        <Stat label="Total billed" value={money(sum(db.invoices ?? [], (i) => i.amount))} icon={BarChart3} tone="amber" />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search reports…" className="max-w-xs flex-1" />
        <Tabs tabs={CATEGORIES.map((c) => ({ key: c, label: c }))} active={category} onChange={setCategory} />
      </div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="No report matches that search" />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((r) => {
            const count = r.run(db).length;
            return (
              <Card key={r.id} className="flex flex-col">
                <CardHeader title={r.name} subtitle={r.description} icon={FileSpreadsheet} />
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{r.category}</Badge>
                    <span className="tnum text-xs text-ink-400">{count} rows</span>
                  </div>
                  <Button size="sm" variant="subtle" icon={Play} onClick={() => setActive(r)}>
                    Run
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {active && (
        <Modal
          open
          onClose={() => setActive(null)}
          title={active.name}
          description={`${active.category} · ${rows.length} rows`}
          size="xl"
          footer={
            <>
              <Button onClick={() => setActive(null)}>Close</Button>
              <Button variant="primary" icon={Download} onClick={exportActive}>
                Download CSV
              </Button>
            </>
          }
        >
          {rows.length === 0 ? (
            <EmptyState icon={FileSpreadsheet} title="No data for this report" />
          ) : (
            <div className="scrollbar-slim overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-200 dark:border-white/10">
                    {columns.map((c) => (
                      <th
                        key={c}
                        className={cn(
                          'whitespace-nowrap px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400',
                          typeof rows[0][c] === 'number' ? 'text-right' : 'text-left',
                        )}
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 120).map((row, i) => (
                    <tr key={i} className="border-b border-ink-200/60 last:border-0 dark:border-white/5">
                      {columns.map((c) => (
                        <td
                          key={c}
                          className={cn(
                            'whitespace-nowrap px-3 py-2',
                            typeof row[c] === 'number' ? 'tnum text-right' : 'text-left',
                          )}
                        >
                          {typeof row[c] === 'number' && /amount|balance|paid|salary|net|billed|collected|revenue|rent|fine|pending|approved|total|value|basic|allowances|deductions|fare/i.test(c)
                            ? money(row[c])
                            : String(row[c] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 120 && (
                <p className="mt-3 text-center text-xs text-ink-400">
                  Showing the first 120 rows — download the CSV for all {rows.length}.
                </p>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
