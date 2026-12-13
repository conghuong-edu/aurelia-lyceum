'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Coins,
  Copy,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  buildReceiptNumber,
  findReusablePendingOrder,
  getCurrentTimestampMs,
  getTaxComplianceDisplay,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';
import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  STAR_DAILY_EARN_CAP,
  STAR_EARN_RULES,
  STAR_SPEND_RULES,
  STAR_WELCOME_BONUS,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';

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
  const [copiedCode, setCopiedCode] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Community Free Mode default unless NEXT_PUBLIC_ENABLE_LIVE_BILLING === 'true'
  const liveBillingEnvEnabled = process.env.NEXT_PUBLIC_ENABLE_LIVE_BILLING === 'true';
  const [adminTestCheckout, setAdminTestCheckout] = useState(false);
  const [previewRole, setPreviewRole] = useState<EffectivePreviewRole>('admin');
  const [clientNowMs, setClientNowMs] = useState<number>(0);

  useEffect(() => {
    const syncClient = () => {
      setClientNowMs(getCurrentTimestampMs());
      if (!isAdmin) return;
      try {
        const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
        if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
          setPreviewRole(saved);
        }
      } catch {
        // Ignore storage errors
      }
    };
    const timer = window.setTimeout(syncClient, 0);
    if (!isAdmin) {
      return () => window.clearTimeout(timer);
    }
    const handler = (e: Event) => {
      const next = (e as CustomEvent<EffectivePreviewRole>).detail;
      if (next === 'student' || next === 'teacher' || next === 'admin') {
        setPreviewRole(next);
      }
    };
    window.addEventListener(ROLE_PREVIEW_EVENT, handler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ROLE_PREVIEW_EVENT, handler);
    };
  }, [isAdmin]);

  useEffect(() => {
    if (!activeOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveOrder(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeOrder]);

  const effectiveIsAdmin = isAdmin && previewRole === 'admin';
  const isStudentPreview = isAdmin && previewRole === 'student';
  const canCreateCheckout = liveBillingEnvEnabled || (effectiveIsAdmin && adminTestCheckout);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';

  const handleCopyOrderCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCreateOrder = async (plan: ServicePlanItem) => {
    if (busyPlan) return;
    setNotice(null);

    // Client-side idempotency: reuse any recent pending order for the same plan (15-min window)
    const reusable = findReusablePendingOrder(transactions, plan.id, plan.code, getCurrentTimestampMs(), 15);
    if (reusable) {
      setActiveOrder(reusable);
      setNotice(
        'Đang mở lại mã VietQR của đơn chờ ' +
          reusable.provider_tx_id +
          ' (tránh tạo trùng đơn thanh toán).'
      );
      return;
    }

    setBusyPlan(plan.code);
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCode: plan.code,
          invoiceRequested,
          buyerTaxCode: invoiceRequested ? buyerTaxCode.trim() : null,
        }),
      });
      const json = (await res.json()) as {
        transaction?: PaymentTransactionItem;
        error?: string;
      };
      if (!res.ok || !json.transaction) {
        setNotice(json.error || 'Không thể tạo đơn thanh toán.');
        return;
      }
      const created: PaymentTransactionItem = {
        ...json.transaction,
        plan_code: json.transaction.plan_code ?? plan.code,
      };
      setActiveOrder(created);
      setTransactions((prev) => [created, ...prev]);
      setClientNowMs(getCurrentTimestampMs());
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
          content: 'TT DICH VU ' + tx.provider_tx_id,
        }),
      });
      const json = (await res.json()) as {
        reconciled?: boolean;
        receiptNo?: string;
        creditsGranted?: number;
        error?: string;
      };
      if (!res.ok || !json.reconciled) {
        setNotice(json.error || 'Đối soát chưa thực hiện.');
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
            id: 'live-' + (prev.length + 1),
            user_id: tx.user_id,
            delta: granted,
            reason: 'plan_purchase',
            ref_id: tx.id,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      setActiveOrder(null);
      setNotice('Đã đối soát biên lai ' + json.receiptNo + ' (+' + granted + ' Sao/Credits).');
    } finally {
      setConfirmBusy(false);
    }
  };

  const orderQrUrl =
    activeOrder && accountNo
      ? 'https://img.vietqr.io/image/' +
        encodeURIComponent(bankId) +
        '-' +
        encodeURIComponent(accountNo) +
        '-compact2.png?amount=' +
        activeOrder.amount_vnd +
        '&addInfo=' +
        encodeURIComponent(activeOrder.provider_tx_id) +
        '&accountName=' +
        encodeURIComponent(accountName)
      : '';

  const displayStars = balance > 0 ? balance : STAR_WELCOME_BONUS;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2E4161] bg-[#131D2E] px-5 py-3.5">
        <div>
          <h1 className="al-heading text-[#E6C24A]">
            {isStudentPreview ? 'Ví Sao Học tập & Chính sách Cộng đồng' : t('billing8.title')}
          </h1>
          <p className="al-label mt-0.5 text-[#C7D4E6]">
            {isStudentPreview
              ? 'Toàn bộ Cây Tri thức mở miễn phí 100% — Học tích Sao để đổi tiện ích Gia sư & Chấm tự luận AI.'
              : t('billing8.subtitle')}
          </p>
        </div>

        {!isGuest && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.currentTier')}</div>
              <div className="font-bold uppercase text-[#38A3C7]">
                {isStudentPreview ? 'Học sinh' : currentTier}
              </div>
            </div>
            <div className="rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">
                {isStudentPreview ? 'Ví Sao hiện có' : t('billing8.creditsBalance')}
              </div>
              <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
                <Star className="h-4 w-4 fill-current" />
                {displayStars.toLocaleString('vi-VN')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legal & Community Compliance Banner (Protects against MoIT penalty before registration) */}
      {!liveBillingEnvEnabled && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/45 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-100">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="space-y-0.5">
              <div className="font-bold text-emerald-300">
                Chế độ Cộng đồng Miễn phí — Tạm đóng thanh toán công khai
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-100/90">
                Cây Tri thức và ngân hàng bài tập đang mở miễn phí 100% phục vụ cộng đồng học sinh.
                Chức năng đặt mua gói dịch vụ trực tuyến tạm đóng để hoàn tất thủ tục pháp lý (Thông
                báo Website TMĐT với Bộ Công Thương &amp; cấu hình hóa đơn điện tử chuẩn Nghị định
                68/2026, 141/2026).
              </p>
            </div>
          </div>

          {effectiveIsAdmin && (
            <button
              type="button"
              onClick={() => setAdminTestCheckout((v) => !v)}
              className={
                'shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ' +
                (adminTestCheckout
                  ? 'border-amber-400 bg-amber-400 text-[#0B1320]'
                  : 'border-emerald-400/60 bg-[#0B1320] text-emerald-200 hover:border-emerald-300')
              }
            >
              {adminTestCheckout
                ? 'Đang bật Kiểm thử VietQR (Admin)'
                : 'Bật Kiểm thử VietQR (chỉ Admin)'}
            </button>
          )}
        </div>
      )}

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Transparent 1-Way Star Economy Guide (Always First & Welcoming for Students) */}
      <section className="grid gap-4 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 lg:grid-cols-2">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-4 w-4" />
            <span>Học Cây Tri thức — Tích Sao miễn phí (tối đa {STAR_DAILY_EARN_CAP} Sao/ngày)</span>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Tài khoản mới nhận sẵn <strong className="text-[#E6C24A]">{STAR_WELCOME_BONUS} Sao</strong>{' '}
            khởi đầu. Ví Sao là sổ cái một chiều (không quy đổi ngược ra tiền mặt), thưởng trực tiếp
            khi bạn hoàn thành chặng học thật:
          </p>
          <div className="space-y-1.5">
            {STAR_EARN_RULES.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{r.actionVi}</div>
                  <div className="text-[11px] text-[#94A3B8]">{r.noteVi}</div>
                </div>
                <span className="shrink-0 font-mono font-bold text-emerald-300">+{r.delta} ★</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
            <Coins className="h-4 w-4" />
            <span>Dùng Sao đổi tiện ích AI &amp; Lộ trình 3 Vai trò minh bạch</span>
          </div>
          <div className="space-y-1.5">
            {STAR_SPEND_RULES.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-white">{r.actionVi}</div>
                  <div className="text-[11px] text-[#94A3B8]">{r.noteVi}</div>
                </div>
                <span className="shrink-0 font-mono font-bold text-amber-300">{r.delta} ★</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#E6C24A]/30 bg-[#0B1320] p-3 text-[11px] leading-relaxed text-[#CBD5E1]">
            <strong className="text-[#E6C24A]">3 Vai trò rõ ràng:</strong> (1) <strong>Học sinh</strong>{' '}
            học miễn phí 100% Cây Tri thức &amp; tích Sao; (2) <strong>Giáo viên</strong> dùng gói công
            cụ phần mềm Xưởng Khảo thí (OCR LaTeX, lưu kho câu hỏi, ma trận đề); (3){' '}
            <strong>Giảng viên mở Workshop</strong> (Giai đoạn 2, xác minh bằng cấp sư phạm &amp;
            tuân thủ Thông tư 29).
          </div>
        </div>
      </section>

      {/* Plans & Checkout Section (Hidden in Student Preview unless live billing enabled) */}
      {!isStudentPreview && (
        <>
          {!isGuest && canCreateCheckout && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#24324A] bg-[#131D2E] px-4 py-2.5">
              <label className="al-label flex cursor-pointer items-center gap-2 text-[#F1ECE1]">
                <input
                  type="checkbox"
                  checked={invoiceRequested}
                  onChange={(e) => setInvoiceRequested(e.target.checked)}
                  className="h-4 w-4 accent-[#E6C24A]"
                />
                <span>Yêu cầu xuất hóa đơn điện tử</span>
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
              const isBusy = busyPlan === plan.code;
              const existingPending =
                clientNowMs > 0
                  ? findReusablePendingOrder(transactions, plan.id, plan.code, clientNowMs, 15)
                  : null;

              return (
                <article
                  key={plan.code}
                  className="flex flex-col justify-between space-y-4 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5"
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
                      {canCreateCheckout
                        ? plan.price_vnd.toLocaleString('vi-VN') + 'đ'
                        : 'Dự kiến · Đang mở miễn phí'}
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

                  {!canCreateCheckout ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] py-2 text-xs font-semibold text-[#94A3B8]">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Tạm đóng chờ xác nhận Bộ Công Thương</span>
                    </div>
                  ) : isGuest ? (
                    <Link
                      href="/login?next=/billing"
                      className="al-label block w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] py-2 text-center font-semibold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                    >
                      {t('ui.login')}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={busyPlan !== null}
                      onClick={() => handleCreateOrder(plan)}
                      className="al-label inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E6C24A] py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>{t('billing8.creatingOrder')}</span>
                        </>
                      ) : existingPending ? (
                        <>
                          <QrCode className="h-4 w-4" />
                          <span>Mở lại mã VietQR đơn chờ</span>
                        </>
                      ) : (
                        <span>{t('billing8.selectPlanBtn')}</span>
                      )}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* VietQR Modal (Centered Popup — Immediate Visual Feedback, Prevents Double Clicks) */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setActiveOrder(null)}
        >
          <div
            className="relative w-full max-w-lg space-y-4 rounded-2xl border border-[#E6C24A]/60 bg-[#131D2E] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <div>
                <h3 className="text-base font-bold text-[#E6C24A]">
                  {t('billing8.orderReadyTitle')}
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Quét mã VietQR bằng ứng dụng ngân hàng — hiệu lực trong 15 phút.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="rounded-lg border border-[#24324A] bg-[#0B1320] p-1.5 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid items-center gap-4 sm:grid-cols-[190px_1fr]">
              <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-2.5 text-center">
                {orderQrUrl ? (
                  <img
                    src={orderQrUrl}
                    alt={activeOrder.provider_tx_id}
                    className="mx-auto h-44 w-44 rounded bg-white object-contain p-1.5"
                  />
                ) : (
                  <p className="al-label py-12">VietQR</p>
                )}
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">{t('billing8.orderCodeLabel')}</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-white">
                      {activeOrder.provider_tx_id}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyOrderCode(activeOrder.provider_tx_id)}
                      className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#131D2E] px-2 py-0.5 text-[10px] font-semibold text-[#E6C24A]"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5">
                  <div className="text-[10px] text-[#94A3B8]">{t('billing8.amountLabel')}</div>
                  <div className="mt-0.5 text-lg font-bold text-[#E6C24A]">
                    {activeOrder.amount_vnd.toLocaleString('vi-VN')}đ
                  </div>
                </div>

                {effectiveIsAdmin && (
                  <button
                    type="button"
                    disabled={confirmBusy}
                    onClick={() => handleSimulateWebhook(activeOrder)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{confirmBusy ? 'Đang đối soát...' : t('billing8.demoConfirmBtn')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="al-label flex items-center gap-2 rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2.5 text-[#C7D4E6]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#E6C24A]" />
        <span>{t('billing8.separateCoffeeNote')}</span>
      </div>

      {/* Receipt History (Hardcoded 7% Tax Removed -> 2026 Compliance Display + Reopen Pending QR) */}
      {!isGuest && (
        <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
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
              <table className="w-full min-w-[560px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">Chế độ kê khai</th>
                    <th className="py-2">{t('billing8.colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {transactions.map((tx) => {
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
                        <td className="py-2 pr-3 text-[11px] text-[#CBD5E1]">
                          {getTaxComplianceDisplay(tx)}
                        </td>
                        <td className="py-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={
                                tx.status === 'paid'
                                  ? 'rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[11px] text-emerald-300'
                                  : 'rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300'
                              }
                            >
                              {tx.status}
                            </span>
                            {tx.status === 'pending' && canCreateCheckout && (
                              <button
                                type="button"
                                onClick={() => setActiveOrder(tx)}
                                className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#0B1320] px-2 py-0.5 text-[10px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
                              >
                                <QrCode className="h-3 w-3" />
                                <span>Mở QR</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className="space-y-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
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
                      {row.delta >= 0 ? '+' + row.delta : row.delta}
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
