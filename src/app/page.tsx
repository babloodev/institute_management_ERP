'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth';
import { LogoMark } from '@/components/Logo';
import { BRAND } from '@/lib/brand';

export default function RootPage() {
  const router = useRouter();
  const { user } = useSession();

  useEffect(() => {
    const t = setTimeout(() => router.replace(user ? user.landing : '/login'), 60);
    return () => clearTimeout(t);
  }, [router, user]);

  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 dark:bg-ink-950">
      <div className="flex flex-col items-center gap-3">
        <LogoMark size="xl" className="text-ink-900 dark:text-white" />
        <p className="text-xs text-ink-400">Starting {BRAND.productFull}…</p>
      </div>
    </div>
  );
}
