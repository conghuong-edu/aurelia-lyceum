import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  buildReceiptNumber,
  evaluateWebhookReconciliation,
  inferTierFromPlanCode,
} from '@/modules/billing';

const webhookSchema = z.object({
  providerTxId: z.string().min(4).max(64),
  transferAmount: z.number().int().positive(),
  content: z.string().min(4).max(500),
});

export async function POST(request: Request) {
  const configuredSecret = process.env.SEPAY_WEBHOOK_SECRET || '';
  const authHeader = request.headers.get('authorization') || '';
  const secretMatched =
    Boolean(configuredSecret) &&
    (authHeader === `Apikey ${configuredSecret}` || authHeader === `Bearer ${configuredSecret}`);

  const session = await getServerSession();
  const isAdminManual = session.role === 'admin';
  if (!secretMatched && !isAdminManual) {
    return NextResponse.json({ error: 'Unauthorized webhook caller.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: tx } = await supabase
    .from('payment_transactions')
    .select('id, user_id, plan_id, provider_tx_id, amount_vnd, status, paid_at, created_at')
    .eq('provider_tx_id', parsed.data.providerTxId)
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ error: 'Payment transaction not found.' }, { status: 404 });
  }

  const decision = evaluateWebhookReconciliation(
    { status: tx.status, amount_vnd: tx.amount_vnd, provider_tx_id: tx.provider_tx_id },
    parsed.data.transferAmount,
    parsed.data.content
  );

  if (!decision.shouldCredit) {
    return NextResponse.json({
      reconciled: false,
      reason: decision.reason,
      providerTxId: tx.provider_tx_id,
    });
  }

  const nowIso = new Date().toISOString();
  const receiptNo = buildReceiptNumber(tx.provider_tx_id, nowIso);

  const { error: updErr } = await supabase
    .from('payment_transactions')
    .update({ status: 'paid', paid_at: nowIso })
    .eq('id', tx.id)
    .eq('status', 'pending');

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  const { data: plan } = await supabase
    .from('service_plans')
    .select('code, credits_granted')
    .eq('id', tx.plan_id)
    .maybeSingle();

  const creditsGranted = Number(plan?.credits_granted ?? 0);
  if (creditsGranted > 0) {
    await supabase.from('user_credits_ledger').insert({
      user_id: tx.user_id,
      delta: creditsGranted,
      reason: 'plan_purchase',
      ref_id: tx.id,
    });
  }

  const upgradedTier = plan?.code ? inferTierFromPlanCode(plan.code) : null;
  if (upgradedTier) {
    await supabase
      .from('profiles')
      .update({ membership_tier: upgradedTier })
      .eq('id', tx.user_id);
  }

  return NextResponse.json({
    reconciled: true,
    receiptNo,
    providerTxId: tx.provider_tx_id,
    creditsGranted,
    upgradedTier,
  });
}
