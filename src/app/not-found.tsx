import Link from 'next/link';
import { LogoWordmark } from '@/components/Logo';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 px-6 dark:bg-ink-950">
      <div className="text-center">
        <LogoWordmark size="lg" className="mx-auto text-ink-900 dark:text-white" />
        <p className="mt-8 text-6xl font-semibold tracking-tight text-ink-900 dark:text-white">404</p>
        <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">That screen is not part of this console.</p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand-600 px-5 text-sm font-medium text-white transition hover:bg-brand-700"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
