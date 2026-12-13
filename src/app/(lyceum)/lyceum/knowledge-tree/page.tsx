import { connection } from 'next/server';
import React, { Suspense } from 'react';
import { getServerSession } from '@/lib/auth/session';
import { KnowledgeTreeHubClient } from '@/components/lyceum/KnowledgeTreeHubClient';

async function KnowledgeTreeGate() {
  await connection();
  const session = await getServerSession();
  const isAdminEditor = session.role === 'admin';
  const viewerName =
    session.profile?.display_name ||
    session.email ||
    'Chế độ Ôn tập Khách';

  return <KnowledgeTreeHubClient
      initialRole={session.role} isAdminEditor={isAdminEditor} viewerName={viewerName} />;
}

export default function LyceumKnowledgeTreePage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[#94A3B8]">Đang tải Cây Tri thức...</div>}>
      <KnowledgeTreeGate />
    </Suspense>
  );
}
