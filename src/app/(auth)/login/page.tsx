import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { resolvePostLoginRedirect, sanitizeNextPath } from '@/lib/auth/rbac';
import { AuthForm } from '@/components/auth/AuthForm';

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const session = await getServerSession();

  if (!session.isGuest) {
    redirect(resolvePostLoginRedirect(session.role, params.next));
  }

  const explicitNext = params.next ? sanitizeNextPath(params.next, '') : '';
  return (
    <div className="py-6">
      <AuthForm nextPath={explicitNext} initialError={params.error} />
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
