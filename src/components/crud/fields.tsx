'use client';

import { Star } from 'lucide-react';
import type { Field, Resource } from '@/lib/schema';
import { labelOf } from '@/lib/db';
import { Badge } from '@/components/ui';
import { formatDate, money, num } from '@/lib/utils';

/** Human-readable value for a field, used by the table, detail view and CSV export. */
export function displayValue(field: Field, row: Record<string, any>): string {
  const v = row[field.name];
  if (v === null || v === undefined || v === '') return '—';
  switch (field.type) {
    case 'ref':
      return labelOf(field.ref!.collection, String(v), field.ref!.labelKey ?? 'name');
    case 'currency':
      return money(Number(v));
    case 'number':
      return num(Number(v));
    case 'percent':
      return `${v}%`;
    case 'date':
      return formatDate(String(v));
    case 'tags':
      return Array.isArray(v) ? v.join(', ') : String(v);
    default:
      return String(v);
  }
}

/** Rich cell renderer. */
export function FieldCell({ field, row, resource }: { field: Field; row: Record<string, any>; resource: Resource }) {
  const v = row[field.name];
  const empty = v === null || v === undefined || v === '';

  if (empty) return <span className="text-ink-300 dark:text-ink-600">—</span>;

  if (field.type === 'select') {
    if (field.name === resource.statusField || ['status', 'stage', 'priority', 'condition', 'mfa'].includes(field.name)) {
      return <Badge>{String(v)}</Badge>;
    }
    return <span className="text-ink-700 dark:text-ink-200">{String(v)}</span>;
  }

  if (field.type === 'tags') {
    const tags: string[] = Array.isArray(v) ? v : String(v).split(',').map((s) => s.trim());
    return (
      <span className="flex flex-wrap gap-1">
        {tags.slice(0, 3).map((t) => (
          <Badge key={t} tone="neutral">
            {t}
          </Badge>
        ))}
        {tags.length > 3 && <Badge tone="neutral">+{tags.length - 3}</Badge>}
      </span>
    );
  }

  if (field.type === 'rating') {
    return (
      <span className="flex items-center gap-1 text-amber-500">
        <Star className="h-3.5 w-3.5 fill-current" />
        <span className="tnum text-ink-800 dark:text-ink-100">{Number(v).toFixed(1)}</span>
      </span>
    );
  }

  if (field.type === 'currency' || field.type === 'number' || field.type === 'percent') {
    return <span className="tnum tabular-nums text-ink-800 dark:text-ink-100">{displayValue(field, row)}</span>;
  }

  if (field.primary) {
    return <span className="font-medium text-ink-900 dark:text-white">{displayValue(field, row)}</span>;
  }

  return <span className="text-ink-700 dark:text-ink-200">{displayValue(field, row)}</span>;
}

export function isNumericField(field: Field) {
  return ['number', 'currency', 'percent', 'rating'].includes(field.type);
}
