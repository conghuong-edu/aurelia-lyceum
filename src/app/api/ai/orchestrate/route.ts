import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  buildSemanticPromptHash,
  classifyAiIntent,
  decryptByokKey,
  isCacheEntryFresh,
  runEightLayerAi,
  runInputGuardrail,
  type ByokProvider,
  type RagDocument,
} from '@/modules/ai-orchestrator';

const reqSchema = z.object({
  prompt: z.string().min(2).max(2000),
  locale: z.enum(['vi', 'en']).default('vi'),
  zoneContext: z.enum(['lyceum', 'alexandria', 'atlantis', 'general']).default('general'),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = reqSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid AI prompt payload.' }, { status: 400 });
  }

  const session = await getServerSession();
  const supabase = await createClient();

  const preGuard = runInputGuardrail(parsed.data.prompt);
  const detectedIntent = classifyAiIntent(preGuard.sanitizedPrompt);
  const promptHash = buildSemanticPromptHash(
    preGuard.sanitizedPrompt,
    detectedIntent,
    parsed.data.locale,
    parsed.data.zoneContext
  );

  // Tai dong thoi L1 (BYOK), L2 (System Prompt), L3 (RAG topic_nodes + learning_steps), L7 (Semantic Cache)
  const [byokRes, sysPromptRes, topicRes, stepRes, cacheRes] = await Promise.all([
    !session.isGuest && session.profile
      ? supabase
          .from('user_ai_configs')
          .select('provider, encrypted_api_key, default_model, monthly_budget_cap')
          .eq('user_id', session.profile.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('ai_system_prompts')
      .select('prompt_vi, prompt_en')
      .eq('task_type', detectedIntent)
      .eq('is_active', true)
      .maybeSingle(),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, title_vi, title_en')
      .limit(80),
    supabase
      .from('learning_steps')
      .select('id, step_type, title_vi, title_en, lesson_md_vi, lesson_md_en')
      .limit(40),
    !session.isGuest
      ? supabase
          .from('ai_semantic_cache')
          .select('id, prompt_hash, task_type, response_json, hit_count, expires_at')
          .eq('prompt_hash', promptHash)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  let byokRuntime = null;
  if (byokRes.data?.encrypted_api_key) {
    try {
      byokRuntime = {
        provider: byokRes.data.provider as ByokProvider,
        decryptedApiKey: decryptByokKey(byokRes.data.encrypted_api_key),
        defaultModel: byokRes.data.default_model,
        monthlyBudgetCap: Number(byokRes.data.monthly_budget_cap ?? 0),
      };
    } catch {
      byokRuntime = null;
    }
  }

  const ragDocuments: RagDocument[] = [
    ...(topicRes.data ?? []).map((n) => ({
      id: n.id,
      sourceType: 'topic_node' as const,
      slug: n.path_slug,
      titleVi: n.title_vi,
      titleEn: n.title_en,
      body: n.title_vi + ' · ' + n.title_en + ' (' + n.path_slug + ')',
    })),
    ...(stepRes.data ?? []).map((s) => ({
      id: s.id,
      sourceType: 'learning_step' as const,
      slug: s.step_type,
      titleVi: s.title_vi,
      titleEn: s.title_en,
      body: parsed.data.locale === 'vi' ? s.lesson_md_vi : s.lesson_md_en,
    })),
  ];

  let semanticCacheHit = null;
  if (cacheRes.data && isCacheEntryFresh(cacheRes.data.expires_at)) {
    const respObj = cacheRes.data.response_json as { answer?: string } | null;
    if (respObj?.answer) {
      semanticCacheHit = {
        promptHash,
        hit: true,
        cachedAnswer: respObj.answer,
        cachedIntent: detectedIntent,
        hitCount: Number(cacheRes.data.hit_count ?? 0) + 1,
      };
      await supabase
        .from('ai_semantic_cache')
        .update({ hit_count: Number(cacheRes.data.hit_count ?? 0) + 1 })
        .eq('id', cacheRes.data.id);
    }
  }

  const sysOverride = sysPromptRes.data
    ? parsed.data.locale === 'vi'
      ? sysPromptRes.data.prompt_vi
      : sysPromptRes.data.prompt_en
    : null;

  const result = await runEightLayerAi({
    prompt: parsed.data.prompt,
    locale: parsed.data.locale,
    zoneContext: parsed.data.zoneContext,
    allowExternalLlm: !session.isGuest,
    userRole: session.role,
    membershipTier: (session.profile?.membership_tier as 'free' | 'member' | 'pro') ?? 'free',
    byokRuntime,
    systemPromptOverride: sysOverride,
    ragDocuments,
    semanticCacheHit,
  });

  // Ghi bo dem ngu nghia (L7) & nhat ky hieu nang (L8) cho nguoi dung da dang nhap
  if (!session.isGuest && session.profile) {
    if (!result.cacheHit && result.guardrailPassed) {
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('ai_semantic_cache').upsert(
        {
          prompt_hash: result.promptHash,
          task_type: result.intent,
          response_json: {
            answer: result.answer,
            provider: result.provider,
            modelUsed: result.modelUsed,
          },
          hit_count: 1,
          expires_at: expiresAt,
        },
        { onConflict: 'prompt_hash' }
      );
    }

    await supabase.from('ai_usage_logs').insert({
      user_id: session.profile.id,
      layer_route: result.layerRoute,
      model_used: result.modelUsed,
      tokens_in: result.tokensIn,
      tokens_out: result.tokensOut,
      latency_ms: result.latencyMs,
      guardrail_passed: result.guardrailPassed,
      eval_score: result.evalScore,
    });
  }

  return NextResponse.json(result);
}
