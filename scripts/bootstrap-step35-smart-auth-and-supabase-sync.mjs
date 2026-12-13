import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. SMART POST-LOGIN REDIRECT IN src/lib/auth/rbac.ts
// ============================================================================
writeFile(
    'src/lib/auth/rbac.ts',
    String.raw`export type UserRole = 'guest' | 'student' | 'teacher' | 'admin';
export type AppZone = 'realm' | 'lyceum' | 'olympus';

export function canAccessZone(role: UserRole, zone: AppZone): boolean {
  if (zone === 'realm') return true;
  if (zone === 'lyceum') return role === 'teacher' || role === 'admin';
  if (zone === 'olympus') return role === 'admin';
  return false;
}

export function getDefaultHomeForRole(role: UserRole): string {
  if (role === 'admin') return '/olympus';
  if (role === 'teacher') return '/lyceum';
  return '/realm';
}

export function sanitizeNextPath(rawNext: string | null | undefined, fallback = '/realm'): string {
  if (!rawNext || typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}

/**
 * Smart role-based redirect after successful sign-in / OAuth callback.
 * - Admin   -> /olympus
 * - Teacher -> /lyceum
 * - Student -> /lyceum/knowledge-tree
 * - Guest   -> /
 * Respects an explicit rawNext only when safe and permitted for the user's role.
 */
export function resolvePostLoginRedirect(
  role: UserRole,
  rawNext?: string | null
): string {
  const smartDefault =
    role === 'admin'
      ? '/olympus'
      : role === 'teacher'
        ? '/lyceum'
        : role === 'student'
          ? '/lyceum/knowledge-tree'
          : '/';

  const candidate = sanitizeNextPath(rawNext, '');
  if (!candidate || candidate === '/' || candidate === '/login') {
    return smartDefault;
  }

  // Enforce role boundaries on explicit redirect target
  if (
    (candidate.startsWith('/olympus') || candidate.startsWith('/admin')) &&
    role !== 'admin'
  ) {
    return smartDefault;
  }

  const isKnowledgeTree =
    candidate === '/lyceum/knowledge-tree' ||
    candidate.startsWith('/lyceum/knowledge-tree/');
  if (
    candidate.startsWith('/lyceum') &&
    !isKnowledgeTree &&
    role !== 'admin' &&
    role !== 'teacher'
  ) {
    return smartDefault;
  }

  return candidate;
}
`
);

// ============================================================================
// 2. UPDATE src/app/(auth)/login/page.tsx
// ============================================================================
writeFile(
    'src/app/(auth)/login/page.tsx',
    String.raw`import { Suspense } from 'react';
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
`
);

// ============================================================================
// 3. UPDATE src/components/auth/AuthForm.tsx (SMART REDIRECT + SIGNUP ROLE CHOICE)
// ============================================================================
writeFile(
    'src/components/auth/AuthForm.tsx',
    String.raw`'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Lock, Mail, School, ShieldCheck, User, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { resolvePostLoginRedirect, type UserRole } from '@/lib/auth/rbac';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  nextPath?: string;
  initialError?: string;
}

function normalizeRole(raw: unknown): UserRole {
  if (raw === 'admin' || raw === 'teacher' || raw === 'student') return raw;
  return 'student';
}

export function AuthForm({ nextPath = '', initialError }: Props) {
  const { t } = useAppContext();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [signupRole, setSignupRole] = useState<'student' | 'teacher'>('student');
  const [schoolOrNote, setSchoolOrNote] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [under16, setUnder16] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError ? t('auth.errorGeneric') : null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === 'signup' && !consentChecked) {
      setErrorMsg(t('auth.consentRequired'));
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();

      if (mode === 'signin') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setErrorMsg(error.message || t('auth.errorGeneric'));
          return;
        }

        let resolvedRole: UserRole = 'student';
        if (data.user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();
          resolvedRole = normalizeRole(prof?.role);
        }

        const target = resolvePostLoginRedirect(resolvedRole, nextPath);
        router.push(target);
        router.refresh();
      } else {
        const callbackUrl = nextPath
          ? window.location.origin + '/auth/callback?next=' + encodeURIComponent(nextPath)
          : window.location.origin + '/auth/callback';

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: callbackUrl,
            data: {
              full_name: fullName.trim() || undefined,
              is_under_16: signupRole === 'student' ? under16 : false,
              requested_role: signupRole,
              school_or_note:
                signupRole === 'teacher' ? schoolOrNote.trim() || undefined : undefined,
            },
          },
        });
        if (error) {
          setErrorMsg(error.message || t('auth.errorGeneric'));
          return;
        }

        if (data.session && data.user) {
          await supabase.from('user_consents').upsert(
            [
              { user_id: data.user.id, consent_type: 'privacy_nd13', policy_version: '1.0' },
              { user_id: data.user.id, consent_type: 'terms_of_service', policy_version: '1.0' },
              { user_id: data.user.id, consent_type: 'forum_rules', policy_version: '1.0' },
            ],
            { onConflict: 'user_id,consent_type,policy_version' }
          );

          if (signupRole === 'student' && under16) {
            await supabase.from('profiles').update({ is_under_16: true }).eq('id', data.user.id);
          }

          if (signupRole === 'teacher') {
            await supabase
              .from('teacher_verification_requests')
              .upsert(
                {
                  user_id: data.user.id,
                  full_name: fullName.trim() || email,
                  school_or_note: schoolOrNote.trim() || null,
                  status: 'pending',
                },
                { onConflict: 'user_id' }
              );
          }

          const { data: prof } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();
          const resolvedRole = normalizeRole(prof?.role);
          const target = resolvePostLoginRedirect(resolvedRole, nextPath);
          router.push(target);
          router.refresh();
          return;
        }

        setSuccessMsg(
          signupRole === 'teacher'
            ? t('auth.signUpSuccess') +
                ' Yêu cầu xác minh tài khoản Giáo viên đã được ghi nhận để Admin phê duyệt.'
            : t('auth.signUpSuccess')
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const callbackUrl = nextPath
        ? window.location.origin + '/auth/callback?next=' + encodeURIComponent(nextPath)
        : window.location.origin + '/auth/callback';
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
        },
      });
      if (error) setErrorMsg(error.message || t('auth.errorGeneric'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-md rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 shadow-2xl">
      <button
        type="button"
        onClick={handleClose}
        aria-label={t('ui.close')}
        title={t('ui.close')}
        className="absolute top-4 right-4 rounded-md p-1.5 text-[#B8C7DC] transition hover:bg-[#24324A] hover:text-[#F1ECE1]"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="mb-5 pr-8">
        <h1 className="al-heading text-[#E6C24A]">
          {mode === 'signin' ? t('auth.signInTitle') : t('auth.signUpTitle')}
        </h1>
        <p className="al-label mt-1.5 text-[#C7D4E6]">{t('auth.subtitle')}</p>
      </div>

      {errorMsg && (
        <div className="al-label mb-4 rounded-lg border border-red-400/50 bg-red-950/60 px-3 py-2.5 text-red-100">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="al-label mb-4 rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-3 py-2.5 text-emerald-100">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <>
            <div className="space-y-1.5">
              <label className="al-label block font-medium text-[#E2E8F0]">
                Chọn vai trò đăng ký
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSignupRole('student')}
                  className={
                    'flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ' +
                    (signupRole === 'student'
                      ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                      : 'border-[#33486B] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]/50')
                  }
                >
                  <GraduationCap className="h-4 w-4" />
                  <span>Học sinh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSignupRole('teacher')}
                  className={
                    'flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ' +
                    (signupRole === 'teacher'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-[#33486B] bg-[#0B1320] text-[#CBD5E1] hover:border-sky-400/50')
                  }
                >
                  <School className="h-4 w-4" />
                  <span>Giáo viên</span>
                </button>
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                {signupRole === 'student'
                  ? 'Kích hoạt ngay lập tức — tặng +30 ★ khởi đầu khi vào Cây Tri thức.'
                  : 'Hệ thống sẽ gửi yêu cầu xác minh tới Admin để cấp quyền Xưởng Khảo thí & xuất bản.'}
              </p>
            </div>

            <div>
              <label className="al-label mb-1 block font-medium text-[#E2E8F0]">
                {t('auth.fullNameLabel')}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#E6C24A]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] py-2 pr-3 pl-9 text-[#F8FAFC] outline-none focus:border-[#E6C24A]"
                />
              </div>
            </div>

            {signupRole === 'teacher' && (
              <div>
                <label className="al-label mb-1 block font-medium text-[#E2E8F0]">
                  Trường / Đơn vị công tác (để Admin xác minh)
                </label>
                <div className="relative">
                  <School className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-sky-300" />
                  <input
                    type="text"
                    value={schoolOrNote}
                    onChange={(e) => setSchoolOrNote(e.target.value)}
                    placeholder="VD: Tổ Toán — Trường THPT..."
                    className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] py-2 pr-3 pl-9 text-[#F8FAFC] outline-none focus:border-sky-400"
                  />
                </div>
              </div>
            )}
          </>
        )}

        <div>
          <label className="al-label mb-1 block font-medium text-[#E2E8F0]">
            {t('auth.emailLabel')}
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#E6C24A]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] py-2 pr-3 pl-9 text-[#F8FAFC] outline-none focus:border-[#E6C24A]"
            />
          </div>
        </div>

        <div>
          <label className="al-label mb-1 block font-medium text-[#E2E8F0]">
            {t('auth.passwordLabel')}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#E6C24A]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] py-2 pr-3 pl-9 text-[#F8FAFC] outline-none focus:border-[#E6C24A]"
            />
          </div>
        </div>

        {mode === 'signup' && (
          <div className="space-y-2.5 rounded-lg border border-[#33486B] bg-[#0B1320]/90 p-3.5">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#E6C24A]"
              />
              <span className="al-label text-[#F1ECE1]">{t('auth.consentLabel')}</span>
            </label>
            {signupRole === 'student' && (
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={under16}
                  onChange={(e) => setUnder16(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#2A8FB2]"
                />
                <span className="al-label text-[#C7D4E6]">{t('auth.under16Label')}</span>
              </label>
            )}
            <Link
              href="/legal"
              className="al-label inline-flex items-center gap-1.5 font-medium text-[#E6C24A] hover:underline"
            >
              <ShieldCheck className="h-4 w-4" />
              {t('auth.viewLegalLink')}
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="al-body w-full rounded-lg bg-[#E6C24A] py-2.5 font-semibold text-[#0B1320] shadow transition hover:bg-[#F3D35E] disabled:opacity-50"
        >
          {mode === 'signin' ? t('auth.submitSignIn') : t('auth.submitSignUp')}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#2E4161]" />
        <span className="al-label text-[#C7D4E6]">{t('auth.orContinueWith')}</span>
        <div className="h-px flex-1 bg-[#2E4161]" />
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogleLogin}
        className="al-body w-full rounded-lg border border-[#3B527A] bg-[#0B1320] py-2.5 font-medium text-[#F8FAFC] transition hover:border-[#E6C24A] hover:text-[#E6C24A] disabled:opacity-50"
      >
        {t('auth.googleButton')}
      </button>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => {
            setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className="al-label font-medium text-[#E6C24A] hover:underline"
        >
          {mode === 'signin' ? t('auth.switchToSignUp') : t('auth.switchToSignIn')}
        </button>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 4. UPDATE src/app/auth/callback/route.ts FOR SMART REDIRECT + TEACHER REQUEST
// ============================================================================
writeFile(
    'src/app/auth/callback/route.ts',
    String.raw`import { NextResponse } from 'next/server';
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
`
);

// ============================================================================
// 5. SUPABASE STORAGE & LESSON MEDIA API (src/app/api/lyceum/media/route.ts)
// ============================================================================
writeFile(
    'src/app/api/lyceum/media/route.ts',
    String.raw`import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type {
  MediaLayout,
  MediaScale,
  OptionMediaSize,
  QuestionMediaItem,
} from '@/modules/knowledge-tree/question-media-store';

const BUCKET_ID = 'lyceum-media';

interface CaptionMeta {
  scale?: MediaScale;
  layout?: MediaLayout;
  label?: string;
  optSize?: OptionMediaSize;
}

function parseMeta(raw: string | null): CaptionMeta {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as CaptionMeta;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return { label: raw };
  }
}

