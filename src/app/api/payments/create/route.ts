import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { buildServiceOrderCode } from '@/modules/billing';

const createOrderSchema = z.object({
  planCode: z.string().min(2).max(60),
  invoiceRequested: z.boolean().default(false),
  buyerTaxCode: z.string().max(30).optional().nullable(),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: plan } = await supabase
    .from('service_plans')
    .select('id, code, name_vi, price_vnd, credits_granted, duration_days')
    .eq('code', parsed.data.planCode)
    .eq('is_active', true)
    .maybeSingle();

  if (!plan || plan.price_vnd <= 0) {
    return NextResponse.json({ error: 'Paid service plan not found.' }, { status: 404 });
  }

  const seq = crypto.randomBytes(3).toString('hex');
  const providerTxId = buildServiceOrderCode(plan.code, seq);

  const { data: tx, error } = await supabase
    .from('payment_transactions')
    .insert({
      user_id: session.profile.id,
      plan_id: plan.id,
      provider_tx_id: providerTxId,
      amount_vnd: plan.price_vnd,
      vat_included: true,
      invoice_requested: parsed.data.invoiceRequested,
      buyer_tax_code: parsed.data.buyerTaxCode?.trim() || null,
      status: 'pending',
    })
    .select(
      'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    transaction: { ...tx, plan_code: plan.code, plan_name_vi: plan.name_vi },
    plan,
  });
}
