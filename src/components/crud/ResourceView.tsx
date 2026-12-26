'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, Pencil, Plus, Settings2, Trash2, X } from 'lucide-react';
import type { Resource } from '@/lib/schema';
import { getResource } from '@/lib/schema';
import { insert, remove, removeMany, update, useCollection } from '@/lib/db';
import { Badge, Button, Card, EmptyState, Modal, PageHeader, SearchInput, SelectInput, Skeleton, Stat, useClickAway } from '@/components/ui';
import { useToast } from '@/components/ui/Toast';
import { DataTable } from './DataTable';
import { displayValue, FieldCell } from './fields';
import { FormFields, useRecordForm } from './RecordForm';
import { cn, downloadFile, money, num, toCSV } from '@/lib/utils';

export function ResourceView(props: { resourceKey: string; children?: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <ResourceViewInner {...props} />
    </Suspense>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}

function ResourceViewInner({ resourceKey, children }: { resourceKey: string; children?: React.ReactNode }) {
  const resource = getResource(resourceKey);
  const rows = useCollection(resourceKey);
  const toast = useToast();
  const params = useSearchParams();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [showColumns, setShowColumns] = useState(false);
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [creating, setCreating] = useState(false);
  const [viewing, setViewing] = useState<Record<string, any> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string[] | null>(null);
  const columnsRef = useClickAway<HTMLDivElement>(() => setShowColumns(false));

  /* deep link: ?id=... opens the record */
  useEffect(() => {
    const id = params.get('id');
    if (id) {
      const row = rows.find((r) => r.id === id);
      if (row) setViewing(row);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, rows.length]);

  const filterableFields = useMemo(
    () => resource.fields.filter((f) => f.type === 'select' && (f.options?.length ?? 0) <= 10).slice(0, 3),
    [resource],
  );

  const searchableFields = useMemo(
    () => resource.fields.filter((f) => ['text', 'email', 'phone'].includes(f.type)),
    [resource],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      for (const [name, value] of Object.entries(filters)) {
        if (value && String(row[name] ?? '') !== value) return false;
      }
      if (!q) return true;
      return searchableFields.some((f) => String(row[f.name] ?? '').toLowerCase().includes(q))
        || resource.fields.some((f) => f.type === 'ref' && displayValue(f, row).toLowerCase().includes(q));
    });
  }, [rows, query, filters, searchableFields, resource]);

  const tableColumns = useMemo(
    () => resource.fields.filter((f) => f.table !== false && !hidden.has(f.name)),
    [resource, hidden],
  );

  const metrics = useMemo(() => computeMetrics(resource, filtered), [resource, filtered]);

  const resetSelection = () => setSelected(new Set());

  const handleCreate = (payload: Record<string, any>) => {
    insert(resourceKey, payload);
    setCreating(false);
    toast.success(`${resource.singular} created`, 'Saved to your browser storage.');
  };

  const handleUpdate = (id: string, payload: Record<string, any>) => {
    update(resourceKey, id, payload);
    setEditing(null);
    setViewing(null);
    toast.success(`${resource.singular} updated`);
  };

  const handleDelete = (ids: string[]) => {
    if (ids.length === 1) remove(resourceKey, ids[0]);
    else removeMany(resourceKey, ids);
    setConfirmDelete(null);
    setViewing(null);
    resetSelection();
    toast.success(`${ids.length} ${ids.length === 1 ? 'record' : 'records'} deleted`);
  };

  const exportCsv = () => {
    const cols = resource.fields.filter((f) => f.table !== false);
    const data = filtered.map((row) => Object.fromEntries(cols.map((c) => [c.label, displayValue(c, row)])));
    downloadFile(`${resourceKey}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(data), 'text/csv');
    toast.success('CSV exported', `${filtered.length} rows downloaded.`);
  };

  const Icon = resource.icon;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={resource.title}
        description={resource.description}
        icon={Icon}
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={exportCsv}>
              <span className="hidden sm:inline">Export</span>
            </Button>
            {!resource.readOnly && (
              <Button variant="primary" icon={Plus} onClick={() => setCreating(true)}>
                New <span className="hidden sm:inline">{resource.singular.toLowerCase()}</span>
              </Button>
            )}
          </>
        }
      />

      {metrics.length > 0 && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => (
            <Stat key={m.label} label={m.label} value={m.value} icon={Icon} tone={m.tone} />
          ))}
        </div>
      )}

      {children}

      <Card padded={false}>
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-200/80 p-3 dark:border-white/10">
          <SearchInput value={query} onChange={setQuery} placeholder={`Search ${resource.title.toLowerCase()}…`} className="min-w-[12rem] flex-1" />
          {filterableFields.map((f) => (
            <select
              key={f.name}
              value={filters[f.name] ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, [f.name]: e.target.value }))}
              className="field h-9 w-auto min-w-[8rem] py-0 text-xs"
              aria-label={`Filter by ${f.label}`}
            >
              <option value="">All {f.label.toLowerCase()}</option>
              {f.options?.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ))}

          <div className="relative" ref={columnsRef}>
            <Button variant="secondary" size="sm" icon={Settings2} onClick={() => setShowColumns((s) => !s)}>
              <span className="hidden lg:inline">Columns</span>
            </Button>
            {showColumns && (
              <div className="absolute right-0 top-10 z-20 w-56 animate-slide-up rounded-xl border border-ink-200 bg-white p-2 shadow-lift dark:border-white/10 dark:bg-ink-900">
                <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">Visible columns</p>
                <ul className="scrollbar-slim max-h-64 overflow-y-auto">
                  {resource.fields
                    .filter((f) => f.table !== false)
                    .map((f) => (
                      <li key={f.name}>
                        <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-ink-50 dark:hover:bg-white/5">
                          <input
                            type="checkbox"
                            checked={!hidden.has(f.name)}
                            onChange={() =>
                              setHidden((prev) => {
                                const next = new Set(prev);
                                next.has(f.name) ? next.delete(f.name) : next.add(f.name);
                                return next;
                              })
                            }
                            className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                          />
                          {f.label}
                        </label>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* bulk bar */}
        {selected.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-200 bg-brand-50 px-3 py-2 dark:border-brand-500/20 dark:bg-brand-500/10">
            <p className="text-xs font-medium text-brand-800 dark:text-brand-200">{selected.size} selected</p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" icon={X} onClick={resetSelection}>
                Clear
              </Button>
              {!resource.readOnly && (
                <Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmDelete([...selected])}>
                  Delete
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="p-3">
          <DataTable
            resource={resource}
            rows={filtered}
            columns={tableColumns}
            selected={selected}
            onToggleRow={(id) =>
              setSelected((prev) => {
                const next = new Set(prev);
                next.has(id) ? next.delete(id) : next.add(id);
                return next;
              })
            }
            onToggleAll={(ids) =>
              setSelected((prev) => {
                const all = ids.every((i) => prev.has(i));
                const next = new Set(prev);
                ids.forEach((i) => (all ? next.delete(i) : next.add(i)));
                return next;
              })
            }
            onOpen={(row) => setViewing(row)}
            rowActions={
              resource.readOnly
                ? undefined
                : (row) => (
                    <>
                      <button
                        onClick={() => setEditing(row)}
                        aria-label="Edit"
                        className="rounded p-1.5 text-ink-500 transition hover:bg-ink-100 hover:text-brand-600 dark:hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete([row.id])}
                        aria-label="Delete"
                        className="rounded p-1.5 text-ink-500 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )
            }
          />
        </div>
      </Card>

      {creating && <RecordModal resource={resource} onClose={() => setCreating(false)} onSave={handleCreate} />}
      {editing && (
        <RecordModal resource={resource} initial={editing} onClose={() => setEditing(null)} onSave={(p) => handleUpdate(editing.id, p)} />
      )}
      {viewing && (
        <DetailModal
          resource={resource}
          row={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => {
            setEditing(viewing);
            setViewing(null);
          }}
          onDelete={() => setConfirmDelete([viewing.id])}
        />
      )}
      {confirmDelete && (
        <Modal
          open
          onClose={() => setConfirmDelete(null)}
          title={`Delete ${confirmDelete.length} ${confirmDelete.length === 1 ? resource.singular.toLowerCase() : resource.title.toLowerCase()}?`}
          description="This removes the record from your browser storage. You can restore the full demo dataset from Data Manager."
          size="sm"
          footer={
            <>
              <Button onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button variant="danger" icon={Trash2} onClick={() => handleDelete(confirmDelete)}>
                Delete
              </Button>
            </>
          }
        >
          <p className="text-sm text-ink-600 dark:text-ink-300">This action cannot be undone from this screen.</p>
        </Modal>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- modals */

function RecordModal({
  resource,
  initial,
  onClose,
  onSave,
}: {
  resource: Resource;
  initial?: Record<string, any>;
  onClose: () => void;
  onSave: (payload: Record<string, any>) => void;
}) {
  const form = useRecordForm(resource, initial);
  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? `Edit ${resource.singular.toLowerCase()}` : `New ${resource.singular.toLowerCase()}`}
      description={resource.description}
      size="lg"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              if (form.validate()) onSave(form.payload());
            }}
          >
            {initial ? 'Save changes' : `Create ${resource.singular.toLowerCase()}`}
          </Button>
        </>
      }
    >
      <FormFields resource={resource} values={form.values} errors={form.errors} set={form.set} />
    </Modal>
  );
}

function DetailModal({
  resource,
  row,
  onClose,
  onEdit,
  onDelete,
}: {
  resource: Resource;
  row: Record<string, any>;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Modal
      open
      onClose={onClose}
      title={String(row[resource.titleField] ?? resource.singular)}
      description={resource.subtitleField ? String(row[resource.subtitleField] ?? '') : undefined}
      size="lg"
      footer={
        resource.readOnly ? (
          <Button onClick={onClose}>Close</Button>
        ) : (
          <>
            <Button variant="ghost" icon={Trash2} onClick={onDelete} className="mr-auto text-rose-600">
              Delete
            </Button>
            <Button onClick={onClose}>Close</Button>
            <Button variant="primary" icon={Pencil} onClick={onEdit}>
              Edit
            </Button>
          </>
        )
      }
    >
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {resource.fields.map((f) => (
          <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : undefined}>
            <dt className="label mb-1">{f.label}</dt>
            <dd className="text-sm">
              <FieldCell field={f} row={row} resource={resource} />
            </dd>
          </div>
        ))}
        <div className="sm:col-span-2">
          <dt className="label mb-1">Record ID</dt>
          <dd className="font-mono text-xs text-ink-400">{row.id}</dd>
        </div>
      </dl>
    </Modal>
  );
}

/* -------------------------------------------------------------- metrics */

type ComputedMetric = { label: string; value: string; tone: 'brand' | 'emerald' | 'amber' | 'rose' | 'violet' };
const TONES: ComputedMetric['tone'][] = ['brand', 'emerald', 'amber', 'violet'];

function computeMetrics(resource: Resource, rows: Record<string, any>[]): ComputedMetric[] {
  if (!resource.metrics) return [];
  return resource.metrics.map((m, i) => {
    let raw = 0;
    if (m.kind === 'count') raw = rows.length;
    if (m.kind === 'countWhere') raw = rows.filter((r) => String(r[m.where!.field] ?? '') === m.where!.equals).length;
    if (m.kind === 'sum') raw = rows.reduce((a, r) => a + (Number(r[m.field!]) || 0), 0);
    if (m.kind === 'avg') {
      const vals = rows.map((r) => Number(r[m.field!]) || 0);
      raw = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    }
    const value =
      m.format === 'currency' ? money(raw)
      : m.format === 'percent' ? `${raw.toFixed(1)}%`
      : m.kind === 'avg' ? raw.toFixed(1)
      : num(raw);
    return { label: m.label, value, tone: TONES[i % TONES.length] };
  });
}
