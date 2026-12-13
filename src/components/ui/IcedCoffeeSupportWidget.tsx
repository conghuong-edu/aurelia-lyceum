'use client';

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
    ? `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?amount=${encodeURIComponent(String(selectedAmount))}&addInfo=${encodeURIComponent(MEMO_TEXT)}&accountName=${encodeURIComponent(accountName)}`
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
