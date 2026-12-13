import type {
  AnswerKeyPayload,
  CognitiveLevel,
  QuestionAssetDraft,
  QuestionFormat,
} from '@/modules/latex-engine/types';

export interface MatrixCell {
  id: string;
  curriculumNodeId: string;
  topicNodeId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  count: number;
  pointsPerQuestion: number;
}

export interface BankQuestionCandidate {
  id: string;
  curriculumNodeId: string;
  topicNodeId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  rawTex: string;
  stem: string;
  options: string[];
  solutionTex: string;
  answerKey: AnswerKeyPayload;
  assets: QuestionAssetDraft[];
  pIndex: number | null;
  dIndex: number | null;
  attemptCount: number;
  distractorStats: Record<string, number>;
}

export interface PickedMatrixItem {
  cellId: string;
  question: BankQuestionCandidate;
}

export interface MatrixPickResult {
  picked: PickedMatrixItem[];
  shortfalls: Array<{ cellId: string; requested: number; matched: number }>;
}

export interface ShuffledQuestion {
  order: number;
  questionId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  stem: string;
  options: string[];
  optionPermutation: number[];
  assets: QuestionAssetDraft[];
  solutionTex: string;
  variantAnswerKey: AnswerKeyPayload;
}

export interface ExamVariantPayload {
  variantCode: string;
  shuffleSeed: string;
  questions: ShuffledQuestion[];
}

export interface SubmissionScoreInput {
  submissionId: string;
  totalScore: number;
  responses: Array<{
    questionId: string;
    selectedOption: string | null;
    isCorrect: boolean;
  }>;
}

export type PsychometricQuality =
  | 'good'
  | 'too_easy'
  | 'too_hard'
  | 'poor_discrimination'
  | 'insufficient_data';

export interface PsychometricSummary {
  questionId: string;
  attemptCount: number;
  pIndex: number | null;
  dIndex: number | null;
  distractorStats: Record<string, number>;
  quality: PsychometricQuality;
}
