import type {
  MembershipTier,
  PaymentTransactionItem,
  TaxSummaryReport,
} from './types';

const TIER_RANK: Record<MembershipTier, number> = {
  free: 0,
  member: 1,
  pro: 2,
};

export function inferTierFromPlanCode(planCode: string): MembershipTier | null {
  const lower = planCode.toLowerCase();
  if (lower.includes('pro')) return 'pro';
  if (lower.includes('member')) return 'member';
  return null;
}

export function canTierPostInRoom(
  userTier: string | null | undefined,
  minTierRequired: string | null | undefined,
  role?: string | null
): boolean {
  if (role === 'admin' || role === 'teacher') return true;
  const u: MembershipTier =
    userTier === 'pro' || userTier === 'member' ? userTier : 'free';
  const req: MembershipTier =
    minTierRequired === 'pro' || minTierRequired === 'member'
      ? minTierRequired
      : 'free';
  return TIER_RANK[u] >= TIER_RANK[req];
}

/**
 * Tinh thue GTGT + TNCN khoan (mac dinh 7% = 5% GTGT + 2% TNCN theo TT 40/2021/TT-BTC)
 */
export function calculateTaxBreakdown(
  grossAmountVnd: number,
  combinedTaxRatePercent = 7
): { grossVnd: number; taxRate: number; taxVnd: number; netVnd: number } {
  const grossVnd = Math.max(0, Math.round(grossAmountVnd));
  const taxRate = Math.max(0, Math.min(30, combinedTaxRatePercent));
  const taxVnd = Math.round((grossVnd * taxRate) / 100);
  const netVnd = grossVnd - taxVnd;
  return { grossVnd, taxRate, taxVnd, netVnd };
}

/**
 * Tao ma doi soat provider_tx_id duy nhat (tach biet hoan toan voi ca phe da)
 */
export function buildServiceOrderCode(planCode: string, seqSeed: string): string {
  const cleanPlan = planCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'PLAN';
  const cleanSeq = seqSeed.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6) || '000001';
  return `ALSVC${cleanPlan}${cleanSeq}`;
}

export function buildReceiptNumber(providerTxId: string, isoDate: string): string {
  const ym = isoDate.slice(0, 7).replace('-', '');
  const tail = providerTxId.slice(-6).toUpperCase();
  return `AL-${ym}-${tail}`;
}

export function computeAppendOnlyBalance(deltas: number[]): number {
  return deltas.reduce((acc, d) => acc + d, 0);
}

export function evaluateWebhookReconciliation(
  tx: Pick<PaymentTransactionItem, 'status' | 'amount_vnd' | 'provider_tx_id'>,
  incomingAmountVnd: number,
  incomingContent: string
): { shouldCredit: boolean; reason: string } {
  if (tx.status === 'paid') {
    return { shouldCredit: false, reason: 'already_paid_idempotent' };
  }
  if (!tx.provider_tx_id || !incomingContent.toUpperCase().includes(tx.provider_tx_id.toUpperCase())) {
    return { shouldCredit: false, reason: 'order_code_mismatch' };
  }
  if (incomingAmountVnd < tx.amount_vnd) {
    return { shouldCredit: false, reason: 'underpaid_amount' };
  }
  return { shouldCredit: true, reason: 'matched_ok' };
}

export function summarizeTaxRevenue(transactions: PaymentTransactionItem[]): TaxSummaryReport {
  let paidCount = 0;
  let pendingCount = 0;
  let grossPaidVnd = 0;
  let totalTaxVnd = 0;
  let netRevenueVnd = 0;
  let invoiceRequestedCount = 0;

  const monthMap = new Map<
    string,
    { month: string; orders: number; grossVnd: number; taxVnd: number; netVnd: number }
  >();

  for (const tx of transactions) {
    if (tx.status === 'pending') {
      pendingCount += 1;
      continue;
    }
    if (tx.status !== 'paid') continue;

    paidCount += 1;
    if (tx.invoice_requested) invoiceRequestedCount += 1;
    const calc = calculateTaxBreakdown(tx.amount_vnd, 7);

    grossPaidVnd += calc.grossVnd;
    totalTaxVnd += calc.taxVnd;
    netRevenueVnd += calc.netVnd;

    const monthKey = (tx.paid_at || tx.created_at || '2026-01').slice(0, 7);
    const cur = monthMap.get(monthKey) ?? {
      month: monthKey,
      orders: 0,
      grossVnd: 0,
      taxVnd: 0,
      netVnd: 0,
    };
    cur.orders += 1;
    cur.grossVnd += calc.grossVnd;
    cur.taxVnd += calc.taxVnd;
    cur.netVnd += calc.netVnd;
    monthMap.set(monthKey, cur);
  }

  return {
    paidCount,
    pendingCount,
    grossPaidVnd,
    totalTaxVnd,
    netRevenueVnd,
    invoiceRequestedCount,
    byMonth: Array.from(monthMap.values()).sort((a, b) => b.month.localeCompare(a.month)),
  };
}

export function exportTaxCsv(transactions: PaymentTransactionItem[]): string {
  const header = [
    'receipt_no',
    'provider_tx_id',
    'plan_code',
    'status',
    'gross_vnd',
    'vat_included',
    'tax_7pct_vnd',
    'net_revenue_vnd',
    'invoice_requested',
    'buyer_tax_code',
    'paid_at',
  ].join(',');

  const rows = transactions
    .filter((tx) => tx.status === 'paid')
    .map((tx) => {
      const calc = calculateTaxBreakdown(tx.amount_vnd, 7);
      const receiptNo = buildReceiptNumber(tx.provider_tx_id, tx.paid_at || tx.created_at);
      return [
        receiptNo,
        tx.provider_tx_id,
        tx.plan_code ?? tx.plan_id,
        tx.status,
        String(calc.grossVnd),
        tx.vat_included ? 'true' : 'false',
        String(calc.taxVnd),
        String(calc.netVnd),
        tx.invoice_requested ? 'true' : 'false',
        tx.buyer_tax_code ?? '',
        tx.paid_at ?? tx.created_at,
      ].join(',');
    });

  return [header, ...rows].join('\n');
}

/**
 * Prevents duplicate pending VietQR orders when a user clicks the same plan repeatedly
 * within a short window (default 15 minutes).
 */
export function findReusablePendingOrder(
  transactions: PaymentTransactionItem[],
  planId: string,
  planCode: string,
  nowMs: number,
  windowMinutes = 15
): PaymentTransactionItem | null {
  const maxAgeMs = Math.max(1, windowMinutes) * 60 * 1000;
  for (const tx of transactions) {
    if (tx.status !== 'pending') continue;
    const samePlan = tx.plan_id === planId || tx.plan_code === planCode;
    if (!samePlan) continue;
    const createdMs = Date.parse(tx.created_at);
    if (!Number.isFinite(createdMs)) return tx;
    if (nowMs - createdMs <= maxAgeMs) {
      return tx;
    }
  }
  return null;
}

/**
 * 2026 Vietnam tax regime label (Decree 68/2026 & Decree 141/2026: no hardcoded 7% lump-sum tax).
 */
export function getTaxComplianceDisplay(
  tx: Pick<PaymentTransactionItem, 'status' | 'invoice_requested'>
): string {
  if (tx.status !== 'paid') return 'Chờ đối soát';
  return tx.invoice_requested ? 'Xuất HĐĐT (2026)' : 'Kê khai theo pháp nhân 2026';
}

export function getCurrentTimestampMs(): number {
  return Date.now();
}
