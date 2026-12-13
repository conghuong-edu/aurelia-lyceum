import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { decryptByokKey, encryptByokKey, maskApiKey } from '@/modules/ai-orchestrator';

const saveByokSchema = z.object({
  provider: z.enum(['gemini', 'openai', 'anthropic']),
  apiKey: z.string().min(8).max(300).optional(),
  defaultModel: z.string().min(2).max(80),
  monthlyBudgetCap: z.number().min(0).max(5000),
});

export async function GET() {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('user_ai_configs')
    .select('provider, encrypted_api_key, default_model, monthly_budget_cap, updated_at')
    .eq('user_id', session.profile.id)
    .maybeSingle();

  if (!data) {
    return NextResponse.json({ config: null });
  }

  let maskedKey = '••••••••';
  try {
    maskedKey = maskApiKey(decryptByokKey(data.encrypted_api_key));
  } catch {
    maskedKey = '••••••••';
  }

  return NextResponse.json({
    config: {
      provider: data.provider,
      defaultModel: data.default_model,
      monthlyBudgetCap: Number(data.monthly_budget_cap ?? 0),
      maskedKey,
      hasKey: true,
      updatedAt: data.updated_at,
    },
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = saveByokSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid BYOK payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('user_ai_configs')
    .select('encrypted_api_key')
    .eq('user_id', session.profile.id)
    .maybeSingle();

  let encryptedKey = existing?.encrypted_api_key ?? '';
  let maskedKey = '••••••••';

  if (parsed.data.apiKey) {
    encryptedKey = encryptByokKey(parsed.data.apiKey);
    maskedKey = maskApiKey(parsed.data.apiKey);
  } else if (encryptedKey) {
    try {
      maskedKey = maskApiKey(decryptByokKey(encryptedKey));
    } catch {
      maskedKey = '••••••••';
    }
  } else {
    return NextResponse.json({ error: 'API key is required for first-time setup.' }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('user_ai_configs').upsert(
    {
      user_id: session.profile.id,
      provider: parsed.data.provider,
      encrypted_api_key: encryptedKey,
      default_model: parsed.data.defaultModel,
      monthly_budget_cap: parsed.data.monthlyBudgetCap,
      updated_at: nowIso,
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    config: {
      provider: parsed.data.provider,
      defaultModel: parsed.data.defaultModel,
      monthlyBudgetCap: parsed.data.monthlyBudgetCap,
      maskedKey,
      hasKey: true,
      updatedAt: nowIso,
    },
  });
}

export async function DELETE() {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const supabase = await createClient();
  await supabase.from('user_ai_configs').delete().eq('user_id', session.profile.id);
  return NextResponse.json({ ok: true });
}
