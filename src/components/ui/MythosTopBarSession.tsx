import { connection } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createClient } from '@/lib/supabase/server';
import { computeAppendOnlyBalance } from '@/modules/billing';
import { MythosTopBar } from './MythosTopBar';

export async function MythosTopBarSession() {
  await connection();
  const session = await getServerSession();
  const displayLabel = session.profile
    ? session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name
    : null;

  let creditsBalance = 0;
  if (!session.isGuest && session.profile) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('user_credits_ledger')
        .select('delta')
        .eq('user_id', session.profile.id)
        .limit(100);
      creditsBalance = computeAppendOnlyBalance((data ?? []).map((r) => Number(r.delta ?? 0)));
    } catch {
      creditsBalance = 0;
    }
  }

  return (
    <MythosTopBar
      role={session.role}
      displayName={displayLabel}
      creditsBalance={creditsBalance}
    />
  );
}