function sanitizeSlotToPath(slotKey: string, ext: string): string {
  const safe = slotKey.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 140);
  return 'questions/' + safe + '.' + ext;
}

function decodeDataUrl(dataUrl: string): { buffer: Buffer; mime: string; ext: string } | null {
  const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!m) return null;
  const mime = m[1].toLowerCase();
  const base64 = m[2];
  const ext =
    mime === 'image/webp'
      ? 'webp'
      : mime === 'image/png'
        ? 'png'
        : mime === 'image/gif'
          ? 'gif'
          : mime === 'image/svg+xml'
            ? 'svg'
            : 'jpg';
  return { buffer: Buffer.from(base64, 'base64'), mime, ext };
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lesson_media_assets')
      .select('asset_key, public_url, caption, updated_at');

    if (error || !Array.isArray(data)) {
      return NextResponse.json({ items: {}, optSizes: {} });
    }

    const items: Record<string, QuestionMediaItem> = {};
    const optSizes: Record<string, OptionMediaSize> = {};

    for (const row of data) {
      const key = String(row.asset_key || '');
      if (!key) continue;
      const meta = parseMeta(typeof row.caption === 'string' ? row.caption : null);

      if (key.startsWith('opt-size::')) {
        const qId = key.slice('opt-size::'.length);
        if (meta.optSize === 'sm' || meta.optSize === 'md' || meta.optSize === 'lg') {
          optSizes[qId] = meta.optSize;
        }
        continue;
      }

      if (typeof row.public_url === 'string' && row.public_url.length > 0) {
        items[key] = {
          dataUrl: row.public_url,
          scale: meta.scale ?? 0.5,
          layout: meta.layout ?? 'center',
          updatedAt: row.updated_at ? Date.parse(String(row.updated_at)) || 0 : 0,
        };
      }
    }

    return NextResponse.json({ items, optSizes });
  } catch {
    return NextResponse.json({ items: {}, optSizes: {} });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: prof } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (prof?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin only' }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || '');

    if (action === 'upsert_image') {
      const slotKey = String(body.slotKey || '').trim();
      const dataUrl = String(body.dataUrl || '').trim();
      const scale = (body.scale as MediaScale) ?? 0.5;
      const layout = (body.layout as MediaLayout) ?? 'center';
      const label = typeof body.label === 'string' ? body.label : slotKey;

      if (!slotKey || !dataUrl) {
        return NextResponse.json({ error: 'Missing slotKey or dataUrl' }, { status: 400 });
      }

      let publicUrl = dataUrl;
      let storagePath = 'external';
      let mimeType = 'image/webp';

      const decoded = decodeDataUrl(dataUrl);
      if (decoded) {
        storagePath = sanitizeSlotToPath(slotKey, decoded.ext);
        mimeType = decoded.mime;

        const { error: uploadErr } = await supabase.storage
          .from(BUCKET_ID)
          .upload(storagePath, decoded.buffer, {
            contentType: decoded.mime,
            upsert: true,
            cacheControl: '3600',
          });

        if (uploadErr) {
          return NextResponse.json(
            { error: 'Storage upload failed: ' + uploadErr.message },
            { status: 500 }
          );
        }

        const { data: urlData } = supabase.storage.from(BUCKET_ID).getPublicUrl(storagePath);
        publicUrl = urlData.publicUrl + '?v=' + Date.now();
      }

      const { error: dbErr } = await supabase.from('lesson_media_assets').upsert(
        {
          asset_key: slotKey,
          grade: 12,
          lesson_slug: slotKey.split('::')[0] || null,
          storage_path: storagePath,
          public_url: publicUrl,
          caption: JSON.stringify({ scale, layout, label }),
          mime_type: mimeType,
          uploaded_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'asset_key' }
      );

      if (dbErr) {
        return NextResponse.json({ error: dbErr.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, publicUrl, storagePath });
    }

    if (action === 'update_config') {
      const slotKey = String(body.slotKey || '').trim();
      if (!slotKey) return NextResponse.json({ error: 'Missing slotKey' }, { status: 400 });

      const { data: existing } = await supabase
        .from('lesson_media_assets')
        .select('caption')
        .eq('asset_key', slotKey)
        .maybeSingle();

      const meta = parseMeta(typeof existing?.caption === 'string' ? existing.caption : null);
      const nextMeta: CaptionMeta = {
        ...meta,
        scale: (body.scale as MediaScale | undefined) ?? meta.scale ?? 0.5,
        layout: (body.layout as MediaLayout | undefined) ?? meta.layout ?? 'center',
      };

      await supabase
        .from('lesson_media_assets')
        .update({
          caption: JSON.stringify(nextMeta),
          updated_at: new Date().toISOString(),
        })
        .eq('asset_key', slotKey);

      return NextResponse.json({ ok: true });
    }

    if (action === 'set_opt_size') {
      const questionId = String(body.questionId || '').trim();
      const size = body.size as OptionMediaSize;
      if (!questionId || !size) {
        return NextResponse.json({ error: 'Missing questionId or size' }, { status: 400 });
      }

      await supabase.from('lesson_media_assets').upsert(
        {
          asset_key: 'opt-size::' + questionId,
          grade: 12,
          lesson_slug: questionId,
          storage_path: 'meta',
          public_url: '',
          caption: JSON.stringify({ optSize: size }),
          mime_type: 'application/json',
          uploaded_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'asset_key' }
      );

      return NextResponse.json({ ok: true });
    }

    if (action === 'delete_image') {
      const slotKey = String(body.slotKey || '').trim();
      if (!slotKey) return NextResponse.json({ error: 'Missing slotKey' }, { status: 400 });

      const { data: existing } = await supabase
        .from('lesson_media_assets')
        .select('storage_path')
        .eq('asset_key', slotKey)
        .maybeSingle();

      if (
        existing?.storage_path &&
        existing.storage_path !== 'external' &&
        existing.storage_path !== 'meta'
      ) {
        await supabase.storage.from(BUCKET_ID).remove([String(existing.storage_path)]);
      }

      await supabase.from('lesson_media_assets').delete().eq('asset_key', slotKey);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
`
);

// ============================================================================
// 6. PUBLIC LESSONS READ API (src/app/api/lyceum/lessons/route.ts)
// ============================================================================
writeFile(
    'src/app/api/lyceum/lessons/route.ts',
    String.raw`import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const gradeParam = searchParams.get('grade');
    const chapterParam = searchParams.get('chapter');

    const supabase = await createClient();
    let query = supabase
      .from('knowledge_lessons')
      .select('slug, grade, chapter_code, lesson_order, title, summary, is_demo_public, updated_at, payload')
      .eq('is_published', true)
      .order('lesson_order', { ascending: true });

    if (gradeParam && /^\d+$/.test(gradeParam)) {
      query = query.eq('grade', Number(gradeParam));
    }
    if (chapterParam) {
      query = query.eq('chapter_code', chapterParam);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ lessons: [], error: error.message }, { status: 500 });
    }
    return NextResponse.json({ lessons: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { lessons: [], error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
`
);

// ============================================================================
// 7. UPGRADE QuestionMediaStudio.tsx WITH REAL-TIME SUPABASE STORAGE SYNC
// ============================================================================
writeFile(
    'src/components/math/QuestionMediaStudio.tsx',
    String.raw`'use client';

/* eslint-disable @next/next/no-img-element */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Columns2,
  ImagePlus,
  Maximize2,
  RotateCcw,
  Rows2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MEDIA_SCALE_OPTIONS,
  OPTION_SIZE_OPTIONS,
  QUESTION_MEDIA_STORAGE_KEY,
  buildMediaSlotKey,
  createEmptyMediaStore,
  deleteMediaItem,
  getDefaultLayoutForRole,
  getNextOptionSlotRole,
  getOptionHeightPx,
  getRoleDisplayLabel,
  getScaleWidthClass,
  isOptionSlotRole,
  restoreMediaItem,
  setQuestionOptionSize,
  updateMediaItemConfig,
  upsertMediaItem,
  type DeletedMediaSnapshot,
  type MediaLayout,
  type MediaScale,
  type MediaSlotRole,
  type OptionMediaSize,
  type QuestionMediaItem,
  type QuestionMediaStore,
} from '@/modules/knowledge-tree/question-media-store';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MathSvgVisual } from '@/components/math/MathSvgVisuals';

interface ArmedSlot {
  questionId: string;
  role: MediaSlotRole;
  slotKey: string;
  displayLabel: string;
}

interface QuestionMediaContextValue {
  canEdit: boolean;
  editMode: boolean;
  onToggleEditMode?: () => void;
  store: QuestionMediaStore;
  armedSlot: ArmedSlot | null;
  localUnsyncedCount: number;
  syncingCloud: boolean;
  syncLocalMediaToCloud: () => Promise<void>;
  armSlot: (questionId: string, role: MediaSlotRole, questionLabel?: string) => void;
  disarmSlot: () => void;
  triggerFileUpload: (questionId: string, role: MediaSlotRole, questionLabel?: string) => void;
  updateConfig: (slotKey: string, patch: { scale?: MediaScale; layout?: MediaLayout }) => void;
  removeSlot: (slotKey: string, slotLabel: string) => void;
  setOptSize: (questionId: string, size: OptionMediaSize) => void;
  openLightbox: (url: string, caption?: string) => void;
}

const QuestionMediaContext = createContext<QuestionMediaContextValue | null>(null);

export function useQuestionMedia(): QuestionMediaContextValue {
  const ctx = useContext(QuestionMediaContext);
  if (!ctx) {
    throw new Error('useQuestionMedia must be used within QuestionMediaProvider');
  }
  return ctx;
}

async function compressBlobToWebP(blob: Blob, maxWidth: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * ratio));
        const targetH = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let dataUrl = canvas.toDataURL('image/webp', 0.82);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        }
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Cannot read image file'));
      };
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(blob);
    };
    img.src = objectUrl;
  });
}

