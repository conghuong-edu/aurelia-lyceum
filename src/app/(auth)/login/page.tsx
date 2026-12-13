import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { getDefaultHomeForRole, sanitizeNextPath } from '@/lib/auth/rbac';
import { AuthForm } from '@/components/auth/AuthForm';

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const session = await getServerSession();

  if (!session.isGuest) {
    redirect(sanitizeNextPath(params.next, getDefaultHomeForRole(session.role)));
  }

  const nextPath = sanitizeNextPath(params.next, '/realm');
  return (
    <div className="py-6">
      <AuthForm nextPath={nextPath} initialError={params.error} />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
