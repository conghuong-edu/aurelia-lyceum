import { getServerSession } from '@/lib/auth/session';
import { MythosTopBar } from './MythosTopBar';

export async function MythosTopBarSession() {
  const session = await getServerSession();
  const displayLabel = session.profile
    ? session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name
    : null;

  return <MythosTopBar role={session.role} displayName={displayLabel} />;
}
