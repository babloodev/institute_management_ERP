'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { PREFS_KEY } from './db';

export type Theme = 'light' | 'dark' | 'system';
export type Prefs = { theme: Theme; sidebarCollapsed: boolean; density: 'comfortable' | 'compact' };

const DEFAULTS: Prefs = { theme: 'system', sidebarCollapsed: false, density: 'comfortable' };

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (typeof window === 'undefined') return DEFAULTS;
  if (cache) return cache;
  try {
    cache = { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') as Partial<Prefs>) };
  } catch {
    cache = DEFAULTS;
  }
  return cache;
}

export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function setPrefs(patch: Partial<Prefs>) {
  cache = { ...read(), ...patch };
  localStorage.setItem(PREFS_KEY, JSON.stringify(cache));
  if (patch.theme) applyTheme(patch.theme);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, read, () => DEFAULTS);
  return { prefs, setPrefs: useCallback(setPrefs, []) };
}
