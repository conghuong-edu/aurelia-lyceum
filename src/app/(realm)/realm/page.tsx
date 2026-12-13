import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { RealmShellClient, type RealmItem } from '@/components/zones/RealmShellClient';
import type { RealmProgressRecord } from '@/modules/realm-engine';

async function RealmContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  let query = supabase
    .from('learning_realms')
    .select('id, slug, mythos_title_vi, mythos_title_en, architecture_zone, world_coords_3d, map_coords_2d, unlock_rule, sort_order, is_demo_public')
    .order('sort_order', { ascending: true });

  if (session.isGuest) {
    query = query.eq('is_demo_public', true);
  }

  const { data } = await query;
  const realms: RealmItem[] = (data ?? []) as RealmItem[];

  const initialProgress: Record<string, RealmProgressRecord> = {};
  if (!session.isGuest && session.profile) {
    const { data: progRows } = await supabase
      .from('student_realm_progress')
      .select('realm_id, mastery_score, completed_steps, is_unlocked')
      .eq('student_id', session.profile.id);

    for (const row of progRows ?? []) {
      initialProgress[row.realm_id] = {
        realmId: row.realm_id,
        masteryScore: Number(row.mastery_score ?? 0),
        completedSteps: Array.isArray(row.completed_steps) ? row.completed_steps : [],
        isUnlocked: Boolean(row.is_unlocked),
      };
    }
  }

  return (
    <RealmShellClient
      realms={realms}
      isGuest={session.isGuest}
      initialProgress={initialProgress}
    />
  );
}

export default function RealmPage() {
  return (
    <Suspense fallback={<RealmShellClient realms={[]} isGuest={true} />}>
      <RealmContent />
    </Suspense>
  );
}
