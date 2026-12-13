import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { UserRole } from './rbac';

export interface UserProfileSummary {
  id: string;
  role: Exclude<UserRole, 'guest'>;
  display_name: string;
  alias_code: string | null;
  membership_tier: 'free' | 'member' | 'pro';
  is_under_16: boolean;
}

export interface ServerSessionContext {
  isGuest: boolean;
  role: UserRole;
  email: string | null;
  profile: UserProfileSummary | null;
}

export async function getServerSession(): Promise<ServerSessionContext> {
  if (!process.env.VITEST) { await connection(); }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { isGuest: true, role: 'guest', email: null, profile: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isGuest: true, role: 'guest', email: null, profile: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, display_name, alias_code, membership_tier, is_under_16')
    .eq('id', user.id)
    .maybeSingle();

  const resolvedRole: Exclude<UserRole, 'guest'> =
    profile?.role === 'admin' || profile?.role === 'teacher' ? profile.role : 'student';

  return {
    isGuest: false,
    role: resolvedRole,
    email: user.email ?? null,
    profile: profile
      ? {
          id: profile.id,
          role: resolvedRole,
          display_name: profile.display_name || user.email || '',
          alias_code: profile.alias_code ?? null,
          membership_tier: profile.membership_tier ?? 'free',
          is_under_16: Boolean(profile.is_under_16),
        }
      : {
          id: user.id,
          role: 'student',
          display_name: user.email || '',
          alias_code: null,
          membership_tier: 'free',
          is_under_16: false,
        },
  };
}
