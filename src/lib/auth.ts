'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { SESSION_KEY } from './db';

export type RoleKey =
  | 'superadmin'
  | 'principal'
  | 'admissions'
  | 'teacher'
  | 'accountant'
  | 'librarian'
  | 'student'
  | 'parent';

export type Persona = {
  key: RoleKey;
  name: string;
  roleLabel: string;
  email: string;
  summary: string;
  landing: string;
  accent: string;
};

/** Demo personas. Signing in simply selects the role the UI should present. */
export const PERSONAS: Persona[] = [
  {
    key: 'superadmin',
    name: 'Babloo Kumar',
    roleLabel: 'Super Admin',
    email: 'admin@nalandaglobal.edu.in',
    summary: 'Every module, every setting, full audit visibility.',
    landing: '/dashboard',
    accent: 'from-ink-900 to-ink-700',
  },
  {
    key: 'principal',
    name: 'Dr. Meera Iyer',
    roleLabel: 'Principal',
    email: 'principal@nalandaglobal.edu.in',
    summary: 'Institute-wide KPIs, approvals and academic oversight.',
    landing: '/dashboard',
    accent: 'from-brand-700 to-brand-500',
  },
  {
    key: 'admissions',
    name: 'Rohan Mehta',
    roleLabel: 'Admissions Officer',
    email: 'admissions@nalandaglobal.edu.in',
    summary: 'Enquiry pipeline, counselling and enrolment conversion.',
    landing: '/admissions/pipeline',
    accent: 'from-emerald-600 to-emerald-400',
  },
  {
    key: 'teacher',
    name: 'Prof. Anika Sharma',
    roleLabel: 'Faculty',
    email: 'faculty@nalandaglobal.edu.in',
    summary: 'Timetable, attendance, assessments and course content.',
    landing: '/dashboard',
    accent: 'from-violet-600 to-violet-400',
  },
  {
    key: 'accountant',
    name: 'Suresh Prasad',
    roleLabel: 'Accounts Manager',
    email: 'accounts@nalandaglobal.edu.in',
    summary: 'Fees, invoicing, collections, expenses and payroll.',
    landing: '/finance/overview',
    accent: 'from-amber-600 to-amber-400',
  },
  {
    key: 'librarian',
    name: 'Grace Mathew',
    roleLabel: 'Librarian',
    email: 'library@nalandaglobal.edu.in',
    summary: 'Catalogue, circulation, fines and reservations.',
    landing: '/operations/library',
    accent: 'from-cyan-600 to-cyan-400',
  },
  {
    key: 'student',
    name: 'Aarav Verma',
    roleLabel: 'Student',
    email: 'aarav.verma@student.nalandaglobal.edu.in',
    summary: 'Personal timetable, attendance, results and fee dues.',
    landing: '/portal',
    accent: 'from-rose-600 to-rose-400',
  },
  {
    key: 'parent',
    name: 'Rakesh Verma',
    roleLabel: 'Parent',
    email: 'rakesh.verma@gmail.com',
    summary: "Ward's progress, attendance and payment history.",
    landing: '/portal',
    accent: 'from-slate-700 to-slate-500',
  },
];

export const DEFAULT_PERSONA = PERSONAS[0];

const listeners = new Set<() => void>();
let cache: Persona | null | undefined;

function emit() {
  listeners.forEach((l) => l());
}

function readSession(): Persona | null {
  if (typeof window === 'undefined') return null;
  if (cache !== undefined) return cache;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    cache = raw ? (JSON.parse(raw) as Persona) : null;
  } catch {
    cache = null;
  }
  return cache;
}

export function signIn(persona: Persona) {
  cache = persona;
  localStorage.setItem(SESSION_KEY, JSON.stringify(persona));
  emit();
}

export function signOut() {
  cache = null;
  localStorage.removeItem(SESSION_KEY);
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession() {
  const user = useSyncExternalStore(subscribe, readSession, () => null);
  return {
    user,
    role: (user?.key ?? 'superadmin') as RoleKey,
    signIn: useCallback(signIn, []),
    signOut: useCallback(signOut, []),
  };
}
