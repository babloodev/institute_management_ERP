'use client';

import { useMemo, useState } from 'react';
import type { Field, Resource } from '@/lib/schema';
import { useDatabase } from '@/lib/db';
import { SelectInput, TextArea, TextInput } from '@/components/ui';

export function useRecordForm(resource: Resource, initial?: Record<string, any>) {
  const [values, setValues] = useState<Record<string, any>>(() => {
    const base: Record<string, any> = {};
    resource.fields.forEach((f) => {
      base[f.name] = initial?.[f.name] ?? (f.type === 'number' || f.type === 'currency' || f.type === 'percent' ? '' : '');
    });
    return { ...base, ...(initial ?? {}) };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (name: string, value: any) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: '' } : e));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    resource.fields.forEach((f) => {
      if (f.required && (values[f.name] === '' || values[f.name] === undefined || values[f.name] === null)) {
        next[f.name] = `${f.label} is required`;
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const payload = () => {
    const out: Record<string, any> = {};
    resource.fields.forEach((f) => {
      const raw = values[f.name];
      if (['number', 'currency', 'percent', 'rating'].includes(f.type)) {
        out[f.name] = raw === '' || raw === null ? null : Number(raw);
      } else if (f.type === 'tags') {
        out[f.name] = typeof raw === 'string' ? raw.split(',').map((s) => s.trim()).filter(Boolean) : raw ?? [];
      } else {
        out[f.name] = raw ?? '';
      }
    });
    return out;
  };

  return { values, errors, set, validate, payload };
}

export function FormFields({
  resource,
  values,
  errors,
  set,
}: {
  resource: Resource;
  values: Record<string, any>;
  errors: Record<string, string>;
  set: (name: string, value: any) => void;
}) {
  const db = useDatabase();

  const refOptions = useMemo(() => {
    const map: Record<string, Array<{ value: string; label: string }>> = {};
    resource.fields.forEach((f) => {
      if (f.type === 'ref' && f.ref) {
        const key = f.ref.labelKey ?? 'name';
        map[f.name] = (db[f.ref.collection] ?? [])
          .map((r) => ({ value: r.id as string, label: String(r[key] ?? r.id) }))
          .sort((a, b) => a.label.localeCompare(b.label))
          .slice(0, 500);
      }
    });
    return map;
  }, [db, resource]);

  const visible = resource.fields.filter((f) => f.form !== false);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {visible.map((f) => (
        <div key={f.name} className={f.type === 'textarea' ? 'sm:col-span-2' : undefined}>
          <FieldInput field={f} value={values[f.name]} error={errors[f.name]} options={refOptions[f.name]} onChange={(v) => set(f.name, v)} />
        </div>
      ))}
    </div>
  );
}

function FieldInput({
  field,
  value,
  error,
  options,
  onChange,
}: {
  field: Field;
  value: any;
  error?: string;
  options?: Array<{ value: string; label: string }>;
  onChange: (v: any) => void;
}) {
  const label = field.required ? `${field.label} *` : field.label;

  if (field.type === 'textarea') {
    return <TextArea label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  if (field.type === 'select') {
    return (
      <SelectInput
        label={label}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
      />
    );
  }
  if (field.type === 'ref') {
    return (
      <SelectInput
        label={label}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        options={options ?? []}
        placeholder={`Select ${field.label.toLowerCase()}…`}
      />
    );
  }
  if (field.type === 'tags') {
    return (
      <TextInput
        label={label}
        value={Array.isArray(value) ? value.join(', ') : (value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        hint="Comma separated"
      />
    );
  }

  const inputType =
    field.type === 'date' ? 'date'
    : field.type === 'time' ? 'time'
    : field.type === 'email' ? 'email'
    : field.type === 'phone' ? 'tel'
    : ['number', 'currency', 'percent', 'rating'].includes(field.type) ? 'number'
    : 'text';

  return (
    <TextInput
      label={label}
      type={inputType}
      step={field.type === 'rating' ? '0.1' : undefined}
      value={value ?? ''}
      error={error}
      hint={field.help}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.type === 'currency' ? '0' : undefined}
    />
  );
}
