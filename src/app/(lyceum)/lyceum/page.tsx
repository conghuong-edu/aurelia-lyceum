import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MetricsShellClient } from '@/components/zones/MetricsShellClient';
import { LyceumActionsBar } from '@/components/lyceum/LyceumActionsBar';

async function LyceumContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [qRes, mRes, cRes, tRes] = await Promise.all([
    supabase.from('question_bank').select('id', { count: 'exact', head: true }),
    supabase.from('exam_matrices').select('id', { count: 'exact', head: true }),
    supabase.from('curriculum_nodes').select('id', { count: 'exact', head: true }),
    supabase.from('topic_nodes').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <div className="space-y-6">
      <LyceumActionsBar />
      <MetricsShellClient
        titleKey="zones.lyceumTitle"
        subtitleKey="zones.lyceumSubtitle"
        metrics={[
          { labelKey: 'zones.lyceumQuestions', value: qRes.count ?? 0 },
          { labelKey: 'zones.lyceumMatrices', value: mRes.count ?? 0 },
          { labelKey: 'zones.lyceumCurriculum', value: cRes.count ?? 0 },
          { labelKey: 'zones.lyceumTopics', value: tRes.count ?? 0 },
        ]}
      />
    </div>
  );
}

export default function LyceumPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <LyceumContent />
    </Suspense>
  );
}
