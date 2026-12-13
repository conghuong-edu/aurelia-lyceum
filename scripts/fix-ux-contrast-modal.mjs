import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. SUA LOI CASCADE TAILWIND V4 TRONG GLOBALS.CSS (BOC @layer components)
// ============================================================================
writeUtf8(
    'src/app/globals.css',
    `@import "tailwindcss";

@theme {
  --color-mediterranean-night: #0B1320;
  --color-dark-marble: #131D2E;
  --color-carved-stone: #24324A;
  --color-ancient-gold: #E6C24A;
  --color-aegean-blue: #1E6F8C;
  --color-antique-ivory: #F1ECE1;
}

@layer base {
  :root {
    color-scheme: dark;
  }

  body {
    background-color: #0B1320;
    color: #F1ECE1;
    font-size: 15px;
    line-height: 1.6;
  }
}

@layer components {
  .al-heading {
    font-size: clamp(20px, 2vw, 24px);
    font-weight: 600;
    letter-spacing: 0.01em;
    color: #F1ECE1;
  }

  .al-body {
    font-size: 15px;
    line-height: 1.65;
    color: #F1ECE1;
  }

  .al-label {
    font-size: 12.5px;
    line-height: 1.4;
    color: #B8C7DC;
  }
}

.al-scrollbar::-webkit-scrollbar {
  height: 8px;
  width: 8px;
}
.al-scrollbar::-webkit-scrollbar-track {
  background: #0B1320;
}
.al-scrollbar::-webkit-scrollbar-thumb {
  background: #24324A;
  border-radius: 4px;
}
.al-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #E6C24A;
}
`
);

// ============================================================================
// 2. CUA SO VIETQR 2 COT NGANG GON GANG, THOANG MAN HINH, DONG BANG ESC/CLICK NGOAI
// ============================================================================
writeUtf8(
    'src/components/ui/IcedCoffeeSupportWidget.tsx',
    `'use client';

import { useEffect, useState } from 'react';
import { Check, Coffee, Copy, Sparkles, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

const PRESET_AMOUNTS = [25000, 50000, 100000];
const MEMO_TEXT = 'Ung ho Aurelia Lyceum';

export function IcedCoffeeSupportWidget() {
  const { t } = useAppContext();
  const [open, setOpen] = useState(false);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';
  const defaultAmount = Number(process.env.NEXT_PUBLIC_COFFEE_DEFAULT_AMOUNT) || 25000;

  const [selectedAmount, setSelectedAmount] = useState<number>(defaultAmount);
  const [copiedField, setCopiedField] = useState<'acc' | 'memo' | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const qrUrl = accountNo
    ? \`https://img.vietqr.io/image/\${encodeURIComponent(bankId)}-\${encodeURIComponent(accountNo)}-compact2.png?amount=\${encodeURIComponent(String(selectedAmount))}&addInfo=\${encodeURIComponent(MEMO_TEXT)}&accountName=\${encodeURIComponent(accountName)}\`
    : '';

  const copyValue = async (value: string, field: 'acc' | 'memo') => {
    if (!value || typeof navigator === 'undefined' || !navigator.clipboard) return;
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('ui.coffeeTitle')}
        title={t('ui.coffeeTitle')}
        className="fixed right-4 bottom-4 z-40 p-1.5 text-[#E6C24A]/85 transition hover:text-[#F1ECE1]"
      >
        <Coffee className="h-5 w-5 stroke-[1.75]" />
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="al-scrollbar max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#E6C24A]/45 bg-[#131D2E] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#24324A] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <Coffee className="h-5 w-5 text-[#E6C24A]" />
                  <h2 className="al-heading text-[#E6C24A]">{t('ui.coffeeTitle')}</h2>
                </div>
                <p className="al-label mt-1">{t('ui.coffeeSubtitle')}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('ui.close')}
                className="rounded-md p-1.5 text-[#B8C7DC] transition hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {qrUrl ? (
              <div className="mt-4 grid items-center gap-5 sm:grid-cols-[200px_1fr]">
                <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt={t('ui.coffeeTitle')}
                    className="mx-auto h-44 w-44 rounded-md bg-white p-1.5 object-contain"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2 rounded-lg border border-[#1E6F8C]/40 bg-[#0B1320]/80 px-3 py-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#38A3C7]" />
                    <p className="al-label text-[#F1ECE1]/90">{t('ui.coffeeGreeting')}</p>
                  </div>

                  <div>
                    <span className="al-label mb-1.5 block">{t('ui.coffeeAmountLabel')}</span>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setSelectedAmount(amt)}
                          className={
                            selectedAmount === amt
                              ? 'al-label rounded-md border border-[#F3D35E] bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320]'
                              : 'al-label rounded-md border border-[#33486B] bg-[#0B1320] px-3 py-1 text-[#F1ECE1] hover:border-[#E6C24A] hover:text-[#E6C24A]'
                          }
                        >
                          {amt.toLocaleString('vi-VN')}đ
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="al-label space-y-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                    <p>
                      {t('ui.coffeeBank')}: <span className="font-medium text-[#F1ECE1]">{bankId}</span>
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p>
                        {t('ui.coffeeAccount')}: <span className="font-mono font-medium text-[#F1ECE1]">{accountNo}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => copyValue(accountNo, 'acc')}
                        className="inline-flex items-center gap-1 rounded border border-[#33486B] bg-[#131D2E] px-2 py-0.5 text-[11px] font-medium text-[#E6C24A] hover:border-[#E6C24A]"
                      >
                        {copiedField === 'acc' ? (
                          <>
                            <Check className="h-3 w-3" />
                            {t('ui.coffeeCopied')}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('ui.coffeeCopyAcc')}
                          </>
                        )}
                      </button>
                    </div>
                    {accountName && (
                      <p>
                        {t('ui.coffeeOwner')}: <span className="font-medium text-[#F1ECE1]">{accountName}</span>
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <p className="font-medium text-[#E6C24A]">
                        {t('ui.coffeeNote').replace('Ung ho Aurelia Lyceum', MEMO_TEXT)}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyValue(MEMO_TEXT, 'memo')}
                        className="inline-flex items-center gap-1 rounded border border-[#33486B] bg-[#131D2E] px-2 py-0.5 text-[11px] font-medium text-[#E6C24A] hover:border-[#E6C24A]"
                      >
                        {copiedField === 'memo' ? (
                          <>
                            <Check className="h-3 w-3" />
                            {t('ui.coffeeCopied')}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t('ui.coffeeCopyNote')}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="al-body py-8 text-center text-[#B8C7DC]">{t('ui.coffeeMissing')}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
`
);

// ============================================================================
// 3. THEM NUT DONG (X) CHO THE DANG NHAP AUTHFORM.TSX
// ============================================================================
writeUtf8(
    'src/components/auth/AuthForm.tsx',
    `'use client';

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
            emailRedirectTo: \`\${window.location.origin}/auth/callback?next=\${encodeURIComponent(nextPath)}\`,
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
          redirectTo: \`\${window.location.origin}/auth/callback?next=\${encodeURIComponent(nextPath)}\`,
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
`
);

console.log('\n=== DA SUA DONG BO CASCADE MAU VANG, MODAL QR 2 COT & NUT X TRANG LOGIN ===');