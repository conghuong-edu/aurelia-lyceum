import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// 1. Cap nhat tu dien VN/EN cho trang moi ca phe song dong
function mergeDict(relPath, extraUi) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    current.ui = { ...current.ui, ...extraUi };
    fs.writeFileSync(abs, JSON.stringify(current, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDict('src/i18n/dictionaries/vi.json', {
    coffeeCopyAcc: 'Sao chép STK',
    coffeeCopyNote: 'Sao chép nội dung',
    coffeeCopied: 'Đã sao chép',
    coffeeGreeting: 'Một ly cà phê đá mát lạnh giúp duy trì máy chủ và hoàn thiện các chặng tiếp theo.',
    coffeeAmountLabel: 'Mức mời tham khảo (VND)',
});

mergeDict('src/i18n/dictionaries/en.json', {
    coffeeCopyAcc: 'Copy Account',
    coffeeCopyNote: 'Copy Memo',
    coffeeCopied: 'Copied',
    coffeeGreeting: 'An iced coffee keeps servers running and fuels upcoming academy milestones.',
    coffeeAmountLabel: 'Suggested amount (VND)',
});

// 2. Chinh do tuong phan nut Dang nhap / Dang xuat tren MythosTopBar
writeUtf8(
    'src/components/ui/MythosTopBar.tsx',
    `'use client';

import Link from 'next/link';
import { Box, CloudSun, Globe, Layers, LogIn, LogOut } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { UserRole } from '@/lib/auth/rbac';

interface Props {
  role: UserRole;
  displayName: string | null;
}

export function MythosTopBar({ role, displayName }: Props) {
  const { locale, toggleLocale, renderMode, toggleRenderMode, weather, cycleWeather, t } =
    useAppContext();

  const isGuest = role === 'guest';

  return (
    <header className="sticky top-0 z-30 border-b border-[#24324A] bg-[#0B1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D4AF37] bg-[#131D2E] text-sm font-bold text-[#D4AF37]">
            AL
          </span>
          <div>
            <div className="text-[15px] font-semibold tracking-wider text-[#D4AF37]">
              {t('ui.brandName')}
            </div>
            <div className="al-label text-[12px]">{t('ui.brandTagline')}</div>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-4">
          <Link href="/realm" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navRealm')}
          </Link>
          {(role === 'teacher' || role === 'admin') && (
            <Link href="/lyceum" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
              {t('ui.navLyceum')}
            </Link>
          )}
          <Link href="/journal" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navJournal')}
          </Link>
          <Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navAgora')}
          </Link>
          {role === 'admin' && (
            <Link href="/olympus" className="al-label text-[#D4AF37] hover:underline">
              {t('ui.navOlympus')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleWeather}
            title={t('ui.weatherLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
          >
            <CloudSun className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden lg:inline">{t('mythos.weather_' + weather)}</span>
          </button>

          <button
            type="button"
            onClick={toggleRenderMode}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#1E6F8C]"
          >
            {renderMode === '3d' ? (
              <Box className="h-3.5 w-3.5 text-[#1E6F8C]" />
            ) : (
              <Layers className="h-3.5 w-3.5 text-[#D4AF37]" />
            )}
            <span>{renderMode === '3d' ? t('ui.mode3d') : t('ui.mode2d')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t('ui.langLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#D4AF37] hover:border-[#D4AF37]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale.toUpperCase()}</span>
          </button>

          {isGuest ? (
            <Link
              href="/login"
              className="al-label flex items-center gap-1.5 rounded-md border border-[#D4AF37]/80 bg-[#131D2E] px-3 py-1.5 font-medium text-[#F1ECE1] transition hover:border-[#D4AF37] hover:bg-[#1E6F8C]/25"
            >
              <LogIn className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{t('ui.login')}</span>
            </Link>
          ) : (
            <form action="/auth/signout" method="post" className="flex items-center gap-2">
              <span className="al-label hidden sm:inline text-[#F1ECE1]">
                {displayName} · <span className="text-[#D4AF37]">{t('ui.role_' + role)}</span>
              </span>
              <button
                type="submit"
                title={t('ui.logout')}
                className="al-label flex items-center gap-1.5 rounded-md border border-[#D4AF37]/50 bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#F1ECE1] transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="hidden md:inline">{t('ui.logout')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
`
);

// 3. Icon ly ca phe da gon, khong vong tron + Modal VietQR song dong
writeUtf8(
    'src/components/ui/IcedCoffeeSupportWidget.tsx',
    `'use client';

import { useState } from 'react';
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
        className="fixed right-4 bottom-4 z-40 p-1.5 text-[#D4AF37]/85 transition hover:text-[#F1ECE1]"
      >
        <Coffee className="h-5 w-5 stroke-[1.75]" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#D4AF37]/40 bg-[#131D2E] p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Coffee className="h-5 w-5 text-[#D4AF37] animate-pulse" />
                  <h2 className="al-heading text-[#D4AF37]">{t('ui.coffeeTitle')}</h2>
                </div>
                <p className="al-label mt-1">{t('ui.coffeeSubtitle')}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('ui.close')}
                className="rounded-md p-1 text-[#9FB0C8] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#1E6F8C]/40 bg-[#0B1320]/80 px-3 py-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#1E6F8C]" />
              <p className="al-label text-[#F1ECE1]/90">{t('ui.coffeeGreeting')}</p>
            </div>

            <div className="mt-4">
              <span className="al-label mb-1.5 block">{t('ui.coffeeAmountLabel')}</span>
              <div className="flex flex-wrap gap-2">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setSelectedAmount(amt)}
                    className={
                      selectedAmount === amt
                        ? 'al-label rounded-md border border-[#D4AF37] bg-[#D4AF37]/20 px-3 py-1 font-medium text-[#D4AF37]'
                        : 'al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1 text-[#F1ECE1] hover:border-[#D4AF37]/60'
                    }
                  >
                    {amt.toLocaleString('vi-VN')}đ
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-[#24324A] bg-[#0B1320] p-4 text-center">
              {qrUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrUrl}
                    alt={t('ui.coffeeTitle')}
                    className="mx-auto h-52 w-52 rounded-lg bg-white p-2 object-contain transition duration-300"
                  />
                  <div className="al-label mt-3 space-y-1.5 text-left">
                    <p>
                      {t('ui.coffeeBank')}: <span className="text-[#F1ECE1]">{bankId}</span>
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p>
                        {t('ui.coffeeAccount')}: <span className="font-mono text-[#F1ECE1]">{accountNo}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => copyValue(accountNo, 'acc')}
                        className="inline-flex items-center gap-1 rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 text-[11px] text-[#D4AF37] hover:border-[#D4AF37]"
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
                        {t('ui.coffeeOwner')}: <span className="text-[#F1ECE1]">{accountName}</span>
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <p className="text-[#D4AF37]">
                        {t('ui.coffeeNote').replace('Ung ho Aurelia Lyceum', MEMO_TEXT)}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyValue(MEMO_TEXT, 'memo')}
                        className="inline-flex items-center gap-1 rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 text-[11px] text-[#D4AF37] hover:border-[#D4AF37]"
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
                </>
              ) : (
                <p className="al-body py-6 text-[#9FB0C8]">{t('ui.coffeeMissing')}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
`
);

// 4. Tang dem day cho footer de khong bi che chu goc phai
const footerPath = path.resolve('src/components/ui/MythosFooter.tsx');
if (fs.existsSync(footerPath)) {
    const fSrc = fs.readFileSync(footerPath, 'utf8').replace('py-6', 'py-6 pb-12');
    fs.writeFileSync(footerPath, fSrc, 'utf8');
}

console.log('\n=== DA CAP NHAT DO TUONG PHAN & LY CA PHE DA ===');