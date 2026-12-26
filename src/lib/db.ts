'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { uid } from './utils';
import { buildSeed } from './seed';

export const STORAGE_KEY = 'dhis-educloud:db:v1';
export const SESSION_KEY = 'dhis-educloud:session:v1';
export const PREFS_KEY = 'dhis-educloud:prefs:v1';

export type Row = { id: string; createdAt: string; updatedAt: string } & Record<string, any>;
export type Database = Record<string, Row[]>;

const EMPTY: Database = {};

let cache: Database | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persist(db: Database) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('[EduCloud] unable to persist to localStorage', err);
  }
}

export function getDB(): Database {
  if (typeof window === 'undefined') return EMPTY;
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed && typeof parsed === 'object') {
        cache = parsed;
        return cache;
      }
    }
  } catch (err) {
    console.warn('[EduCloud] stored data was unreadable, reseeding', err);
  }
  cache = buildSeed();
  persist(cache);
  return cache;
}

export function setDB(next: Database) {
  cache = next;
  persist(next);
  emit();
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onExternalChange);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined' && listeners.size === 0) {
      window.removeEventListener('storage', onExternalChange);
    }
  };
}

function onExternalChange(e: StorageEvent) {
  if (e.key === STORAGE_KEY) {
    cache = null;
    emit();
  }
}

/* ------------------------------------------------------------------ */
/* Audit trail                                                         */
/* ------------------------------------------------------------------ */

const SILENT = new Set(['auditLogs', 'notifications']);

function actor() {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw)?.name ?? 'system') : 'system';
  } catch {
    return 'system';
  }
}

function audit(db: Database, action: string, collection: string, summary: string) {
  if (SILENT.has(collection)) return;
  const now = new Date().toISOString();
  db.auditLogs = [
    {
      id: uid('aud'),
      createdAt: now,
      updatedAt: now,
      timestamp: now,
      actor: actor(),
      action,
      module: collection,
      summary,
      ip: '10.0.0.12',
    },
    ...(db.auditLogs ?? []),
  ].slice(0, 400);
}

/* ------------------------------------------------------------------ */
/* CRUD                                                                */
/* ------------------------------------------------------------------ */

export function list<T extends Row = Row>(collection: string): T[] {
  return (getDB()[collection] ?? []) as T[];
}

export function find<T extends Row = Row>(collection: string, id?: string | null): T | undefined {
  if (!id) return undefined;
  return list<T>(collection).find((r) => r.id === id);
}

export function labelOf(collection: string, id: string | undefined, key = 'name') {
  const row = find(collection, id);
  return (row?.[key] as string) ?? '—';
}

export function insert<T extends Record<string, any>>(collection: string, data: T): Row {
  const db = { ...getDB() };
  const now = new Date().toISOString();
  const row: Row = { id: uid(collection.slice(0, 3)), createdAt: now, updatedAt: now, ...data };
  db[collection] = [row, ...(db[collection] ?? [])];
  audit(db, 'create', collection, `Created record ${row.id}`);
  setDB(db);
  return row;
}

export function update(collection: string, id: string, patch: Record<string, any>): Row | undefined {
  const db = { ...getDB() };
  let updated: Row | undefined;
  db[collection] = (db[collection] ?? []).map((r) => {
    if (r.id !== id) return r;
    updated = { ...r, ...patch, updatedAt: new Date().toISOString() };
    return updated;
  });
  audit(db, 'update', collection, `Updated record ${id}`);
  setDB(db);
  return updated;
}

export function upsert(collection: string, id: string | undefined, data: Record<string, any>) {
  return id ? update(collection, id, data) : insert(collection, data);
}

export function remove(collection: string, id: string) {
  const db = { ...getDB() };
  db[collection] = (db[collection] ?? []).filter((r) => r.id !== id);
  audit(db, 'delete', collection, `Deleted record ${id}`);
  setDB(db);
}

export function removeMany(collection: string, ids: string[]) {
  const set = new Set(ids);
  const db = { ...getDB() };
  db[collection] = (db[collection] ?? []).filter((r) => !set.has(r.id));
  audit(db, 'delete', collection, `Deleted ${ids.length} records`);
  setDB(db);
}

/** Replace a whole collection — used by bulk editors (attendance, gradebook). */
export function replaceCollection(collection: string, rows: Row[], summary = 'Bulk update') {
  const db = { ...getDB() };
  db[collection] = rows;
  audit(db, 'bulk', collection, summary);
  setDB(db);
}

/* ------------------------------------------------------------------ */
/* Data management                                                     */
/* ------------------------------------------------------------------ */

export function resetDemoData() {
  const fresh = buildSeed();
  setDB(fresh);
}

export function clearAllData() {
  const db = getDB();
  const emptied: Database = {};
  Object.keys(db).forEach((k) => (emptied[k] = []));
  setDB(emptied);
}

export function exportJSON() {
  return JSON.stringify(getDB(), null, 2);
}

export function importJSON(text: string) {
  const parsed = JSON.parse(text) as Database;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('File does not contain a valid EduCloud backup object.');
  }
  setDB(parsed);
}

export function storageFootprint() {
  if (typeof window === 'undefined') return 0;
  try {
    return new Blob([localStorage.getItem(STORAGE_KEY) ?? '']).size;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------------ */
/* React bindings                                                      */
/* ------------------------------------------------------------------ */

export function useDatabase(): Database {
  return useSyncExternalStore(subscribe, getDB, () => EMPTY);
}

export function useCollection<T extends Row = Row>(collection: string): T[] {
  const getSnapshot = useCallback(() => (getDB()[collection] ?? []) as T[], [collection]);
  const getServer = useCallback(() => [] as T[], []);
  return useSyncExternalStore(subscribe, getSnapshot, getServer);
}

export function useRecord<T extends Row = Row>(collection: string, id?: string | null): T | undefined {
  const rows = useCollection<T>(collection);
  return id ? rows.find((r) => r.id === id) : undefined;
}
