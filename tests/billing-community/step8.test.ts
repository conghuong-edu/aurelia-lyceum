import { describe, expect, it } from 'vitest';
import {
  buildReceiptNumber,
  buildServiceOrderCode,
  calculateTaxBreakdown,
  canTierPostInRoom,
  computeAppendOnlyBalance,
  evaluateWebhookReconciliation,
  exportTaxCsv,
  inferTierFromPlanCode,
  summarizeTaxRevenue,
  type PaymentTransactionItem,
} from '@/modules/billing';

describe('Aurelia Lyceum — Step 8 (Aligned Real Schema): Billing, Tax, Webhook & Agora RBAC', () => {
  it('enforces Agora room minimum tier (free / member / pro) accurately', () => {
    expect(canTierPostInRoom('free', 'free', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'member', 'student')).toBe(false);
    expect(canTierPostInRoom('member', 'member', 'student')).toBe(true);
    expect(canTierPostInRoom('pro', 'member', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'teacher')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'admin')).toBe(true);
    expect(inferTierFromPlanCode('scholar_member')).toBe('member');
    expect(inferTierFromPlanCode('educator_pro')).toBe('pro');
    expect(inferTierFromPlanCode('credits_100')).toBeNull();
  });

  it('calculates 7% digital service tax breakdown accurately', () => {
    const res = calculateTaxBreakdown(100000, 7);
    expect(res.grossVnd).toBe(100000);
    expect(res.taxVnd).toBe(7000);
    expect(res.netVnd).toBe(93000);
  });

  it('builds deterministic service provider_tx_id distinct from voluntary coffee memo', () => {
    const code = buildServiceOrderCode('educator_pro', 'a1b2c3');
    expect(code.startsWith('ALSVC')).toBe(true);
    expect(code).not.toContain('Ung ho');
    expect(buildReceiptNumber(code, '2026-12-13T00:00:00Z')).toMatch(/^AL-202612-/);
  });

  it('prevents double-crediting on duplicate webhooks (idempotency)', () => {
    const paidTx = { status: 'paid' as const, amount_vnd: 129000, provider_tx_id: 'ALSVCMEM123456' };
    const dup = evaluateWebhookReconciliation(paidTx, 129000, 'ALSVCMEM123456');
    expect(dup.shouldCredit).toBe(false);
    expect(dup.reason).toBe('already_paid_idempotent');
  });

  it('rejects underpaid or mismatched webhook transfers', () => {
    const pendingTx = { status: 'pending' as const, amount_vnd: 129000, provider_tx_id: 'ALSVCMEM123456' };
    expect(evaluateWebhookReconciliation(pendingTx, 100000, 'ALSVCMEM123456').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'WRONG_MEMO').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'CK ALSVCMEM123456').shouldCredit).toBe(true);
  });

  it('computes append-only credits ledger balance accurately', () => {
    expect(computeAppendOnlyBalance([100, 300, -50, -25])).toBe(325);
  });

  it('summarizes paid revenue, tax provision, and invoice requests excluding pending rows', () => {
    const txs: PaymentTransactionItem[] = [
      {
        id: '1',
        user_id: 'u1',
        plan_id: 'p1',
        plan_code: 'scholar_member',
        provider_tx_id: 'ALSVC1',
        amount_vnd: 100000,
        vat_included: true,
        invoice_requested: true,
        buyer_tax_code: '0312345678',
        status: 'paid',
        paid_at: '2026-12-13T01:00:00Z',
        created_at: '2026-12-13T00:00:00Z',
      },
      {
        id: '2',
        user_id: 'u2',
        plan_id: 'p2',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVC2',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T00:10:00Z',
      },
    ];
    const summary = summarizeTaxRevenue(txs);
    expect(summary.paidCount).toBe(1);
    expect(summary.pendingCount).toBe(1);
    expect(summary.invoiceRequestedCount).toBe(1);
    expect(summary.grossPaidVnd).toBe(100000);
    expect(summary.totalTaxVnd).toBe(7000);
    expect(summary.netRevenueVnd).toBe(93000);
    expect(summary.byMonth[0].month).toBe('2026-12');
  });

  it('exports valid CSV rows with buyer_tax_code for paid transactions only', () => {
    const csv = exportTaxCsv([
      {
        id: '1',
        user_id: 'u1',
        plan_id: 'p3',
        plan_code: 'educator_pro',
        provider_tx_id: 'ALSVCPRO99',
        amount_vnd: 299000,
        vat_included: true,
        invoice_requested: true,
        buyer_tax_code: '0312345678',
        status: 'paid',
        paid_at: '2026-12-13T02:00:00Z',
        created_at: '2026-12-13T01:55:00Z',
      },
    ]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('buyer_tax_code');
    expect(lines[1]).toContain('ALSVCPRO99');
    expect(lines[1]).toContain('0312345678');
  });
});
