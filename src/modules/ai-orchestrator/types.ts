export type AiIntent =
  | 'math_hint'
  | 'latex_check'
  | 'mythos_lore'
  | 'exam_design'
  | 'moderation_assist'
  | 'general';

export type ByokProvider = 'gemini' | 'openai' | 'anthropic';

export type LayerStatus =
  | 'pass'
  | 'sanitized'
  | 'short_circuit'
  | 'external'
  | 'fallback'
  | 'repaired'
  | 'blocked';

export interface LayerTraceStep {
  layer: number;
  name: string;
  status: LayerStatus;
  detail: string;
}

export interface ByokConfigSafe {
  provider: ByokProvider;
  defaultModel: string;
  monthlyBudgetCap: number;
  maskedKey: string;
  hasKey: boolean;
  updatedAt?: string;
}

export interface SystemPromptTemplate {
  taskType: AiIntent;
  version: number;
  promptVi: string;
  promptEn: string;
}

export interface RagDocument {
  id: string;
  sourceType: 'topic_node' | 'learning_step' | 'journal_post';
  slug: string;
  titleVi: string;
  titleEn: string;
  body: string;
  embedding?: number[] | null;
}

export interface RagHit {
  id: string;
  sourceType: RagDocument['sourceType'];
  slug: string;
  title: string;
  score: number;
  snippet: string;
}

export interface PureToolResult {
  toolName: string;
  answer: string;
}

export interface RbacPolicyDecision {
  allowed: boolean;
  allowExternalModel: boolean;
  reason: string;
}

export interface GuardrailReport {
  passed: boolean;
  piiRedactedCount: number;
  injectionDetected: boolean;
  latexRepaired: boolean;
  reasons: string[];
}

export interface SemanticCacheLookup {
  promptHash: string;
  hit: boolean;
  cachedAnswer?: string;
  cachedIntent?: AiIntent;
  hitCount?: number;
}

export interface AiOrchestratorInput {
  prompt: string;
  locale: 'vi' | 'en';
  zoneContext?: 'lyceum' | 'alexandria' | 'atlantis' | 'general';
  allowExternalLlm?: boolean;
  userRole?: 'guest' | 'student' | 'teacher' | 'admin';
  membershipTier?: 'free' | 'member' | 'pro';
  byokRuntime?: {
    provider: ByokProvider;
    decryptedApiKey: string;
    defaultModel: string;
    monthlyBudgetCap: number;
    spentThisMonthUsd?: number;
  } | null;
  systemPromptOverride?: string | null;
  ragDocuments?: RagDocument[];
  semanticCacheHit?: SemanticCacheLookup | null;
}

export interface AiOrchestratorResult {
  intent: AiIntent;
  provider:
    | 'zero-cost-l3'
    | 'semantic-cache'
    | 'byok-llm'
    | 'gemini-flash'
    | 'local-scholar-fallback';
  layerRoute: string;
  modelUsed: string;
  estimatedCostVnd: number;
  sanitizedPrompt: string;
  promptHash: string;
  answer: string;
  piiRedactedCount: number;
  guardrailPassed: boolean;
  evalScore: number;
  cacheHit: boolean;
  toolUsed: string | null;
  ragHits: RagHit[];
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  layerTrace: LayerTraceStep[];
}

export interface ModerationDecision {
  status: 'pending' | 'rejected' | 'flagged';
  reasons: string[];
  sanitizedTitle: string;
  sanitizedBody: string;
  piiDetected: boolean;
}

export interface OlympusAiMetrics {
  totalCalls: number;
  cacheHitRatePercent: number;
  guardrailPassRatePercent: number;
  avgEvalScore: number;
  avgLatencyMs: number;
  totalTokensIn: number;
  totalTokensOut: number;
}
