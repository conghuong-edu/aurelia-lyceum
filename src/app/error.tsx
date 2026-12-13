'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useAppContext();

  useEffect(() => {
    void fetch('/api/telemetry/client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message || 'Unhandled client render error',
        digest: error.digest,
        pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
      }),
    }).catch(() => undefined);
  }, [error]);

  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center shadow-2xl space-y-4">
      <AlertTriangle className="mx-auto h-10 w-10 text-[#E6C24A]" />
      <h1 className="al-heading text-[#E6C24A]">{t('release10.errorTitle')}</h1>
      <p className="al-body text-[#C7D4E6]">{t('release10.errorDesc')}</p>
      {error.digest && (
        <p className="al-label font-mono text-[#B8C7DC]">Digest: {error.digest}</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
        >
          <RefreshCw className="h-4 w-4" />
          {t('release10.retryBtn')}
        </button>
        <Link
          href="/"
          className="al-label inline-flex items-center gap-1.5 rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <Home className="h-4 w-4 text-[#E6C24A]" />
          {t('release10.backHomeBtn')}
        </Link>
      </div>
    </div>
  );
}
