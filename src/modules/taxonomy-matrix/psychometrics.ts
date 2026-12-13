import type {
  PsychometricQuality,
  PsychometricSummary,
  SubmissionScoreInput,
} from './types';

function round4(val: number): number {
  return Math.round(val * 10000) / 10000;
}

export function classifyPsychometricQuality(
  attemptCount: number,
  pIndex: number | null,
  dIndex: number | null
): PsychometricQuality {
  if (attemptCount < 4 || pIndex === null) return 'insufficient_data';
  if (dIndex !== null && dIndex < 0.2) return 'poor_discrimination';
  if (pIndex > 0.85) return 'too_easy';
  if (pIndex < 0.25) return 'too_hard';
  return 'good';
}

export function computePsychometrics(
  submissions: SubmissionScoreInput[],
  questionIds: string[]
): PsychometricSummary[] {
  const sorted = [...submissions].sort((a, b) => b.totalScore - a.totalScore);
  const n = sorted.length;
  const groupSize = n >= 4 ? Math.max(1, Math.round(n * 0.27)) : 0;

  const upperIds = new Set(sorted.slice(0, groupSize).map((s) => s.submissionId));
  const lowerIds = new Set(sorted.slice(n - groupSize).map((s) => s.submissionId));

  return questionIds.map((qId) => {
    let attempts = 0;
    let correct = 0;
    let upperAttempts = 0;
    let upperCorrect = 0;
    let lowerAttempts = 0;
    let lowerCorrect = 0;
    const distractors: Record<string, number> = {};

    for (const sub of sorted) {
      const resp = sub.responses.find((r) => r.questionId === qId);
      if (!resp) continue;

      attempts += 1;
      if (resp.isCorrect) correct += 1;

      const optKey = resp.selectedOption && resp.selectedOption.trim() ? resp.selectedOption.trim() : 'BLANK';
      distractors[optKey] = (distractors[optKey] ?? 0) + 1;

      if (groupSize > 0 && upperIds.has(sub.submissionId)) {
        upperAttempts += 1;
        if (resp.isCorrect) upperCorrect += 1;
      }
      if (groupSize > 0 && lowerIds.has(sub.submissionId)) {
        lowerAttempts += 1;
        if (resp.isCorrect) lowerCorrect += 1;
      }
    }

    const pIndex = attempts > 0 ? round4(correct / attempts) : null;
    const dIndex =
      groupSize > 0 && upperAttempts > 0 && lowerAttempts > 0
        ? round4(upperCorrect / upperAttempts - lowerCorrect / lowerAttempts)
        : null;

    return {
      questionId: qId,
      attemptCount: attempts,
      pIndex,
      dIndex,
      distractorStats: distractors,
      quality: classifyPsychometricQuality(attempts, pIndex, dIndex),
    };
  });
}
