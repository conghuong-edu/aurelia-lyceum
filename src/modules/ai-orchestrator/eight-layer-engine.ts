import { resolveSystemPrompt } from './layer2-system-prompts';
import { retrieveTopRagHits } from './layer3-rag-engine';
import { runPureCodeTools } from './layer4-pure-tools';
import { evaluateRbacAndBudget } from './layer5-rbac-gate';
import {
  balanceInlineLatexDelimiters,
  computeEvalScore,
  runInputGuardrail,
} from './layer6-guardrails';
import { buildSemanticPromptHash, selectModelRoute } from './layer7-cache-router';
import type {
  AiIntent,
  AiOrchestratorInput,
  AiOrchestratorResult,
  LayerTraceStep,
} from './types';

export { balanceInlineLatexDelimiters };

export function classifyAiIntent(prompt: string): AiIntent {
  const lower = prompt.toLowerCase();
  if (
    lower.includes('begin{ex}') ||
    lower.includes('choice') ||
    lower.includes('latex') ||
    lower.includes('tikz')
  ) {
    return 'latex_check';
  }
  if (
    lower.includes('archimedes') ||
    lower.includes('pythagoras') ||
    lower.includes('euclid') ||
    lower.includes('eratosthenes') ||
    lower.includes('alexandria') ||
    lower.includes('atlantis') ||
    lower.includes('hy lạp') ||
    lower.includes('thần thoại') ||
    lower.includes('trước công nguyên') ||
    lower.includes('myth')
  ) {
    return 'mythos_lore';
  }
  if (
    lower.includes('ma trận') ||
    lower.includes('matrix') ||
    lower.includes('đề thi') ||
    lower.includes('p-d')
  ) {
    return 'exam_design';
  }
  if (
    lower.includes('147') ||
    lower.includes('kiểm duyệt') ||
    lower.includes('moderation')
  ) {
    return 'moderation_assist';
  }
  if (
    lower.includes('đạo hàm') ||
    lower.includes('tích phân') ||
    lower.includes('cực trị') ||
    lower.includes('xác suất') ||
    lower.includes('vector') ||
    lower.includes('derivative') ||
    lower.includes('integral') ||
    /\b[CA]\s*\(\s*\d+\s*,\s*\d+\s*\)/i.test(prompt) ||
    /\b\d{1,2}!/.test(prompt)
  ) {
    return 'math_hint';
  }
  return 'general';
}