async function postMediaAction(payload: Record<string, unknown>): Promise<{
  ok: boolean;
  publicUrl?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/lyceum/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      publicUrl?: string;
      error?: string;
    };
    if (!res.ok) return { ok: false, error: json.error || 'HTTP ' + res.status };
    return { ok: true, publicUrl: json.publicUrl };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export function QuestionMediaProvider({
  canEdit = false,
  editMode,
  onToggleEditMode,
  children,
}: {
  canEdit?: boolean;
  editMode: boolean;
  onToggleEditMode?: () => void;
  children: React.ReactNode;
}) {
  const [store, setStore] = useState<QuestionMediaStore>(() => createEmptyMediaStore());
  const [armedSlot, setArmedSlot] = useState<ArmedSlot | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<DeletedMediaSnapshot | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [syncingCloud, setSyncingCloud] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<ArmedSlot | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Hydrate from localStorage + merge shared Supabase Storage assets
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(QUESTION_MEDIA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<QuestionMediaStore>;
          setStore({
            items: parsed.items ?? {},
            optSizes: parsed.optSizes ?? {},
          });
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);

    void fetch('/api/lyceum/media')
      .then((res) => (res.ok ? res.json() : null))
      .then((remote: Partial<QuestionMediaStore> | null) => {
        if (!active || !remote) return;
        const remoteItems = remote.items ?? {};
        const remoteOptSizes = remote.optSizes ?? {};
        if (
          Object.keys(remoteItems).length === 0 &&
          Object.keys(remoteOptSizes).length === 0
        ) {
          return;
        }
        setStore((prev) => {
          const merged: QuestionMediaStore = {
            items: { ...prev.items, ...remoteItems },
            optSizes: { ...prev.optSizes, ...remoteOptSizes },
          };
          try {
            window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota
          }
          return merged;
        });
      })
      .catch(() => {
        // Offline / local fallback
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 4200);
  }, []);

  const persistStore = useCallback(
    (next: QuestionMediaStore) => {
      setStore(next);
      try {
        window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        showToast('Bộ nhớ trình duyệt sắp đầy — hãy đồng bộ ảnh lên Supabase.');
      }
    },
    [showToast]
  );

  const localUnsyncedCount = useMemo(
    () =>
      Object.values(store.items).filter(
        (it) => typeof it.dataUrl === 'string' && it.dataUrl.startsWith('data:image/')
      ).length,
    [store.items]
  );

  const syncLocalMediaToCloud = useCallback(async () => {
    if (!canEdit || syncingCloud) return;
    const entries = Object.entries(store.items).filter(
      ([, it]) => typeof it.dataUrl === 'string' && it.dataUrl.startsWith('data:image/')
    );
    if (entries.length === 0) {
      showToast('Tất cả ảnh đã được lưu trên Supabase Storage.');
      return;
    }

    setSyncingCloud(true);
    let uploaded = 0;
    try {
      for (const [slotKey, item] of entries) {
        const res = await postMediaAction({
          action: 'upsert_image',
          slotKey,
          dataUrl: item.dataUrl,
          scale: item.scale,
          layout: item.layout,
          label: slotKey,
        });
        if (res.ok && res.publicUrl) {
          uploaded += 1;
          const nextUrl = res.publicUrl;
          setStore((prev) => {
            const cur = prev.items[slotKey];
            if (!cur) return prev;
            const next: QuestionMediaStore = {
              ...prev,
              items: {
                ...prev.items,
                [slotKey]: { ...cur, dataUrl: nextUrl },
              },
            };
            try {
              window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // Ignore quota
            }
            return next;
          });
        }
      }
      showToast('Đã đẩy ' + uploaded + '/' + entries.length + ' ảnh lên Supabase Storage (lyceum-media).');
    } finally {
      setSyncingCloud(false);
    }
  }, [canEdit, showToast, store.items, syncingCloud]);

  const armSlot = useCallback(
    (questionId: string, role: MediaSlotRole, questionLabel?: string) => {
      const slotKey = buildMediaSlotKey(questionId, role);
      const roleText = getRoleDisplayLabel(role);
      const displayLabel = questionLabel ? questionLabel + ' · ' + roleText : roleText;
      setArmedSlot({ questionId, role, slotKey, displayLabel });
    },
    []
  );

  const disarmSlot = useCallback(() => {
    setArmedSlot(null);
  }, []);

  const ingestImageForTarget = useCallback(
    async (target: ArmedSlot, blob: Blob) => {
      const isOpt = isOptionSlotRole(target.role);
      const maxW = isOpt ? 520 : 960;
      const defaultLayout = getDefaultLayoutForRole(target.role);
      try {
        const webpDataUrl = await compressBlobToWebP(blob, maxW);
        setStore((prev) => {
          const next = upsertMediaItem(prev, target.slotKey, webpDataUrl, Date.now(), {
            scale: 0.5,
            layout: defaultLayout,
          });
          try {
            window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore quota warning
          }
          return next;
        });

        const nextOptRole = getNextOptionSlotRole(target.role);
        if (nextOptRole) {
          const prefix = target.displayLabel.split(' · ')[0];
          const nextKey = buildMediaSlotKey(target.questionId, nextOptRole);
          const nextRoleLabel = getRoleDisplayLabel(nextOptRole);
          setArmedSlot({
            questionId: target.questionId,
            role: nextOptRole,
            slotKey: nextKey,
            displayLabel: prefix ? prefix + ' · ' + nextRoleLabel : nextRoleLabel,
          });
          showToast('Đã dán vào ' + target.displayLabel + ' → Tự chuyển chốt sang ' + nextRoleLabel);
        } else {
          setArmedSlot(null);
          showToast('Đã dán ảnh vào ' + target.displayLabel + ' — đang đồng bộ lên Supabase...');
        }

        if (canEdit) {
          const cloudRes = await postMediaAction({
            action: 'upsert_image',
            slotKey: target.slotKey,
            dataUrl: webpDataUrl,
            scale: 0.5,
            layout: defaultLayout,
            label: target.displayLabel,
          });
          if (cloudRes.ok && cloudRes.publicUrl) {
            const remoteUrl = cloudRes.publicUrl;
            setStore((prev) => {
              const cur = prev.items[target.slotKey];
              if (!cur) return prev;
              const next: QuestionMediaStore = {
                ...prev,
                items: {
                  ...prev.items,
                  [target.slotKey]: { ...cur, dataUrl: remoteUrl },
                },
              };
              try {
                window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
              } catch {
                // Ignore quota
              }
              return next;
            });
            showToast('Đã lưu ảnh lên Supabase Storage: ' + target.displayLabel);
          }
        }
      } catch {
        showToast('Không thể đọc hình ảnh vừa dán — hãy thử chụp lại màn hình.');
      }
    },
    [canEdit, showToast]
  );

  useEffect(() => {
    if (!editMode || !armedSlot) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void ingestImageForTarget(armedSlot, file);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [editMode, armedSlot, ingestImageForTarget]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else if (armedSlot) setArmedSlot(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightbox, armedSlot]);

  const triggerFileUpload = useCallback(
    (questionId: string, role: MediaSlotRole, questionLabel?: string) => {
      const slotKey = buildMediaSlotKey(questionId, role);
      const roleText = getRoleDisplayLabel(role);
      uploadTargetRef.current = {
        questionId,
        role,
        slotKey,
        displayLabel: questionLabel ? questionLabel + ' · ' + roleText : roleText,
      };
      fileInputRef.current?.click();
    },
    []
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = uploadTargetRef.current;
    if (file && target) {
      void ingestImageForTarget(target, file);
    }
    e.target.value = '';
  };

  const updateConfig = useCallback(
    (slotKey: string, patch: { scale?: MediaScale; layout?: MediaLayout }) => {
      setStore((prev) => {
        const next = updateMediaItemConfig(prev, slotKey, patch);
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        const updated = next.items[slotKey];
        if (canEdit && updated) {
          void postMediaAction({
            action: 'update_config',
            slotKey,
            scale: updated.scale,
            layout: updated.layout,
          });
        }
        return next;
      });
    },
    [canEdit]
  );

  const removeSlot = useCallback(
    (slotKey: string, slotLabel: string) => {
      setStore((prev) => {
        const { nextStore, snapshot } = deleteMediaItem(prev, slotKey, slotLabel);
        if (snapshot) {
          setUndoSnapshot(snapshot);
          if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
          undoTimerRef.current = window.setTimeout(() => setUndoSnapshot(null), 6500);
        }
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(nextStore));
        } catch {
          // Ignore storage error
        }
        return nextStore;
      });
      if (canEdit) {
        void postMediaAction({ action: 'delete_image', slotKey });
      }
    },
    [canEdit]
  );

  const handleUndoDelete = () => {
    if (!undoSnapshot) return;
    const restored = restoreMediaItem(store, undoSnapshot);
    persistStore(restored);
    if (canEdit) {
      void postMediaAction({
        action: 'upsert_image',
        slotKey: undoSnapshot.slotKey,
        dataUrl: undoSnapshot.item.dataUrl,
        scale: undoSnapshot.item.scale,
        layout: undoSnapshot.item.layout,
        label: undoSnapshot.slotLabel,
      });
    }
    showToast('Đã khôi phục ảnh ở ' + undoSnapshot.slotLabel);
    setUndoSnapshot(null);
  };

  const setOptSize = useCallback(
    (questionId: string, size: OptionMediaSize) => {
      setStore((prev) => {
        const next = setQuestionOptionSize(prev, questionId, size);
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
      if (canEdit) {
        void postMediaAction({ action: 'set_opt_size', questionId, size });
      }
    },
    [canEdit]
  );

  const openLightbox = useCallback((url: string, caption?: string) => {
    setLightbox({ url, caption });
  }, []);

  return (
    <QuestionMediaContext.Provider
      value={{
        canEdit,
        editMode: canEdit && editMode,
        onToggleEditMode,
        store,
        armedSlot: canEdit && editMode ? armedSlot : null,
        localUnsyncedCount,
        syncingCloud,
        syncLocalMediaToCloud,
        armSlot,
        disarmSlot,
        triggerFileUpload,
        updateConfig,
        removeSlot,
        setOptSize,
        openLightbox,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {children}

      {/* Floating Armed Paste Bar */}
      {canEdit && editMode && armedSlot && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center gap-2.5 rounded-2xl border border-[#E6C24A] bg-[#0B1320]/95 px-4 py-2.5 text-xs text-[#F1ECE1] shadow-2xl backdrop-blur">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#E6C24A]" />
          <span>
            Đang mở chốt <strong className="text-[#E6C24A]">Ctrl + V</strong> cho:{' '}
            <strong className="text-white">{armedSlot.displayLabel}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              uploadTargetRef.current = armedSlot;
              fileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:bg-[#1A2740]"
          >
            <Upload className="h-3 w-3" />
            <span>Chọn file</span>
          </button>
          <button
            type="button"
            onClick={disarmSlot}
            className="rounded-lg border border-[#24324A] px-2 py-1 text-[11px] text-[#94A3B8] hover:text-white"
          >
            Hủy (Esc)
          </button>
        </div>
      )}

      {/* Floating Undo Toast */}
      {undoSnapshot && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-xl border border-amber-400/60 bg-[#0B1320]/95 px-4 py-2.5 text-xs text-[#F1ECE1] shadow-2xl">
          <span>
            Đã xóa ảnh ở <strong className="text-amber-300">{undoSnapshot.slotLabel}</strong>
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320] hover:brightness-105"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Hoàn tác</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoSnapshot(null)}
            className="text-[#94A3B8] hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Success Toast */}
      {toastMsg && !undoSnapshot && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-[#0B1320]/95 px-3.5 py-2 text-xs text-emerald-200 shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-[94vw] space-y-2 rounded-2xl border border-[#E6C24A]/40 bg-[#08101C] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#24324A] pb-2 text-xs">
              <span className="font-semibold text-[#E6C24A]">
                {lightbox.caption || 'Xem ảnh phóng to'}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.caption || 'Zoomed figure'}
              className="mx-auto max-h-[82vh] max-w-[90vw] rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </QuestionMediaContext.Provider>
  );
}

// ============================================================================
// QUICK INLINE ADMIN TOGGLE + 1-CLICK SUPABASE SYNC BUTTON
// ============================================================================
export function MediaEditQuickToggle() {
  const {
    canEdit,
    editMode,
    onToggleEditMode,
    localUnsyncedCount,
    syncingCloud,
    syncLocalMediaToCloud,
  } = useQuestionMedia();
  if (!canEdit || !onToggleEditMode) return null;

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={onToggleEditMode}
        className={
          'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ' +
          (editMode
            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
            : 'border-[#E6C24A]/50 bg-[#0B1320] text-[#E6C24A] hover:border-[#E6C24A]')
        }
        title="Bật hoặc tắt chế độ dán hình Ctrl+V (tự đồng bộ lên Supabase Storage)"
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span>{editMode ? 'Đang bật gắn ảnh Ctrl+V' : 'Gắn ảnh Ctrl+V'}</span>
      </button>

      {localUnsyncedCount > 0 && (
        <button
          type="button"
          disabled={syncingCloud}
          onClick={() => void syncLocalMediaToCloud()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-50"
          title="Đẩy các ảnh đã dán trước đó từ trình duyệt lên Supabase Storage"
        >
          <CloudUpload className="h-3.5 w-3.5" />
          <span>
            {syncingCloud
              ? 'Đang đẩy lên Supabase...'
              : 'Lưu ' + localUnsyncedCount + ' ảnh lên Supabase'}
          </span>
        </button>
      )}
    </div>
  );
}

// ============================================================================
// UNIVERSAL STANDALONE MANAGED MEDIA BLOCK
// ============================================================================
export function ManagedMediaSlot({
  ownerId,
  ownerLabel,
  role,
  hintText,
  highlightReminder = false,
  allowLayoutToggle = false,
}: {
  ownerId: string;
  ownerLabel: string;
  role: MediaSlotRole;
  hintText?: string;
  highlightReminder?: boolean;
  allowLayoutToggle?: boolean;
}) {
  const {
    editMode,
    store,
    armedSlot,
    armSlot,
    triggerFileUpload,
    updateConfig,
    removeSlot,
    openLightbox,
  } = useQuestionMedia();

  const slotKey = buildMediaSlotKey(ownerId, role);
  const item = store.items[slotKey];
  const isArmed = armedSlot?.slotKey === slotKey;
  const roleLabel = getRoleDisplayLabel(role);
  const fullLabel = ownerLabel + ' · ' + roleLabel;

  if (!item && !editMode) {
    return null;
  }

  const widthCls = item
    ? item.scale === 0.3
      ? 'w-[55%] sm:w-[45%]'
      : item.scale === 0.5
        ? 'w-[75%] sm:w-[68%]'
        : item.scale === 0.75
          ? 'w-[88%]'
          : 'w-full'
    : 'w-full';

  if (item) {
    return (
      <div className="space-y-1.5">
        <div className={'mx-auto ' + widthCls}>
          <div
            className={
              'group relative overflow-hidden rounded-xl border bg-[#08101C] p-1.5 transition ' +
              (isArmed ? 'border-[#E6C24A] ring-2 ring-[#E6C24A]/40' : 'border-[#24324A]')
            }
          >
            <img
              src={item.dataUrl}
              alt={fullLabel}
              onClick={() => openLightbox(item.dataUrl, fullLabel)}
              className="mx-auto max-h-[380px] w-full cursor-zoom-in rounded-lg object-contain"
            />
            <button
              type="button"
              onClick={() => openLightbox(item.dataUrl, fullLabel)}
              title="Phóng to hình ảnh"
              className="absolute top-2.5 right-2.5 rounded-lg border border-[#24324A] bg-[#0B1320]/85 p-1 text-[#F1ECE1] opacity-80 transition hover:border-[#E6C24A] hover:text-[#E6C24A] group-hover:opacity-100"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-2 py-1 text-[10px]">
            <div className="flex flex-wrap items-center gap-1">
              {MEDIA_SCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateConfig(slotKey, { scale: opt.value })}
                  className={
                    'rounded px-1.5 py-0.5 font-mono font-bold transition ' +
                    (item.scale === opt.value
                      ? 'bg-[#E6C24A] text-[#0B1320]'
                      : 'bg-[#131D2E] text-[#CBD5E1] hover:text-white')
                  }
                >
                  {opt.label}
                </button>
              ))}
              {allowLayoutToggle && (
                <button
                  type="button"
                  onClick={() =>
                    updateConfig(slotKey, {
                      layout: item.layout === 'side' ? 'center' : 'side',
                    })
                  }
                  className={
                    'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ' +
                    (item.layout === 'side'
                      ? 'bg-sky-400/20 text-sky-300'
                      : 'bg-[#131D2E] text-[#CBD5E1]')
                  }
                >
                  {item.layout === 'side' ? (
                    <Columns2 className="h-3 w-3" />
                  ) : (
                    <Rows2 className="h-3 w-3" />
                  )}
                  <span>{item.layout === 'side' ? 'Kế bên' : 'Giữa'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => armSlot(ownerId, role, ownerLabel)}
                className={
                  'rounded px-1.5 py-0.5 font-semibold ' +
                  (isArmed
                    ? 'bg-[#E6C24A] text-[#0B1320]'
                    : 'bg-[#131D2E] text-[#E6C24A] hover:bg-[#1A2740]')
                }
              >
                {isArmed ? 'Ctrl+V đè...' : 'Dán đè'}
              </button>
              <button
                type="button"
                onClick={() => removeSlot(slotKey, fullLabel)}
                className="inline-flex items-center gap-0.5 rounded bg-rose-950/60 px-1.5 py-0.5 font-semibold text-rose-300 hover:bg-rose-900/70"
              >
                <Trash2 className="h-3 w-3" />
                <span>Xóa</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        'space-y-2 rounded-xl border border-dashed p-3 text-xs ' +
        (isArmed
          ? 'border-[#E6C24A] bg-[#E6C24A]/15 ring-2 ring-[#E6C24A]/40'
          : highlightReminder
            ? 'border-[#E6C24A]/65 bg-[#E6C24A]/8'
            : 'border-[#2E4161] bg-[#0B1320]/65')
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => armSlot(ownerId, role, ownerLabel)}
          className={
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ' +
            (isArmed
              ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
              : 'border-[#E6C24A]/55 bg-[#131D2E] text-[#E6C24A] hover:border-[#E6C24A]')
          }
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>
            {isArmed ? 'Đang chờ Ctrl + V (' + roleLabel + ')...' : '+ Dán ' + roleLabel + ' (Ctrl + V)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => triggerFileUpload(ownerId, role, ownerLabel)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-[11px] text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
        >
          <Upload className="h-3 w-3" />
          <span>Chọn file</span>
        </button>
      </div>

      {hintText && <p className="text-[11px] leading-relaxed text-[#94A3B8]">{hintText}</p>}
    </div>
  );
}

// ============================================================================
// CONTENT WRAPPER WITH SIDE-BY-SIDE OR CENTERED MEDIA
// ============================================================================
export function ContentWithSideMedia({
  ownerId,
  ownerLabel,
  role,
  children,
  svgVisualId,
}: {
  ownerId: string;
  ownerLabel: string;
  role: MediaSlotRole;
  children: React.ReactNode;
  svgVisualId?: string;
}) {
  const {
    editMode,
    store,
    armedSlot,
    armSlot,
    triggerFileUpload,
    updateConfig,
    removeSlot,
    openLightbox,
  } = useQuestionMedia();

  const slotKey = buildMediaSlotKey(ownerId, role);
  const item: QuestionMediaItem | undefined = store.items[slotKey];
  const isArmed = armedSlot?.slotKey === slotKey;
  const roleLabel = getRoleDisplayLabel(role);
  const fullLabel = ownerLabel ? ownerLabel + ' · ' + roleLabel : roleLabel;

  const hasSideSvg = Boolean(svgVisualId && !item);
  const isSideImage = Boolean(item && item.layout === 'side' && item.scale !== 1);
  const isSideRow = isSideImage || hasSideSvg;
  const widthCls = item ? getScaleWidthClass(item.scale, item.layout) : '';

  const mediaFigure = item ? (
    <div
      className={
        'space-y-1.5 ' + (isSideImage ? widthCls + ' shrink-0' : 'mx-auto ' + widthCls)
      }
    >
      <div
        className={
          'group relative overflow-hidden rounded-xl border bg-[#08101C] p-1.5 transition ' +
          (isArmed ? 'border-[#E6C24A] ring-2 ring-[#E6C24A]/40' : 'border-[#24324A]')
        }
      >
        <img
          src={item.dataUrl}
          alt={fullLabel}
          onClick={() => openLightbox(item.dataUrl, fullLabel)}
          className="mx-auto max-h-[420px] w-full cursor-zoom-in rounded-lg object-contain"
        />
        <button
          type="button"
          onClick={() => openLightbox(item.dataUrl, fullLabel)}
          title="Phóng to hình ảnh"
          className="absolute top-2.5 right-2.5 rounded-lg border border-[#24324A] bg-[#0B1320]/85 p-1 text-[#F1ECE1] opacity-80 transition hover:border-[#E6C24A] hover:text-[#E6C24A] group-hover:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {editMode && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-2 py-1 text-[10px]">
          <div className="flex flex-wrap items-center gap-1">
            {MEDIA_SCALE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateConfig(slotKey, { scale: opt.value })}
                className={
                  'rounded px-1.5 py-0.5 font-mono font-bold transition ' +
                  (item.scale === opt.value
                    ? 'bg-[#E6C24A] text-[#0B1320]'
                    : 'bg-[#131D2E] text-[#CBD5E1] hover:text-white')
                }
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                updateConfig(slotKey, {
                  layout: item.layout === 'side' ? 'center' : 'side',
                })
              }
              title="Đặt hình kế bên chữ hoặc đặt giữa phía dưới"
              className={
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ' +
                (item.layout === 'side'
                  ? 'bg-sky-400/20 text-sky-300'
                  : 'bg-[#131D2E] text-[#CBD5E1] hover:text-white')
              }
            >
              {item.layout === 'side' ? (
                <Columns2 className="h-3 w-3" />
              ) : (
                <Rows2 className="h-3 w-3" />
              )}
              <span>{item.layout === 'side' ? 'Kế bên' : 'Giữa'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => armSlot(ownerId, role, ownerLabel)}
              className={
                'rounded px-1.5 py-0.5 font-semibold ' +
                (isArmed
                  ? 'bg-[#E6C24A] text-[#0B1320]'
                  : 'bg-[#131D2E] text-[#E6C24A] hover:bg-[#1A2740]')
              }
            >
              {isArmed ? 'Ctrl+V đè...' : 'Dán đè'}
            </button>
            <button
              type="button"
              onClick={() => removeSlot(slotKey, fullLabel)}
              className="inline-flex items-center gap-0.5 rounded bg-rose-950/60 px-1.5 py-0.5 font-semibold text-rose-300 hover:bg-rose-900/70"
            >
              <Trash2 className="h-3 w-3" />
              <span>Xóa</span>
            </button>
          </div>
        </div>
      )}
    </div>
  ) : editMode ? (
    <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
      <button
        type="button"
        onClick={() => armSlot(ownerId, role, ownerLabel)}
        className={
          'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ' +
          (isArmed
            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
            : 'border-dashed border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:border-[#E6C24A]')
        }
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span>
          {isArmed ? 'Đang chờ Ctrl + V (' + roleLabel + ')...' : '+ Ảnh ' + roleLabel + ' (Ctrl + V)'}
        </span>
      </button>
      <button
        type="button"
        onClick={() => triggerFileUpload(ownerId, role, ownerLabel)}
        className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-[11px] text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
      >
        <Upload className="h-3 w-3" />
        <span>File</span>
      </button>
    </div>
  ) : null;

  return (
    <div className={isSideRow ? 'flex flex-col gap-3 md:flex-row md:items-start' : 'space-y-2.5'}>
      <div className="min-w-0 flex-1">
        {children}
        {!item && mediaFigure}
      </div>
      {item && mediaFigure}
      {!item && svgVisualId && (
        <div className="w-full shrink-0 md:w-[44%]">
          <MathSvgVisual visualId={svgVisualId} />
        </div>
      )}
    </div>
  );
}

export function QuestionTextWithMedia({
  questionId,
  questionLabel,
  role,
  content,
  textClassName = 'text-[13px] text-white',
  svgVisualId,
}: {
  questionId: string;
  questionLabel?: string;
  role: 'prompt' | 'explanation';
  content: string;
  textClassName?: string;
  svgVisualId?: string;
}) {
  return (
    <ContentWithSideMedia
      ownerId={questionId}
      ownerLabel={questionLabel || questionId}
      role={role}
      svgVisualId={svgVisualId}
    >
      <div className={textClassName}>
        <MathLatexView content={content} compact richMode={false} />
      </div>
    </ContentWithSideMedia>
  );
}

// ============================================================================
// UNIFIED MCQ CARD (6 CTRL+V SLOTS + OPTIONAL PROMPT SVG BESIDE QUESTION)
// ============================================================================
export function QuestionMcqCard({
  questionId,
  label,
  prompt,
  promptSvgVisualId,
  options,
  correctIndex,
  explanation,
  picked,
  checked,
  onPick,
  onCheck,
  checkButtonLabel = 'Kiểm tra đáp án',
}: {
  questionId: string;
  label: string;
  prompt: string;
  promptSvgVisualId?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  picked: number | undefined;
  checked: boolean | undefined;
  onPick: (idx: number) => void;
  onCheck: () => void;
  checkButtonLabel?: string;
}) {
  const {
    editMode,
    store,
    armedSlot,
    armSlot,
    triggerFileUpload,
    removeSlot,
    setOptSize,
    openLightbox,
  } = useQuestionMedia();

  const optRoles: MediaSlotRole[] = ['opt:0', 'opt:1', 'opt:2', 'opt:3'];
  const currentOptSize: OptionMediaSize = store.optSizes[questionId] ?? 'md';
  const optHeightPx = getOptionHeightPx(currentOptSize);

  return (
    <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[#E6C24A]">{label}</div>
          {editMode && (
            <span className="rounded border border-[#E6C24A]/35 bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
              6 khe ảnh Ctrl+V · {questionId}
            </span>
          )}
        </div>

        <QuestionTextWithMedia
          questionId={questionId}
          questionLabel={label}
          role="prompt"
          content={prompt}
          svgVisualId={promptSvgVisualId}
        />

        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#2E4161] bg-[#131D2E]/80 px-2.5 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 font-semibold text-[#94A3B8]">Dán ảnh đáp án:</span>
              {optRoles.map((role, idx) => {
                const slotKey = buildMediaSlotKey(questionId, role);
                const letter = String.fromCharCode(65 + idx);
                const hasImg = Boolean(store.items[slotKey]);
                const isArmed = armedSlot?.slotKey === slotKey;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => armSlot(questionId, role, label)}
                    className={
                      'rounded-md border px-2 py-0.5 font-bold transition ' +
                      (isArmed
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : hasImg
                          ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-300'
                          : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]')
                    }
                  >
                    {isArmed ? 'Ctrl+V ' + letter : (hasImg ? 'Đổi ' : '+ ') + letter}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-[10px] text-[#94A3B8]">Cỡ ảnh A–D:</span>
              {OPTION_SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz.value}
                  type="button"
                  onClick={() => setOptSize(questionId, sz.value)}
                  className={
                    'rounded px-1.5 py-0.5 text-[10px] font-semibold transition ' +
                    (currentOptSize === sz.value
                      ? 'bg-sky-400 text-[#0B1320]'
                      : 'bg-[#0B1320] text-[#94A3B8] hover:text-white')
                  }
                >
                  {sz.value === 'sm' ? 'Nhỏ' : sz.value === 'md' ? 'Vừa' : 'Lớn'}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {options.map((opt, oIdx) => {
            const role = optRoles[oIdx];
            const slotKey = buildMediaSlotKey(questionId, role);
            const optItem = store.items[slotKey];
            const isArmed = armedSlot?.slotKey === slotKey;
            const letter = String.fromCharCode(65 + oIdx);
            const fullOptLabel = label + ' · Đáp án ' + letter;

            return (
              <div
                key={oIdx}
                className={
                  'flex flex-col overflow-hidden rounded-lg border transition ' +
                  (isArmed
                    ? 'border-[#E6C24A] bg-[#E6C24A]/10 ring-2 ring-[#E6C24A]/40'
                    : picked === oIdx
                      ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                      : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                }
              >
                <button
                  type="button"
                  onClick={() => onPick(oIdx)}
                  className="flex-1 px-3 py-2 text-left"
                >
                  <span className="mr-1.5 font-bold text-[#E6C24A]">{letter}.</span>
                  <span className="inline-block align-middle">
                    <MathLatexView content={opt} compact richMode={false} />
                  </span>
                </button>

                {optItem && (
                  <div className="relative border-t border-[#24324A]/70 bg-[#08101C] p-1.5">
                    <img
                      src={optItem.dataUrl}
                      alt={fullOptLabel}
                      onClick={() => openLightbox(optItem.dataUrl, fullOptLabel)}
                      style={{ height: optHeightPx + 'px' }}
                      className="mx-auto w-full cursor-zoom-in rounded object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => openLightbox(optItem.dataUrl, fullOptLabel)}
                      title="Phóng to ảnh đáp án"
                      className="absolute top-2 right-2 rounded border border-[#24324A] bg-[#0B1320]/85 p-1 text-[#CBD5E1] hover:border-[#E6C24A] hover:text-[#E6C24A]"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {editMode && optItem && (
                  <div className="flex items-center justify-end gap-1.5 border-t border-[#24324A] bg-[#0B1320] px-2 py-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => armSlot(questionId, role, label)}
                      className="font-semibold text-[#E6C24A] hover:underline"
                    >
                      Dán đè
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerFileUpload(questionId, role, label)}
                      className="text-[#94A3B8] hover:text-white"
                    >
                      Đổi file
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlot(slotKey, fullOptLabel)}
                      className="font-semibold text-rose-300 hover:underline"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={picked === undefined}
            onClick={onCheck}
            className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
          >
            {checkButtonLabel}
          </button>
          {checked && (
            <span
              className={
                'font-semibold ' +
                (picked === correctIndex ? 'text-emerald-300' : 'text-rose-300')
              }
            >
              {picked === correctIndex
                ? 'Chính xác!'
                : 'Chưa đúng — xem lời giải bên dưới'}
            </span>
          )}
        </div>

        {(checked || editMode) && (
          <div
            className={
              'space-y-1.5 rounded-lg border p-3 text-xs ' +
              (checked
                ? picked === correctIndex
                  ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-950/35 text-rose-100'
                : 'border-dashed border-[#E6C24A]/40 bg-[#131D2E]/80 text-[#F1ECE1]')
            }
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#E6C24A]">
              {checked ? 'Lời giải chi tiết' : 'Lời giải (Chế độ Biên soạn — gắn ảnh Ctrl+V)'}
            </div>
            <QuestionTextWithMedia
              questionId={questionId}
              questionLabel={label}
              role="explanation"
              content={explanation}
              textClassName="text-xs text-[#F1ECE1]/95"
            />
          </div>
        )}
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 8. SEED SCRIPT: PUSH FULL GRADE 12 CHAPTER 1 + STATIC IMAGES TO SUPABASE
// ============================================================================
writeFile(
    'scripts/seed-grade12-ch1-supabase.ts',
    String.raw`import fs from 'node:fs';
import path from 'node:path';
import {
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Chapter1ReviewPack,
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
} from '../src/modules/knowledge-tree/learning-path-engine';

const ROOT = process.cwd();

function loadEnvLocal(): Record<string, string> {
  const envPath = path.join(ROOT, '.env.local');
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === 'string') env[k] = v;
  }
  if (fs.existsSync(envPath)) {
    for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const idx = line.indexOf('=');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!env[key]) env[key] = val;
    }
  }
  return env;
}

const ENV = loadEnvLocal();
const SUPABASE_URL = (ENV.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = ENV.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('[ERROR] Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local');
  process.exit(1);
}

const HEADERS = {
  apikey: SERVICE_KEY,
  Authorization: 'Bearer ' + SERVICE_KEY,
  'Content-Type': 'application/json',
};

function guessMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.gif') return 'image/gif';
  return 'image/jpeg';
}

function collectLocalImages(dirAbs: string, out: string[] = []): string[] {
  if (!fs.existsSync(dirAbs)) return out;
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const full = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) collectLocalImages(full, out);
    else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

async function seedChapter1Lessons() {
  const rows = [
    {
      slug: 'g12-ch1-b1',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 1,
      title: 'Bài 1. Tính đơn điệu và cực trị của hàm số',
      summary: 'Định lí xét dấu đạo hàm, tìm khoảng đồng biến/nghịch biến và cực đại/cực tiểu.',
      is_published: true,
      is_demo_public: true,
      payload: {
        units: buildGrade12Lesson1Units(),
        lessonChallenge: buildGrade12Lesson1Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b2',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 2,
      title: 'Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số',
      summary: 'Tìm GTLN - GTNN trên đoạn, khoảng và bài toán tối ưu thực tế.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson2Units(),
        lessonChallenge: buildGrade12Lesson2Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b3',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 3,
      title: 'Bài 3. Đường tiệm cận của đồ thị hàm số',
      summary: 'Tiệm cận đứng, tiệm cận ngang và tiệm cận xiên của hàm phân thức hữu tỉ.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson3Units(),
        lessonChallenge: buildGrade12Lesson3Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b4',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 4,
      title: 'Bài 4. Khảo sát sự biến thiên và vẽ đồ thị của hàm số',
      summary: 'Sơ đồ khảo sát hàm bậc ba, phân thức bậc 1/1 và bậc 2/1 kèm nhận diện đồ thị.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson4Units(),
        lessonChallenge: buildGrade12Lesson4Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b5',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 5,
      title: 'Bài 5. Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn',
      summary: 'Tốc độ thay đổi tức thời và bài toán tối ưu kinh tế, vật lí, hình học.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson5Units(),
        lessonChallenge: buildGrade12Lesson5Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-review',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 6,
      title: 'Ôn tập cuối Chương I — Ứng dụng đạo hàm để khảo sát hàm số',
      summary: 'Hệ thống hóa toàn bộ Chương I kèm Đề kiểm tra tổng hợp chuẩn cấu trúc Bộ GD.',
      is_published: true,
      is_demo_public: false,
      payload: {
        reviewPack: buildGrade12Chapter1ReviewPack(),
        chapterChallenge: buildGrade12Chapter1ChallengeSpec(),
      },
      updated_at: new Date().toISOString(),
    },
  ];

  const res = await fetch(SUPABASE_URL + '/rest/v1/knowledge_lessons?on_conflict=slug', {
    method: 'POST',
    headers: {
      ...HEADERS,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(rows),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Không ghi được public.knowledge_lessons (HTTP ' + res.status + '): ' + errText);
  }

  const saved = (await res.json()) as Array<{ slug: string; title: string }>;
  console.log('[OK] Đã nạp ' + saved.length + ' bài/chuyên đề Chương 1 Lớp 12 lên public.knowledge_lessons:');
  for (const item of saved) {
    console.log('  - ' + item.slug + ': ' + item.title);
  }
}

async function syncStaticPublicImages() {
  const dirs = [path.join(ROOT, 'public', 'images'), path.join(ROOT, 'public', 'media')];
  const files = dirs.flatMap((d) => collectLocalImages(d));
  if (files.length === 0) {
    console.log('[INFO] Không có ảnh tĩnh nào trong public/images hoặc public/media (ảnh Ctrl+V được đồng bộ trực tiếp qua giao diện Admin).');
    return;
  }

  let uploaded = 0;
  for (const absFile of files) {
    const rel = path.relative(path.join(ROOT, 'public'), absFile).replace(/\\/g, '/');
    const storagePath = 'static/' + rel;
    const mime = guessMime(absFile);
    const buf = fs.readFileSync(absFile);

    const up = await fetch(SUPABASE_URL + '/storage/v1/object/lyceum-media/' + storagePath, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: 'Bearer ' + SERVICE_KEY,
        'Content-Type': mime,
        'x-upsert': 'true',
      },
      body: buf,
    });

    if (up.ok) {
      const publicUrl = SUPABASE_URL + '/storage/v1/object/public/lyceum-media/' + storagePath;
      await fetch(SUPABASE_URL + '/rest/v1/lesson_media_assets?on_conflict=asset_key', {
        method: 'POST',
        headers: { ...HEADERS, Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          asset_key: 'static::' + rel,
          grade: 12,
          lesson_slug: 'g12-ch1',
          storage_path: storagePath,
          public_url: publicUrl,
          caption: JSON.stringify({ scale: 0.5, layout: 'center', label: rel }),
          mime_type: mime,
          updated_at: new Date().toISOString(),
        }),
      });
      uploaded += 1;
    }
  }
  console.log('[OK] Đã tải lên ' + uploaded + '/' + files.length + ' ảnh tĩnh vào bucket lyceum-media.');
}

async function main() {
  console.log('=== ĐỒNG BỘ CHƯƠNG 1 LỚP 12 & HÌNH ẢNH LÊN SUPABASE ===');
  await seedChapter1Lessons();
  await syncStaticPublicImages();
  console.log('=== HOÀN TẤT NẠP DỮ LIỆU SUPABASE ===');
}

main().catch((err) => {
  console.error('[FATAL]', err instanceof Error ? err.message : err);
  process.exit(1);
});
`
);

// ============================================================================
// 9. UNIT TESTS FOR STEP 35 (SMART REDIRECT + CH1 PAYLOAD INTEGRITY)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step35-smart-redirect-and-sync.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import { resolvePostLoginRedirect } from '@/lib/auth/rbac';
import {
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Lesson1Units,
  buildGrade12Lesson5Units,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 35 — Smart Role Redirect & Grade 12 Chapter 1 Supabase Payload', () => {
  it('routes each role to its smart default home when no explicit next path is passed', () => {
    expect(resolvePostLoginRedirect('admin')).toBe('/olympus');
    expect(resolvePostLoginRedirect('teacher')).toBe('/lyceum');
    expect(resolvePostLoginRedirect('student')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('guest')).toBe('/');
  });

  it('prevents non-admins from redirecting into /olympus or /admin via next param', () => {
    expect(resolvePostLoginRedirect('student', '/olympus')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('student', '/admin')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('teacher', '/olympus')).toBe('/lyceum');
    expect(resolvePostLoginRedirect('admin', '/olympus/taxonomy-studio')).toBe(
      '/olympus/taxonomy-studio'
    );
  });

  it('allows valid shared routes as explicit next target for students and teachers', () => {
    expect(resolvePostLoginRedirect('student', '/agora')).toBe('/agora');
    expect(resolvePostLoginRedirect('student', '/lyceum/knowledge-tree')).toBe(
      '/lyceum/knowledge-tree'
    );
    expect(resolvePostLoginRedirect('teacher', '/journal')).toBe('/journal');
  });

  it('serializes Grade 12 Chapter 1 units and review challenge cleanly for Supabase JSONB', () => {
    const payload = JSON.stringify({
      l1: buildGrade12Lesson1Units(),
      l5: buildGrade12Lesson5Units(),
      ch1: buildGrade12Chapter1ChallengeSpec(),
    });
    expect(payload.length).toBeGreaterThan(2000);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 35 (SMART REDIRECT + DANG KY CHON VAI + DONG BO CHUONG 1 & ANH LEN SUPABASE) ===');