import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import {
  OlympusDashboardClient,
  type OlympusModLogRow,
  type OlympusPendingThread,
  type OlympusProfileRow,
} from '@/components/olympus/OlympusDashboardClient';
import type {
  OlympusCacheRow,
  OlympusSystemPromptRow,
} from '@/components/olympus/OlympusAi8Panel';
import type { PaymentTransactionItem } from '@/modules/billing';
import {
  DEFAULT_SYSTEM_PROMPTS,
  decryptByokKey,
  maskApiKey,
  type AiIntent,
  type ByokConfigSafe,
  type ByokProvider,
  type RawAiUsageLogRow,
} from '@/modules/ai-orchestrator';

function pickAuthorLabel(profRaw: unknown): string {
  const row = Array.isArray(profRaw) ? profRaw[0] : profRaw;
  if (!row || typeof row !== 'object') return 'Học giả Lyceum';
  const p = row as { display_name?: string; alias_code?: string | null; is_under_16?: boolean };
  if (p.is_under_16 && p.alias_code) return p.alias_code;
  return p.display_name || 'Học giả Lyceum';
}

async function OlympusContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'olympus') || !session.profile) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [
    uRes,
    fRes,
    cRes,
    profList,
    txList,
    modLogList,
    planRes,
    aiLogRes,
    aiCacheRes,
    byokRes,
    promptRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('forum_threads')
      .select(
        'id, title, content_md, moderation_status, profiles(display_name, alias_code, is_under_16)'
      )
      .eq('moderation_status', 'pending')
      .order('created_at', { ascending: false })
      .limit(30),
    supabase.from('user_consents').select('id', { count: 'exact', head: true }),
    supabase
      .from('profiles')
      .select('id, display_name, role, membership_tier, is_under_16')
      .limit(50),
    supabase
      .from('payment_transactions')
      .select(
        'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('moderation_logs')
      .select('id, target_type, action, reason, created_at')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase.from('service_plans').select('id, code'),
    supabase
      .from('ai_usage_logs')
      .select(
        'id, user_id, layer_route, model_used, tokens_in, tokens_out, latency_ms, guardrail_passed, eval_score, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(40),
    supabase
      .from('ai_semantic_cache')
      .select('id, prompt_hash, task_type, hit_count, expires_at')
      .order('hit_count', { ascending: false })
      .limit(20),
    supabase
      .from('user_ai_configs')
      .select('provider, encrypted_api_key, default_model, monthly_budget_cap, updated_at')
      .eq('user_id', session.profile.id)
      .maybeSingle(),
    supabase
      .from('ai_system_prompts')
      .select('task_type, version, prompt_vi, prompt_en')
      .order('task_type', { ascending: true }),
  ]);

  const planCodeById = new Map((planRes.data ?? []).map((p) => [p.id, p.code]));

  const pendingThreads: OlympusPendingThread[] = (fRes.data ?? []).map((row) => ({
    id: row.id,
    author_label: pickAuthorLabel(row.profiles),
    title: row.title,
    content_md: row.content_md,
    moderation_status: row.moderation_status,
  }));

  const transactions: PaymentTransactionItem[] = (txList.data ?? []).map((row) => ({
    ...(row as PaymentTransactionItem),
    plan_code: planCodeById.get(row.plan_id) ?? row.plan_id.slice(0, 8),
  }));

  let byokConfig: ByokConfigSafe | null = null;
  if (byokRes.data?.encrypted_api_key) {
    let masked = '••••••••';
    try {
      masked = maskApiKey(decryptByokKey(byokRes.data.encrypted_api_key));
    } catch {
      masked = '••••••••';
    }
    byokConfig = {
      provider: byokRes.data.provider as ByokProvider,
      defaultModel: byokRes.data.default_model,
      monthlyBudgetCap: Number(byokRes.data.monthly_budget_cap ?? 0),
      maskedKey: masked,
      hasKey: true,
      updatedAt: byokRes.data.updated_at,
    };
  }

  const dbPrompts = (promptRes.data ?? []) as OlympusSystemPromptRow[];
  const systemPrompts: OlympusSystemPromptRow[] =
    dbPrompts.length > 0
      ? dbPrompts
      : (Object.keys(DEFAULT_SYSTEM_PROMPTS) as AiIntent[]).map((key) => ({
          task_type: key,
          version: DEFAULT_SYSTEM_PROMPTS[key].version,
          prompt_vi: DEFAULT_SYSTEM_PROMPTS[key].promptVi,
          prompt_en: DEFAULT_SYSTEM_PROMPTS[key].promptEn,
        }));

  return (
    <OlympusDashboardClient
      counts={{
        users: uRes.count ?? 0,
        pendingThreads: pendingThreads.length,
        payments: transactions.length,
        consents: cRes.count ?? 0,
      }}
      pendingThreads={pendingThreads}
      modLogs={(modLogList.data ?? []) as OlympusModLogRow[]}
      profiles={(profList.data ?? []) as OlympusProfileRow[]}
      transactions={transactions}
      aiLogs={(aiLogRes.data ?? []) as RawAiUsageLogRow[]}
      aiCache={(aiCacheRes.data ?? []) as OlympusCacheRow[]}
      byokConfig={byokConfig}
      systemPrompts={systemPrompts}
    />
  );
}

export default function OlympusPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <OlympusContent />
    </Suspense>
  );
}
