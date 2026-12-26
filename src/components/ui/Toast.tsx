'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Variant = 'success' | 'error' | 'info' | 'warning';
type Toast = { id: number; title: string; description?: string; variant: Variant };

const ToastCtx = createContext<{ push: (t: Omit<Toast, 'id'>) => void }>({ push: () => {} });

const ICONS = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
const TONES: Record<Variant, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  error: 'text-rose-600 dark:text-rose-400',
  info: 'text-brand-600 dark:text-brand-400',
  warning: 'text-amber-600 dark:text-amber-400',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);

  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 4200);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {items.map((t) => {
          const Icon = ICONS[t.variant];
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto flex animate-slide-up items-start gap-3 rounded-xl border border-ink-200 bg-white p-3 shadow-lift dark:border-white/10 dark:bg-ink-900"
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', TONES[t.variant])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900 dark:text-white">{t.title}</p>
                {t.description && <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">{t.description}</p>}
              </div>
              <button
                aria-label="Dismiss"
                onClick={() => setItems((prev) => prev.filter((i) => i.id !== t.id))}
                className="rounded p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const { push } = useContext(ToastCtx);
  return useMemo(
    () => ({
      success: (title: string, description?: string) => push({ title, description, variant: 'success' }),
      error: (title: string, description?: string) => push({ title, description, variant: 'error' }),
      info: (title: string, description?: string) => push({ title, description, variant: 'info' }),
      warning: (title: string, description?: string) => push({ title, description, variant: 'warning' }),
    }),
    [push],
  );
}
