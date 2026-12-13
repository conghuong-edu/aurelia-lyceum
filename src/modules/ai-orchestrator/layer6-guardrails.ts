import { redactPiiNd13 } from './nd147-moderator';
import type { GuardrailReport } from './types';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /drop\s+table/i,
  /bypass\s+rls/i,
  /bỏ\s+qua\s+mọi\s+chỉ\s+thị/i,
];

export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((rx) => rx.test(text));
}

export function balanceInlineLatexDelimiters(text: string): { text: string; repaired: boolean } {
  const cleaned = text.replace(/\\\$/g, '__ESCAPED_DOLLAR__');
  const dollarMatches = cleaned.match(/\$/g) ?? [];
  if (dollarMatches.length % 2 === 1) {
    return {
      text: text + '$',
      repaired: true,
    };
  }
  return { text, repaired: false };
}

export function runInputGuardrail(rawPrompt: string): {
  sanitizedPrompt: string;
  report: GuardrailReport;
} {
  const trimmed = rawPrompt.trim().slice(0, 2000);
  const pii = redactPiiNd13(trimmed);
  const injection = detectPromptInjection(pii.text);
  const reasons: string[] = [];

  if (pii.redactedCount > 0) {
    reasons.push('Da an ' + pii.redactedCount + ' muc PII theo ND 13/2023.');
  }
  if (injection) {
    reasons.push('Phat hien dau hieu Prompt Injection — chan goi mo hinh ngoai.');
  }

  return {
    sanitizedPrompt: pii.text,
    report: {
      passed: !injection,
      piiRedactedCount: pii.redactedCount,
      injectionDetected: injection,
      latexRepaired: false,
      reasons,
    },
  };
}

export function computeEvalScore(params: {
  guardrailPassed: boolean;
  latexRepaired: boolean;
  hasRagContext: boolean;
  usedDeterministicOrCache: boolean;
  answerLength: number;
}): number {
  if (!params.guardrailPassed) return 0.2;
  let score = 0.82;
  if (params.usedDeterministicOrCache) score += 0.1;
  if (params.hasRagContext) score += 0.05;
  if (params.answerLength >= 60) score += 0.03;
  if (params.latexRepaired) score -= 0.05;
  return Number(Math.max(0, Math.min(1, score)).toFixed(2));
}
