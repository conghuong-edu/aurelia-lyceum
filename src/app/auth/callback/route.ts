import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { resolvePostLoginRedirect, type UserRole } from '@/lib/auth/rbac';

function normalizeRole(raw: unknown): UserRole {
  if (raw === 'admin' || raw === 'teacher' || raw === 'student') return raw;
  return 'student';
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      let resolvedRole: UserRole = 'student';
      if (user) {
        await supabase.from('user_consents').upsert(
          [
            { user_id: user.id, consent_type: 'privacy_nd13', policy_version: '1.0' },
            { user_id: user.id, consent_type: 'terms_of_service', policy_version: '1.0' },
          ],
          { onConflict: 'user_id,consent_type,policy_version' }
        );

        if (user.user_metadata?.requested_role === 'teacher') {
          await supabase.from('teacher_verification_requests').upsert(
            {
              user_id: user.id,
              full_name:
                (typeof user.user_metadata?.full_name === 'string' &&
                  user.user_metadata.full_name) ||
                user.email ||
                'Giáo viên mới',
              school_or_note:
                typeof user.user_metadata?.school_or_note === 'string'
                  ? user.user_metadata.school_or_note
                  : null,
              status: 'pending',
            },
            { onConflict: 'user_id' }
          );
        }

        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle();
        resolvedRole = normalizeRole(prof?.role);
      }

      const target = resolvePostLoginRedirect(resolvedRole, rawNext);
      return NextResponse.redirect(new URL(target, origin));
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth_callback_failed', origin));
}
