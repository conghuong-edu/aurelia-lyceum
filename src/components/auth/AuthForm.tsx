'use client';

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
