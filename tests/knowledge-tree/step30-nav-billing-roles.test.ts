import { describe, expect, it } from 'vitest';
import {
  STAR_DAILY_EARN_CAP,
  STAR_EARN_RULES,
  STAR_SPEND_RULES,
  STAR_WELCOME_BONUS,
  getVisibleNavItemsForRole,
  resolveEffectiveRole,
} from '@/modules/auth/role-view-config';
import {
  findReusablePendingOrder,
  getTaxComplianceDisplay,
  type PaymentTransactionItem,
} from '@/modules/billing';

describe('Step 30 — Role-Separated Nav, One-Way Star Economy & Idempotent VietQR', () => {
  it('hides Exam Forge, Billing, and Olympus from Student navigation and puts Knowledge Tree first', () => {
    const studentNav = getVisibleNavItemsForRole('student');
    expect(studentNav.map((n) => n.id)).toEqual([
      'knowledge_tree',
      'realm',
      'journal',
      'agora',
    ]);

    const teacherNav = getVisibleNavItemsForRole('teacher');
    expect(teacherNav.map((n) => n.id)).toContain('lyceum');
    expect(teacherNav.map((n) => n.id)).toContain('billing');
    expect(teacherNav.map((n) => n.id)).not.toContain('olympus');

    const adminNav = getVisibleNavItemsForRole('admin');
    expect(adminNav.map((n) => n.id)).toContain('olympus');
    expect(adminNav.map((n) => n.id)).toContain('billing');
  });

  it('allows only Admin to switch effective preview roles safely', () => {
    expect(resolveEffectiveRole('admin', 'student')).toBe('student');
    expect(resolveEffectiveRole('admin', 'teacher')).toBe('teacher');
    expect(resolveEffectiveRole('student', 'admin')).toBe('student');
    expect(resolveEffectiveRole('teacher', 'admin')).toBe('teacher');
  });

  it('defines balanced one-way Star Economy rules (welcome gift, earn cap, AI spend)', () => {
    expect(STAR_WELCOME_BONUS).toBe(30);
    expect(STAR_DAILY_EARN_CAP).toBe(30);
    expect(STAR_EARN_RULES.every((r) => r.delta > 0)).toBe(true);
    expect(STAR_SPEND_RULES.every((r) => r.delta < 0)).toBe(true);
  });

  it('reuses recent pending VietQR order within 15 minutes to prevent duplicate rows', () => {
    const now = Date.parse('2026-12-13T14:10:00Z');
    const txs: PaymentTransactionItem[] = [
      {
        id: 'tx-old',
        user_id: 'u1',
        plan_id: 'plan-100',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVCCREDIT111111',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T13:30:00Z', // 40 mins ago -> expired
      },
      {
        id: 'tx-fresh',
        user_id: 'u1',
        plan_id: 'plan-100',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVCCREDIT222222',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T14:04:00Z', // 6 mins ago -> reusable
      },
    ];

    const found = findReusablePendingOrder(txs, 'plan-100', 'credits_100', now, 15);
    expect(found?.id).toBe('tx-fresh');

    const otherPlan = findReusablePendingOrder(txs, 'plan-pro', 'educator_pro', now, 15);
    expect(otherPlan).toBeNull();
  });

  it('displays 2026 tax compliance status without hardcoded 7% lump-sum numbers', () => {
    expect(getTaxComplianceDisplay({ status: 'pending', invoice_requested: false })).toBe(
      'Chờ đối soát'
    );
    expect(getTaxComplianceDisplay({ status: 'paid', invoice_requested: true })).toContain('2026');
    expect(getTaxComplianceDisplay({ status: 'paid', invoice_requested: false })).not.toContain(
      '7%'
    );
  });
});
