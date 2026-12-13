import type { AiIntent, RbacPolicyDecision } from './types';

export function evaluateRbacAndBudget(params: {
  role: 'guest' | 'student' | 'teacher' | 'admin';
  tier: 'free' | 'member' | 'pro';
  intent: AiIntent;
  allowExternalLlm: boolean;
  monthlyBudgetCap?: number;
  spentThisMonthUsd?: number;
}): RbacPolicyDecision {
  if (params.intent === 'moderation_assist' && params.role !== 'admin') {
    return {
      allowed: false,
      allowExternalModel: false,
      reason: 'Tac vu ho tro kiem duyet chi danh cho Quan tri vien Olympus.',
    };
  }

  if (params.role === 'guest') {
    return {
      allowed: true,
      allowExternalModel: false,
      reason: 'Khach vang lai chi su dung Tang 3/4/7 cuc bo (0d), khoa goi LLM ngoai.',
    };
  }

  if (
    typeof params.monthlyBudgetCap === 'number' &&
    params.monthlyBudgetCap > 0 &&
    typeof params.spentThisMonthUsd === 'number' &&
    params.spentThisMonthUsd >= params.monthlyBudgetCap
  ) {
    return {
      allowed: true,
      allowExternalModel: false,
      reason: 'Da cham han muc ngan sach BYOK thang — tu dong ha ve che do 0d an toan.',
    };
  }

  const tierAllowsExternal =
    params.role === 'admin' ||
    params.role === 'teacher' ||
    params.tier === 'member' ||
    params.tier === 'pro';

  return {
    allowed: true,
    allowExternalModel: Boolean(params.allowExternalLlm && tierAllowsExternal),
    reason: tierAllowsExternal
      ? 'RBAC hop le — cho phep dinh tuyen da tang.'
      : 'Goi Free uu tien Tang 4 thuan code & Hoc gia cuc bo (0d).',
  };
}
