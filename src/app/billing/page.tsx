import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { BillingPortalClient } from '@/components/billing/BillingPortalClient';
import {
  computeAppendOnlyBalance,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';

async function BillingContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  const { data: planRows } = await supabase
    .from('service_plans')
    .select(
      'id, code, name_vi, name_en, price_vnd, credits_granted, duration_days, features_vi, features_en, is_active'
    )
    .eq('is_active', true)
    .order('price_vnd', { ascending: true });

  const plans: ServicePlanItem[] = (planRows ?? []).map((p) => ({
    id: p.id,
    code: p.code,
    name_vi: p.name_vi,
    name_en: p.name_en,
    price_vnd: Number(p.price_vnd),
    credits_granted: Number(p.credits_granted),
    duration_days: Number(p.duration_days),
    features_vi: Array.isArray(p.features_vi) ? (p.features_vi as string[]) : [],
    features_en: Array.isArray(p.features_en) ? (p.features_en as string[]) : [],
  }));

  const planCodeById = new Map(plans.map((p) => [p.id, p.code]));
  let transactions: PaymentTransactionItem[] = [];
  let ledger: CreditsLedgerEntry[] = [];

  if (!session.isGuest && session.profile) {
    const [txRes, ledRes] = await Promise.all([
      supabase
        .from('payment_transactions')
        .select(
          'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
        )
        .eq('user_id', session.profile.id)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('user_credits_ledger')
        .select('id, user_id, delta, reason, ref_id, created_at')
        .eq('user_id', session.profile.id)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    transactions = (txRes.data ?? []).map((row) => ({
      ...(row as PaymentTransactionItem),
      plan_code: planCodeById.get(row.plan_id) ?? row.plan_id.slice(0, 8),
    }));
    ledger = (ledRes.data ?? []) as CreditsLedgerEntry[];
  }

  const balance = computeAppendOnlyBalance(ledger.map((r) => Number(r.delta ?? 0)));

  return (
    <BillingPortalClient
      isGuest={session.isGuest}
      isAdmin={session.role === 'admin'}
      currentTier={session.profile?.membership_tier ?? 'free'}
      creditsBalance={balance}
      plans={plans}
      transactions={transactions}
      ledger={ledger}
    />
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <BillingContent />
    </Suspense>
  );
}
