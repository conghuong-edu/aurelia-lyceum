import { connection } from 'next/server';
import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { TaxonomyStudioClient } from '@/components/olympus/TaxonomyStudioClient';

async function TaxonomyStudioGate() {
  await connection();
  if (process.env.NODE_ENV === 'production') {
    const session = await getServerSession();
    if (!canAccessZone(session.role, 'olympus')) {
      redirect('/login?next=%2Folympus%2Ftaxonomy-studio');
    }
  }
  return <TaxonomyStudioClient />;
}

export default function TaxonomyStudioPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[#94A3B8]">Đang tải Cây Tri thức...</div>}>
      <TaxonomyStudioGate />
    </Suspense>
  );
}
