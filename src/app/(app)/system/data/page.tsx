'use client';

import { useMemo, useRef, useState } from 'react';
import { Database, Download, Upload, RotateCcw, Trash2, HardDrive, Layers, AlertTriangle } from 'lucide-react';
import {
  clearAllData, exportJSON, importJSON, resetDemoData, storageFootprint, useDatabase,
} from '@/lib/db';
import { RESOURCE_BY_KEY } from '@/lib/schema';
import { Badge, Button, Card, CardHeader, Modal, PageHeader, Stat } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { BRAND } from '@/lib/brand';
import { downloadFile, num } from '@/lib/utils';

export default function DataManagerPage() {
  const db = useDatabase();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null);

  const collections = useMemo(
    () =>
      Object.entries(db)
        .map(([key, rows]) => ({
          key,
          label: RESOURCE_BY_KEY[key]?.title ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
          count: rows.length,
          bytes: new Blob([JSON.stringify(rows)]).size,
        }))
        .sort((a, b) => b.bytes - a.bytes),
    [db],
  );

  const totalRows = collections.reduce((a, c) => a + c.count, 0);
  const bytes = storageFootprint();
  const kb = (bytes / 1024).toFixed(0);
  const quotaPct = Math.min(100, (bytes / (5 * 1024 * 1024)) * 100);

  const handleExport = () => {
    downloadFile(`educloud-backup-${new Date().toISOString().slice(0, 10)}.json`, exportJSON(), 'application/json');
    toast.success('Backup downloaded', `${num(totalRows)} records exported.`);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importJSON(String(reader.result));
        toast.success('Backup restored', 'Your data has been replaced.');
      } catch (err) {
        toast.error('Import failed', err instanceof Error ? err.message : 'The file could not be read.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Data Manager"
        description="Everything in this console is stored in your browser. Back it up, restore it, or start over."
        icon={Database}
        actions={
          <>
            <Button variant="secondary" icon={Upload} onClick={() => fileRef.current?.click()}>
              <span className="hidden sm:inline">Import</span>
            </Button>
            <Button variant="primary" icon={Download} onClick={handleExport}>
              <span className="hidden sm:inline">Export</span> backup
            </Button>
          </>
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImport(f);
          e.target.value = '';
        }}
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Collections" value={num(collections.length)} icon={Layers} tone="brand" />
        <Stat label="Total records" value={num(totalRows)} icon={Database} tone="emerald" />
        <Stat label="Storage used" value={`${kb} KB`} hint={`${quotaPct.toFixed(1)}% of a typical 5 MB quota`} icon={HardDrive} tone="violet" />
        <Stat label="Schema version" value={`v${BRAND.version}`} hint="dhis-educloud:db:v1" icon={Database} tone="amber" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <Card padded={false}>
          <div className="border-b border-ink-200/80 p-4 dark:border-white/10">
            <h2 className="text-sm font-semibold text-ink-900 dark:text-white">Stored collections</h2>
            <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">Row counts and on-disk size per collection.</p>
          </div>
          <div className="scrollbar-slim max-h-[34rem] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white dark:bg-ink-900">
                <tr className="border-b border-ink-200 dark:border-white/10">
                  <th className="px-4 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-400">Collection</th>
                  <th className="px-4 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-400">Records</th>
                  <th className="px-4 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-ink-400">Size</th>
                </tr>
              </thead>
              <tbody>
                {collections.map((c) => (
                  <tr key={c.key} className="border-b border-ink-200/60 last:border-0 dark:border-white/5">
                    <td className="px-4 py-2">
                      <span className="block text-sm font-medium text-ink-900 dark:text-white">{c.label}</span>
                      <span className="block font-mono text-[11px] text-ink-400">{c.key}</span>
                    </td>
                    <td className="tnum px-4 py-2 text-right">{num(c.count)}</td>
                    <td className="tnum px-4 py-2 text-right text-ink-500 dark:text-ink-400">{(c.bytes / 1024).toFixed(1)} KB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Backup & restore" subtitle="Portable JSON snapshot of every collection" icon={Download} />
            <div className="space-y-2">
              <Button variant="secondary" icon={Download} className="w-full justify-center" onClick={handleExport}>
                Download JSON backup
              </Button>
              <Button variant="secondary" icon={Upload} className="w-full justify-center" onClick={() => fileRef.current?.click()}>
                Restore from file
              </Button>
            </div>
            <p className="mt-3 text-xs text-ink-500 dark:text-ink-400">
              Restoring replaces every collection. Export first if you want to keep the current state.
            </p>
          </Card>

          <Card>
            <CardHeader title="Danger zone" subtitle="These actions cannot be undone" icon={AlertTriangle} />
            <div className="space-y-2">
              <Button variant="secondary" icon={RotateCcw} className="w-full justify-center" onClick={() => setConfirm('reset')}>
                Regenerate demo data
              </Button>
              <Button variant="danger" icon={Trash2} className="w-full justify-center" onClick={() => setConfirm('clear')}>
                Empty all collections
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Where your data lives" subtitle="Privacy by design" icon={HardDrive} />
            <ul className="space-y-2 text-xs text-ink-600 dark:text-ink-300">
              <li className="flex gap-2">
                <Badge tone="brand">1</Badge> Records are written to <code className="font-mono">localStorage</code> on this device.
              </li>
              <li className="flex gap-2">
                <Badge tone="brand">2</Badge> Nothing is sent to a server — the app is a static build.
              </li>
              <li className="flex gap-2">
                <Badge tone="brand">3</Badge> Clearing site data in your browser removes everything.
              </li>
            </ul>
          </Card>
        </div>
      </div>

      {confirm && (
        <Modal
          open
          onClose={() => setConfirm(null)}
          title={confirm === 'reset' ? 'Regenerate the demo dataset?' : 'Empty every collection?'}
          description={
            confirm === 'reset'
              ? 'All current records are discarded and a fresh seeded dataset is created.'
              : 'Every collection becomes empty. You can regenerate the demo data afterwards.'
          }
          size="sm"
          footer={
            <>
              <Button onClick={() => setConfirm(null)}>Cancel</Button>
              <Button
                variant="danger"
                onClick={() => {
                  if (confirm === 'reset') {
                    resetDemoData();
                    toast.success('Demo data regenerated');
                  } else {
                    clearAllData();
                    toast.success('All collections emptied');
                  }
                  setConfirm(null);
                }}
              >
                {confirm === 'reset' ? 'Regenerate' : 'Empty everything'}
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-600 dark:text-ink-300">
            Current footprint: <strong>{kb} KB</strong> across {num(totalRows)} records.
          </p>
        </Modal>
      )}
    </div>
  );
}
