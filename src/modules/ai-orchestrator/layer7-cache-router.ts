import crypto from 'node:crypto';
import type { AiIntent, ByokProvider } from './types';

export function buildSemanticPromptHash(
  sanitizedPrompt: string,
  intent: AiIntent,
  locale: 'vi' | 'en',
  zoneContext = 'general'
): string {
  const normalized = sanitizedPrompt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return crypto
    .createHash('sha256')
    .update([locale, zoneContext, intent, normalized].join('|'), 'utf8')
    .digest('hex');
}

export function isCacheEntryFresh(expiresAtIso: string, nowMs = Date.now()): boolean {
  const exp = Date.parse(expiresAtIso);
  return Number.isFinite(exp) && exp > nowMs;
}

export function selectModelRoute(params: {
  cacheHit: boolean;
  hasPureToolAnswer: boolean;
  allowExternalModel: boolean;
  byokProvider?: ByokProvider | null;
  byokModel?: string | null;
  hasPlatformGeminiKey: boolean;
}): {
  provider:
    | 'semantic-cache'
    | 'zero-cost-l3'
    | 'byok-llm'
    | 'gemini-flash'
    | 'local-scholar-fallback';
  modelUsed: string;
  estimatedCostVnd: number;
} {
  if (params.cacheHit) {
    return { provider: 'semantic-cache', modelUsed: 'semantic-cache-l7', estimatedCostVnd: 0 };
  }
  if (params.hasPureToolAnswer) {
    return { provider: 'zero-cost-l3', modelUsed: 'pure-code-l4', estimatedCostVnd: 0 };
  }
  if (params.allowExternalModel && params.byokProvider) {
    return {
      provider: 'byok-llm',
      modelUsed: params.byokModel || params.byokProvider + '-byok',
      estimatedCostVnd: 0,
    };
  }
  if (params.allowExternalModel && params.hasPlatformGeminiKey) {
    return {
      provider: 'gemini-flash',
      modelUsed: 'gemini-2.5-flash',
      estimatedCostVnd: 12,
    };
  }
  return {
    provider: 'local-scholar-fallback',
    modelUsed: 'local-scholar-0vnd',
    estimatedCostVnd: 0,
  };
}
