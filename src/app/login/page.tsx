'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Database } from 'lucide-react';
import { PERSONAS, useSession, type Persona } from '@/lib/auth';
import { getDB } from '@/lib/db';
import { BRAND, COPYRIGHT } from '@/lib/brand';
import { Logo, LogoWordmark } from '@/components/Logo';
import { Avatar, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

const HIGHLIGHTS = [
  'Admissions CRM, academics, LMS, finance and operations in one console',
  'Role-aware navigation for staff, students and parents',
  'Works offline — every record lives in your browser',
];

export default function LoginPage() {
  const router = useRouter();
  const { user, signIn } = useSession();
  const [choice, setChoice] = useState<Persona>(PERSONAS[0]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    getDB();
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && user) router.replace(user.landing);
  }, [mounted, user, router]);

  const enter = (persona: Persona) => {
    signIn(persona);
    router.push(persona.landing);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ---------------- brand panel ---------------- */}
      <section className="relative hidden min-w-0 flex-col justify-between overflow-hidden bg-ink-900 p-10 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -top-28 h-[26rem] w-[26rem] rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-20 h-[22rem] w-[22rem] rounded-full bg-brand-400/15 blur-3xl"
        />

        <Logo size="lg" tone="onDark" />

        <div className="relative max-w-lg">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
            <Sparkles className="h-3.5 w-3.5" /> {BRAND.edition}
          </p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            The complete operating system for your institute
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            {BRAND.productFull} brings admissions, academics, learning, fees, campus operations and analytics under a
            single, role-aware console — built by {BRAND.vendor}.
          </p>
          <ul className="mt-7 space-y-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-white/80">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">
          {COPYRIGHT} · {BRAND.vendorLegal} · {BRAND.vendorSite}
        </p>
      </section>

      {/* ---------------- sign-in panel ---------------- */}
      <section className="flex min-w-0 flex-col justify-center overflow-x-clip bg-ink-50 px-5 py-10 sm:px-10 dark:bg-ink-950">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-7 lg:hidden">
            <Logo size="md" />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-ink-900 dark:text-white">Sign in to EduCloud</h2>
          <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
            Pick a role to explore the console. This is a UI demo — no password, no server.
          </p>

          <ul className="mt-6 space-y-2">
            {PERSONAS.map((p) => {
              const active = choice.key === p.key;
              return (
                <li key={p.key}>
                  <button
                    onClick={() => setChoice(p)}
                    onDoubleClick={() => enter(p)}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-brand-500 bg-white shadow-card ring-2 ring-brand-500/20 dark:bg-ink-900'
                        : 'border-ink-200 bg-white/60 hover:border-ink-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]',
                    )}
                  >
                    <Avatar name={p.name} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-ink-900 dark:text-white">{p.roleLabel}</span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                      </span>
                      <span className="block truncate text-xs text-ink-500 dark:text-ink-400">{p.summary}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <Button variant="primary" size="lg" className="mt-5 w-full justify-center" onClick={() => enter(choice)}>
            Continue as {choice.roleLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <div className="mt-6 grid gap-2 text-xs text-ink-500 dark:text-ink-400">
            <p className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5 shrink-0 text-brand-500" />
              Demo data is generated once and saved to this browser only.
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-500" />
              Nothing is transmitted — reset it any time from Data Manager.
            </p>
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-[11px] text-ink-400">
            <LogoWordmark size="xs" className="text-ink-900 dark:text-white" />
            <span>
              {BRAND.vendor} · v{BRAND.version}
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
