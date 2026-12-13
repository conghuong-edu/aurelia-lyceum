export type QuestionFormat = 'mcq_4' | 'true_false' | 'short_answer';
export type CognitiveLevel = 'NB' | 'TH' | 'VD' | 'VDC';
export type AssetType = 'tkz_tab' | 'tikz' | 'pgfplots' | 'raster';
export type VisibilityScope = 'private' | 'shared_public' | 'exchange_gated';

export interface QuestionAssetDraft {
  slotKey: string;
  assetType: AssetType;
  latexSource: string;
  svgContent: string;
  renderStatus: 'pending' | 'ready' | 'error';
}

export interface AnswerKeyPayload {
  format: QuestionFormat;
  correctIndex?: number;
  correctLetter?: 'A' | 'B' | 'C' | 'D';
  correctFlags?: boolean[];
  shortAnswer?: string;
}

export interface GuardrailResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

export interface ParsedQuestion {
  index: number;
  rawTex: string;
  contentHash: string;
  format: QuestionFormat;
  inferredLevel: CognitiveLevel;
  metadataTag: string | null;
  stem: string;
  options: string[];
  solutionTex: string;
  answerKey: AnswerKeyPayload;
  assets: QuestionAssetDraft[];
  guardrails: GuardrailResult;
}

export interface ParsedBatchResult {
  items: ParsedQuestion[];
  internalDuplicateHashes: string[];
}
