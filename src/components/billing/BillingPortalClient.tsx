'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, CheckCircle2, Coins, CreditCard, Receipt, ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  buildReceiptNumber,
  calculateTaxBreakdown,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';

interface Props {
  isGuest: boolean;
  isAdmin: boolean;
  currentTier: string;
  creditsBalance: number;
  plans: ServicePlanItem[];
  transactions: PaymentTransactionItem[];
  ledger: CreditsLedgerEntry[];
}

export function BillingPortalClient({
  isGuest,
  isAdmin,
  currentTier,
  creditsBalance: initialBalance,
  plans,
  transactions: initialTx,
  ledger: initialLedger,
}: Props) {
  const { locale, t } = useAppContext();
  const [balance, setBalance] = useState(initialBalance);
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>(initialTx);
  const [ledger, setLedger] = useState<CreditsLedgerEntry[]>(initialLedger);
  const [activeOrder, setActiveOrder] = useState<PaymentTransactionItem | null>(null);
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [buyerTaxCode, setBuyerTaxCode] = useState('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';

  const handleCreateOrder = async (planCode: string) => {
    setBusyPlan(planCode);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCode,
          invoiceRequested,
          buyerTaxCode: invoiceRequested ? buyerTaxCode.trim() : null,
        }),
      });
      const json = (await res.json()) as {
        transaction?: PaymentTransactionItem;
        error?: string;
      };
      if (!res.ok || !json.transaction) {
        setNotice(json.error || 'Could not create order');
        return;
      }
      setActiveOrder(json.transaction);
      setTransactions((prev) => [json.transaction!, ...prev]);
    } finally {
      setBusyPlan(null);
    }
  };

  const handleSimulateWebhook = async (tx: PaymentTransactionItem) => {
    setConfirmBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerTxId: tx.provider_tx_id,
          transferAmount: tx.amount_vnd,
          content: `TT DICH VU ${tx.provider_tx_id}`,
        }),
      });
      const json = (await res.json()) as {
        reconciled?: boolean;
        receiptNo?: string;
        creditsGranted?: number;
        error?: string;
      };
      if (!res.ok || !json.reconciled) {
        setNotice(json.error || 'Reconciliation skipped');
        return;
      }
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === tx.id ? { ...item, status: 'paid', paid_at: new Date().toISOString() } : item
        )
      );
      const granted = Number(json.creditsGranted ?? 0);
      if (granted > 0) {
        setBalance((b) => b + granted);
        setLedger((prev) => [
          {
            id: `live-${prev.length + 1}`,
            user_id: tx.user_id,
            delta: granted,
            reason: 'plan_purchase',
            ref_id: tx.id,
            created_at: 'just now',
          },
          ...prev,
        ]);
      }
      setActiveOrder(null);
      setNotice(`Đã đối soát biên lai ${json.receiptNo} (+${granted} Credits).`);
    } finally {
      setConfirmBusy(false);
    }
  };

  const orderQrUrl =
    activeOrder && accountNo
      ? `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?amount=${activeOrder.amount_vnd}&addInfo=${encodeURIComponent(activeOrder.provider_tx_id)}&accountName=${encodeURIComponent(accountName)}`
      : '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2E4161] bg-[#131D2E] px-5 py-3.5">
        <div>
          <h1 className="al-heading text-[#E6C24A]">{t('billing8.title')}</h1>
          <p className="al-label mt-0.5 text-[#C7D4E6]">{t('billing8.subtitle')}</p>
        </div>

        {!isGuest && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.currentTier')}</div>
              <div className="font-bold uppercase text-[#38A3C7]">{currentTier}</div>
            </div>
            <div className="rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.creditsBalance')}</div>
              <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
                <Coins className="h-4 w-4" />
                {balance.toLocaleString('vi-VN')}
              </div>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Optional VAT invoice toggle before creating order */}
      {!isGuest && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#24324A] bg-[#131D2E] px-4 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 al-label text-[#F1ECE1]">
            <input
              type="checkbox"
              checked={invoiceRequested}
              onChange={(e) => setInvoiceRequested(e.target.checked)}
              className="h-4 w-4 accent-[#E6C24A]"
            />
            <span>Yêu cầu xuất hóa đơn điện tử (đã gồm VAT)</span>
          </label>
          {invoiceRequested && (
            <input
              type="text"
              value={buyerTaxCode}
              onChange={(e) => setBuyerTaxCode(e.target.value)}
              placeholder="Mã số thuế đơn vị / cá nhân..."
              className="al-label rounded-md border border-[#33486B] bg-[#0B1320] px-3 py-1 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const features = locale === 'vi' ? plan.features_vi : plan.features_en;
          return (
            <article
              key={plan.code}
              className="flex flex-col justify-between rounded-xl border border-[#2E4161] bg-[#131D2E] p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="al-label uppercase tracking-wider text-[#38A3C7]">
                    +{plan.credits_granted} Credits · {plan.duration_days}d
                  </span>
                  <CreditCard className="h-4 w-4 text-[#E6C24A]" />
                </div>
                <h2 className="al-body font-bold text-[#F1ECE1]">
                  {locale === 'vi' ? plan.name_vi : plan.name_en}
                </h2>
                <div className="text-2xl font-bold text-[#E6C24A]">
                  {plan.price_vnd.toLocaleString('vi-VN')}đ
                </div>
                <ul className="space-y-1.5 pt-1">
                  {features.map((f, i) => (
                    <li key={i} className="al-label flex items-start gap-1.5 text-[#C7D4E6]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isGuest ? (
                <Link
                  href="/login?next=/billing"
                  className="al-label block w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] py-2 text-center font-semibold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                >
                  {t('ui.login')}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={busyPlan === plan.code}
                  onClick={() => handleCreateOrder(plan.code)}
                  className="al-label w-full rounded-lg bg-[#E6C24A] py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                >
                  {busyPlan === plan.code
                    ? t('billing8.creatingOrder')
                    : t('billing8.selectPlanBtn')}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {activeOrder && (
        <section className="grid items-center gap-5 rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] p-5 md:grid-cols-[200px_1fr]">
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-center">
            {orderQrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={orderQrUrl}
                alt={activeOrder.provider_tx_id}
                className="mx-auto h-44 w-44 rounded bg-white p-1.5 object-contain"
              />
            ) : (
              <p className="al-label py-12">VietQR</p>
            )}
          </div>
          <div className="space-y-2.5">
            <h3 className="al-body font-bold text-[#E6C24A]">{t('billing8.orderReadyTitle')}</h3>
            <p className="al-label">
              {t('billing8.orderCodeLabel')}:{' '}
              <span className="font-mono font-bold text-[#F1ECE1]">
                {activeOrder.provider_tx_id}
              </span>
            </p>
            <p className="al-label">
              {t('billing8.amountLabel')}:{' '}
              <span className="font-bold text-[#E6C24A]">
                {activeOrder.amount_vnd.toLocaleString('vi-VN')}đ
              </span>
            </p>
            {isAdmin && (
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => handleSimulateWebhook(activeOrder)}
                className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t('billing8.demoConfirmBtn')}
              </button>
            )}
          </div>
        </section>
      )}

      <div className="al-label flex items-center gap-2 rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2.5 text-[#C7D4E6]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#E6C24A]" />
        <span>{t('billing8.separateCoffeeNote')}</span>
      </div>

      {!isGuest && (
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <section className="overflow-x-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">
                {t('billing8.receiptsTitle')}
              </h2>
            </div>
            {transactions.length === 0 ? (
              <p className="al-label">{t('billing8.noReceipts')}</p>
            ) : (
              <table className="w-full min-w-[540px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">{t('billing8.colTax')}</th>
                    <th className="py-2">{t('billing8.colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {transactions.map((tx) => {
                    const tax = calculateTaxBreakdown(tx.amount_vnd, 7);
                    const receipt =
                      tx.status === 'paid'
                        ? buildReceiptNumber(tx.provider_tx_id, tx.paid_at || tx.created_at)
                        : tx.provider_tx_id;
                    return (
                      <tr key={tx.id} className="al-label text-[#F1ECE1]">
                        <td className="py-2 pr-3 font-mono">{receipt}</td>
                        <td className="py-2 pr-3">{tx.plan_code ?? tx.plan_id.slice(0, 8)}</td>
                        <td className="py-2 pr-3 font-semibold text-[#E6C24A]">
                          {tx.amount_vnd.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-2 pr-3">{tax.taxVnd.toLocaleString('vi-VN')}đ</td>
                        <td className="py-2">
                          <span
                            className={
                              tx.status === 'paid'
                                ? 'rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[11px] text-emerald-300'
                                : 'rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300'
                            }
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">{t('billing8.ledgerTitle')}</h2>
            </div>
            {ledger.length === 0 ? (
              <p className="al-label">{t('billing8.noLedger')}</p>
            ) : (
              <div className="space-y-2">
                {ledger.map((row) => (
                  <div
                    key={row.id}
                    className="al-label flex items-center justify-between rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                  >
                    <span className="truncate pr-2 text-[#F1ECE1]">{row.reason}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {row.delta >= 0 ? `+${row.delta}` : row.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
