import type { OlympusAiMetrics } from './types';

export interface RawAiUsageLogRow {
  id: string;
  user_id?: string | null;
  layer_route: string;
  model_used: string;
  tokens_in: number;
  tokens_out: number;
  latency_ms: number;
  guardrail_passed: boolean;
  eval_score: number | null;
  created_at: string;
}

export function summarizeOlympusAiMetrics(logs: RawAiUsageLogRow[]): OlympusAiMetrics {
  if (logs.length === 0) {
    return {
      totalCalls: 0,
      cacheHitRatePercent: 0,
      guardrailPassRatePercent: 100,
      avgEvalScore: 0,
      avgLatencyMs: 0,
      totalTokensIn: 0,
      totalTokensOut: 0,
    };
  }

  let cacheHits = 0;
  let guardrailPassed = 0;
  let evalSum = 0;
  let evalCount = 0;
  let latencySum = 0;
  let tokensIn = 0;
  let tokensOut = 0;

  for (const row of logs) {
    if (
      row.model_used.includes('cache') ||
      row.layer_route.includes('semantic-cache')
    ) {
      cacheHits += 1;
    }
    if (row.guardrail_passed) guardrailPassed += 1;
    if (row.eval_score !== null && Number.isFinite(Number(row.eval_score))) {
      evalSum += Number(row.eval_score);
      evalCount += 1;
    }
    latencySum += Number(row.latency_ms ?? 0);
    tokensIn += Number(row.tokens_in ?? 0);
    tokensOut += Number(row.tokens_out ?? 0);
  }

  return {
    totalCalls: logs.length,
    cacheHitRatePercent: Math.round((cacheHits / logs.length) * 100),
    guardrailPassRatePercent: Math.round((guardrailPassed / logs.length) * 100),
    avgEvalScore: evalCount > 0 ? Number((evalSum / evalCount).toFixed(2)) : 0,
    avgLatencyMs: Math.round(latencySum / logs.length),
    totalTokensIn: tokensIn,
    totalTokensOut: tokensOut,
  };
}