async function callGeminiGateway(
  apiKey: string,
  model: string,
  systemText: string,
  userPrompt: string
): Promise<string | null> {
  try {
    const cleanModel = model.replace(/[^a-zA-Z0-9._-]/g, '') || 'gemini-2.5-flash';
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(cleanModel) +
        ':generateContent?key=' +
        encodeURIComponent(apiKey),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemText + '\n\n' + userPrompt }] }],
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function runEightLayerAi(
  input: AiOrchestratorInput
): Promise<AiOrchestratorResult> {
  const startedAt = Date.now();
  const locale = input.locale;
  const zone = input.zoneContext ?? 'general';
  const trace: LayerTraceStep[] = [];

  // Input PII + Injection Shield (prepares clean prompt for all layers)
  const inputGuard = runInputGuardrail(input.prompt);
  const cleanPrompt = inputGuard.sanitizedPrompt;
  const intent = classifyAiIntent(cleanPrompt);
  const promptHash = buildSemanticPromptHash(cleanPrompt, intent, locale, zone);

  // TẦNG 1: BYOK ENCRYPTED CONFIG CONTEXT
  const hasByok = Boolean(input.byokRuntime?.decryptedApiKey);
  trace.push({
    layer: 1,
    name: 'L1 · Mã hóa BYOK (user_ai_configs)',
    status: hasByok ? 'pass' : 'fallback',
    detail: hasByok
      ? 'Đã giải mã khóa BYOK (' + input.byokRuntime!.provider + ' · ' + input.byokRuntime!.defaultModel + ').'
      : 'Không dùng khóa BYOK — ưu tiên hạ tầng 0đ-first.',
  });

  // TẦNG 2: SYSTEM PROMPT REGISTRY
  const sysPrompt = resolveSystemPrompt(intent, locale, input.systemPromptOverride);
  trace.push({
    layer: 2,
    name: 'L2 · Quản trị System Prompt',
    status: 'pass',
    detail:
      'Tác vụ: ' +
      intent +
      ' · v' +
      sysPrompt.version +
      (sysPrompt.isOverride ? ' (Olympus override)' : ' (Socratic mặc định)'),
  });

  // TẦNG 3: VECTOR RAG RETRIEVAL (TOPIC_NODES & LEARNING_STEPS)
  const ragHits = retrieveTopRagHits(cleanPrompt, input.ragDocuments ?? [], locale, 3);
  trace.push({
    layer: 3,
    name: 'L3 · Truy xuất Véc-tơ RAG',
    status: ragHits.length > 0 ? 'pass' : 'fallback',
    detail:
      ragHits.length > 0
        ? 'Truy xuất ' + ragHits.length + ' chuyên đề (top: ' + ragHits[0].title + ' · ' + ragHits[0].score + ').'
        : 'Không có tài liệu RAG khớp mạnh — dùng tri thức lõi Đền đài (' + zone + ').',
  });

  // TẦNG 4: PURE CODE DETERMINISTIC TOOLS (0 VND)
  const toolRes = runPureCodeTools(cleanPrompt, intent, locale);
  trace.push({
    layer: 4,
    name: 'L4 · Bộ công cụ Thuần Code (0đ)',
    status: toolRes ? 'short_circuit' : 'pass',
    detail: toolRes
      ? 'Giải xác định bằng ' + toolRes.toolName + ' — chi phí 0đ.'
      : 'Chuyển tiếp xuống cổng kiểm soát RBAC & Router.',
  });

  // TẦNG 5: RBAC & BUDGET CAP GATE
  const rbac = evaluateRbacAndBudget({
    role: input.userRole ?? (input.allowExternalLlm ? 'teacher' : 'student'),
    tier: input.membershipTier ?? 'free',
    intent,
    allowExternalLlm: Boolean(input.allowExternalLlm),
    monthlyBudgetCap: input.byokRuntime?.monthlyBudgetCap,
    spentThisMonthUsd: input.byokRuntime?.spentThisMonthUsd,
  });
  trace.push({
    layer: 5,
    name: 'L5 · Giới hạn RBAC & Ngân sách',
    status: rbac.allowed ? 'pass' : 'blocked',
    detail: rbac.reason,
  });

  // TẦNG 6: GUARDRAILS (PII ND 13 + INJECTION + KATEX)
  const guardrailBlocked = !inputGuard.report.passed || !rbac.allowed;
  trace.push({
    layer: 6,
    name: 'L6 · Guardrails (NĐ 13/147 & KaTeX)',
    status: guardrailBlocked
      ? 'blocked'
      : inputGuard.report.piiRedactedCount > 0
        ? 'sanitized'
        : 'pass',
    detail:
      inputGuard.report.reasons.length > 0
        ? inputGuard.report.reasons.join(' ')
        : 'Đầu vào sạch PII, không có Prompt Injection.',
  });

  // TẦNG 7: SEMANTIC CACHE (AI_SEMANTIC_CACHE) & COST-AWARE MODEL ROUTER
  const cacheHit = Boolean(input.semanticCacheHit?.hit && input.semanticCacheHit.cachedAnswer);
  const platformKey = process.env.GEMINI_API_KEY || '';
  const route = selectModelRoute({
    cacheHit: !guardrailBlocked && cacheHit,
    hasPureToolAnswer: !guardrailBlocked && Boolean(toolRes),
    allowExternalModel: !guardrailBlocked && rbac.allowExternalModel,
    byokProvider: hasByok ? input.byokRuntime!.provider : null,
    byokModel: hasByok ? input.byokRuntime!.defaultModel : null,
    hasPlatformGeminiKey: Boolean(platformKey),
  });

  let rawAnswer = '';
  let finalProvider = route.provider;
  let finalModel = route.modelUsed;
  let finalCostVnd = route.estimatedCostVnd;

  if (guardrailBlocked) {
    finalProvider = 'local-scholar-fallback';
    finalModel = 'guardrail-block';
    finalCostVnd = 0;
    rawAnswer =
      locale === 'vi'
        ? 'Yêu cầu đã bị chặn bởi Tầng 5/6 (RBAC hoặc Guardrail chống Prompt Injection). Vui lòng đặt lại câu hỏi học thuật hợp lệ.'
        : 'Request blocked by Layer 5/6 (RBAC or Prompt Injection Guardrail). Please rephrase your academic question.';
  } else if (cacheHit && input.semanticCacheHit?.cachedAnswer) {
    rawAnswer = input.semanticCacheHit.cachedAnswer;
  } else if (toolRes) {
    rawAnswer = toolRes.answer;
  } else {
    const ragContextBlock =
      ragHits.length > 0
        ? '\nNgữ cảnh RAG: ' + ragHits.map((h) => h.title + ': ' + h.snippet).join(' | ')
        : '';

    let externalText: string | null = null;
    if (route.provider === 'byok-llm' && input.byokRuntime?.provider === 'gemini') {
      externalText = await callGeminiGateway(
        input.byokRuntime.decryptedApiKey,
        input.byokRuntime.defaultModel,
        sysPrompt.text + ragContextBlock,
        cleanPrompt
      );
    } else if (route.provider === 'gemini-flash' && platformKey) {
      externalText = await callGeminiGateway(
        platformKey,
        'gemini-2.5-flash',
        sysPrompt.text + ragContextBlock,
        cleanPrompt
      );
    }

    if (externalText) {
      rawAnswer = externalText;
    } else {
      finalProvider = 'local-scholar-fallback';
      finalModel = 'local-scholar-0vnd';
      finalCostVnd = 0;
      const ragNote =
        ragHits.length > 0
          ? locale === 'vi'
            ? ' Tham chiếu chuyên đề liên quan: ' + ragHits.map((h) => h.title).join(', ') + '.'
            : ' Related topics retrieved: ' + ragHits.map((h) => h.title).join(', ') + '.'
          : '';
      rawAnswer =
        locale === 'vi'
          ? 'Học giả Aurelia (chế độ tiết kiệm 0đ) đã phân loại câu hỏi thuộc nhóm "' +
            intent +
            '". Hãy giải quyết theo 3 bước Socratic: (1) Xác định giả thiết và điều kiện tồn tại; (2) Liên hệ định lý cốt lõi trong Học viện Lyceum / Alexandria / Atlantis; (3) Kiểm chứng bằng trường hợp số cụ thể.' +
            ragNote
          : 'Aurelia Scholar (0-VND mode) routed your "' +
            intent +
            '" prompt. Apply 3 Socratic steps: (1) State hypotheses and domain constraints; (2) Connect to the core theorem; (3) Verify with a concrete numerical case.' +
            ragNote;
    }
  }

  // Post-check KaTeX delimiter balance (Layer 6 output verification)
  const katexVerified = balanceInlineLatexDelimiters(rawAnswer);
  if (katexVerified.repaired) {
    trace[5] = {
      ...trace[5],
      status: 'repaired',
      detail: trace[5].detail + ' Đã tự cân bằng dấu $ KaTeX.',
    };
  }

  trace.push({
    layer: 7,
    name: 'L7 · Semantic Cache & Model Router',
    status:
      finalProvider === 'semantic-cache' || finalProvider === 'zero-cost-l3'
        ? 'short_circuit'
        : finalProvider === 'byok-llm' || finalProvider === 'gemini-flash'
          ? 'external'
          : 'fallback',
    detail: 'Định tuyến: ' + finalProvider + ' (' + finalModel + ') · Chi phí: ' + finalCostVnd + 'đ.',
  });

  // TẦNG 8: TELEMETRY & EVAL SCORE
  const tokensIn = Math.max(1, Math.ceil(cleanPrompt.length / 4));
  const tokensOut = Math.max(1, Math.ceil(katexVerified.text.length / 4));
  const latencyMs = Math.max(1, Date.now() - startedAt);
  const evalScore = computeEvalScore({
    guardrailPassed: !guardrailBlocked,
    latexRepaired: katexVerified.repaired,
    hasRagContext: ragHits.length > 0,
    usedDeterministicOrCache:
      finalProvider === 'semantic-cache' || finalProvider === 'zero-cost-l3',
    answerLength: katexVerified.text.length,
  });

  const layerRoute = intent + ':' + finalProvider;
  trace.push({
    layer: 8,
    name: 'L8 · Giám sát Hiệu năng & Eval (Olympus)',
    status: 'pass',
    detail:
      'Eval: ' +
      evalScore +
      ' · ' +
      tokensIn +
      '/' +
      tokensOut +
      ' tokens · ' +
      latencyMs +
      'ms.',
  });

  return {
    intent,
    provider: finalProvider,
    layerRoute,
    modelUsed: finalModel,
    estimatedCostVnd: finalCostVnd,
    sanitizedPrompt: cleanPrompt,
    promptHash,
    answer: katexVerified.text,
    piiRedactedCount: inputGuard.report.piiRedactedCount,
    guardrailPassed: !guardrailBlocked,
    evalScore,
    cacheHit: finalProvider === 'semantic-cache',
    toolUsed: toolRes?.toolName ?? null,
    ragHits,
    tokensIn,
    tokensOut,
    latencyMs,
    layerTrace: trace,
  };
}
