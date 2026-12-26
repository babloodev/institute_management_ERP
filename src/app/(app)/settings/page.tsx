'use client';

import { useState } from 'react';
import { Settings as SettingsIcon, Building2, GraduationCap, Wallet, Palette, Globe, Info, Save } from 'lucide-react';
import { update, useCollection } from '@/lib/db';
import { usePrefs } from '@/lib/prefs';
import { Badge, Button, Card, CardHeader, PageHeader, SelectInput, Tabs, TextInput } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { BRAND, COPYRIGHT } from '@/lib/brand';
import { LogoWordmark } from '@/components/Logo';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'institute', label: 'Institute', icon: Building2 },
  { key: 'academic', label: 'Academic', icon: GraduationCap },
  { key: 'finance', label: 'Finance', icon: Wallet },
  { key: 'appearance', label: 'Appearance', icon: Palette },
  { key: 'localisation', label: 'Localisation', icon: Globe },
  { key: 'about', label: 'About', icon: Info },
];

export default function SettingsPage() {
  const rows = useCollection('settings');
  const settings = rows[0];
  const { prefs, setPrefs } = usePrefs();
  const toast = useToast();
  const [tab, setTab] = useState('institute');
  const [draft, setDraft] = useState<Record<string, any>>({});

  const value = (key: string) => draft[key] ?? settings?.[key] ?? '';
  const set = (key: string, v: any) => setDraft((d) => ({ ...d, [key]: v }));

  const save = () => {
    if (!settings) return;
    update('settings', settings.id, draft);
    setDraft({});
    toast.success('Settings saved');
  };

  const dirty = Object.keys(draft).length > 0;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Settings"
        description="Institute profile, academic rules, finance defaults and appearance."
        icon={SettingsIcon}
        actions={
          <Button variant="primary" icon={Save} onClick={save} disabled={!dirty}>
            {dirty ? 'Save changes' : 'Saved'}
          </Button>
        }
      />

      <Tabs className="mb-4" tabs={TABS.map((t) => ({ key: t.key, label: t.label }))} active={tab} onChange={setTab} />

      {tab === 'institute' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Identity" subtitle="Appears on invoices, certificates and reports" icon={Building2} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Institute name" value={value('instituteName')} onChange={(e) => set('instituteName', e.target.value)} />
              <TextInput label="Institute code" value={value('instituteCode')} onChange={(e) => set('instituteCode', e.target.value)} />
              <div className="sm:col-span-2">
                <TextInput label="Affiliation" value={value('affiliation')} onChange={(e) => set('affiliation', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <TextInput label="Address" value={value('addressLine')} onChange={(e) => set('addressLine', e.target.value)} />
              </div>
              <TextInput label="Phone" value={value('phone')} onChange={(e) => set('phone', e.target.value)} />
              <TextInput label="Email" type="email" value={value('email')} onChange={(e) => set('email', e.target.value)} />
              <TextInput label="Website" value={value('website')} onChange={(e) => set('website', e.target.value)} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Working pattern" subtitle="Drives the timetable and attendance register" icon={GraduationCap} />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput label="Week starts on" value={value('weekStart')} onChange={(e) => set('weekStart', e.target.value)} options={['Monday', 'Sunday'].map((v) => ({ value: v, label: v }))} />
              <TextInput label="Working days" value={value('workingDays')} onChange={(e) => set('workingDays', e.target.value)} />
            </div>
          </Card>
        </div>
      )}

      {tab === 'academic' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Academic year" subtitle="Current session configuration" icon={GraduationCap} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Academic year" value={value('academicYear')} onChange={(e) => set('academicYear', e.target.value)} />
              <TextInput label="Terms per year" type="number" value={value('termsPerYear')} onChange={(e) => set('termsPerYear', Number(e.target.value))} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Assessment rules" subtitle="Thresholds applied across the gradebook" icon={GraduationCap} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Attendance threshold %" type="number" value={value('attendanceThreshold')} onChange={(e) => set('attendanceThreshold', Number(e.target.value))} hint="Below this, students are flagged" />
              <TextInput label="Pass mark" type="number" value={value('passMark')} onChange={(e) => set('passMark', Number(e.target.value))} />
              <div className="sm:col-span-2">
                <SelectInput
                  label="Grading scheme"
                  value={value('gradingScheme')}
                  onChange={(e) => set('gradingScheme', e.target.value)}
                  options={['Absolute (A+ to F)', 'Relative (bell curve)', 'GPA 10-point', 'Percentage only'].map((v) => ({ value: v, label: v }))}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'finance' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Billing defaults" subtitle="Applied to newly generated documents" icon={Wallet} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Invoice prefix" value={value('invoicePrefix')} onChange={(e) => set('invoicePrefix', e.target.value)} />
              <TextInput label="Receipt prefix" value={value('receiptPrefix')} onChange={(e) => set('receiptPrefix', e.target.value)} />
              <TextInput label="Late fee per day" type="number" value={value('lateFeePerDay')} onChange={(e) => set('lateFeePerDay', Number(e.target.value))} />
              <SelectInput label="Currency" value={value('currency')} onChange={(e) => set('currency', e.target.value)} options={['INR', 'USD', 'AED', 'GBP'].map((v) => ({ value: v, label: v }))} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Payment channels" subtitle="Enabled collection methods" icon={Wallet} />
            <div className="flex flex-wrap gap-2">
              {['UPI', 'Net Banking', 'Card', 'Cash', 'Cheque', 'DD'].map((c) => (
                <Badge key={c} tone="positive">
                  {c}
                </Badge>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-500 dark:text-ink-400">
              Gateway credentials are managed under <strong>Integrations</strong>.
            </p>
          </Card>
        </div>
      )}

      {tab === 'appearance' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Colour scheme" subtitle="Applies to this browser only" icon={Palette} />
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setPrefs({ theme: t })}
                  className={cn(
                    'rounded-xl border p-3 text-center text-sm capitalize transition',
                    prefs.theme === t
                      ? 'border-brand-500 bg-brand-50 font-medium text-brand-700 ring-2 ring-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300'
                      : 'border-ink-200 hover:bg-ink-50 dark:border-white/10 dark:hover:bg-white/5',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <p className="label mb-2">Navigation</p>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-ink-200 p-3 dark:border-white/10">
                <span className="text-sm">Collapse the sidebar by default</span>
                <input
                  type="checkbox"
                  checked={prefs.sidebarCollapsed}
                  onChange={(e) => setPrefs({ sidebarCollapsed: e.target.checked })}
                  className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                />
              </label>
            </div>
          </Card>
          <Card>
            <CardHeader title="Brand palette" subtitle="Sampled from the official DHiS wordmark" icon={Palette} />
            <div className="grid grid-cols-2 gap-3">
              <div className="overflow-hidden rounded-xl border border-ink-200 dark:border-white/10">
                <div className="h-16" style={{ background: BRAND.colors.navy }} />
                <div className="p-3">
                  <p className="text-xs font-semibold">DHiS Navy</p>
                  <p className="font-mono text-[11px] text-ink-400">{BRAND.colors.navy}</p>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-ink-200 dark:border-white/10">
                <div className="h-16" style={{ background: BRAND.colors.azure }} />
                <div className="p-3">
                  <p className="text-xs font-semibold">DHiS Azure</p>
                  <p className="font-mono text-[11px] text-ink-400">{BRAND.colors.azure}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'localisation' && (
        <Card className="max-w-2xl">
          <CardHeader title="Regional formats" subtitle="Dates, numbers and time zone" icon={Globe} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Time zone"
              value={value('timezone')}
              onChange={(e) => set('timezone', e.target.value)}
              options={['Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York'].map((v) => ({ value: v, label: v }))}
            />
            <SelectInput
              label="Date format"
              value={value('dateFormat')}
              onChange={(e) => set('dateFormat', e.target.value)}
              options={['DD MMM YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].map((v) => ({ value: v, label: v }))}
            />
          </div>
          <p className="mt-4 text-xs text-ink-500 dark:text-ink-400">
            The console currently renders amounts with the Indian numbering system (₹ lakh / crore).
          </p>
        </Card>
      )}

      {tab === 'about' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Product" subtitle="Build information" icon={Info} />
            <dl className="divide-y divide-ink-200/70 text-sm dark:divide-white/10">
              <Row label="Product" value={BRAND.productFull} />
              <Row label="Edition" value={BRAND.edition} />
              <Row label="Version" value={`v${BRAND.version}`} />
              <Row label="Storage key" value="dhis-educloud:db:v1" mono />
              <Row label="Runtime" value="Next.js static export · React · Tailwind CSS" />
            </dl>
          </Card>
          <Card>
            <CardHeader title="Built by" subtitle="Vendor details" icon={Building2} />
            <div className="mb-4">
              <LogoWordmark size="lg" className="text-ink-900 dark:text-white" />
            </div>
            <dl className="divide-y divide-ink-200/70 text-sm dark:divide-white/10">
              <Row label="Company" value={BRAND.vendor} />
              <Row label="Legal entity" value={BRAND.vendorLegal} />
              <Row label="Website" value={BRAND.vendorSite} />
              <Row label="Office" value={BRAND.vendorLocation} />
            </dl>
            <p className="mt-4 text-xs text-ink-400">{COPYRIGHT}. All rights reserved.</p>
          </Card>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-xs text-ink-500 dark:text-ink-400">{label}</dt>
      <dd className={cn('text-right text-sm text-ink-900 dark:text-white', mono && 'font-mono text-xs')}>{value}</dd>
    </div>
  );
}
