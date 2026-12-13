'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck, User, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  nextPath: string;
  initialError?: string;
}

export function AuthForm({ nextPath, initialError }: Props) {
  const { t } = useAppContext();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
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
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setErrorMsg(error.message || t('auth.errorGeneric'));
          return;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
            data: { full_name: fullName.trim() || undefined, is_under_16: under16 },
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
          if (under16) {
            await supabase.from('profiles').update({ is_under_16: true }).eq('id', data.user.id);
          }
          router.push(nextPath);
          router.refresh();
          return;
        }

        setSuccessMsg(t('auth.signUpSuccess'));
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
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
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
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={under16}
                onChange={(e) => setUnder16(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#2A8FB2]"
              />
              <span className="al-label text-[#C7D4E6]">{t('auth.under16Label')}</span>
            </label>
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
