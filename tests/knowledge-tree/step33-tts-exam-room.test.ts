import { describe, expect, it } from 'vitest';
import { cleanTextForVietnameseSpeech } from '@/modules/student/tts-speech-engine';
import {
  applyExamHighScoreBonus,
  getProctoredExamCatalogForGrade,
  gradeProctoredExam,
  shouldAutoSubmitForTabViolation,
  unlockExamSolutionWithStars,
} from '@/modules/exam-room/proctored-exam-engine';
import { createInitialStarWallet } from '@/modules/student/student-profile-engine';

describe('Step 33 — Vietnamese TTS Math Cleaner & Proctored Online Exam Room', () => {
  const T0 = Date.parse('2026-12-13T15:00:00Z');

  it('converts common LaTeX math symbols into smooth Vietnamese speech text', () => {
    const spoken = cleanTextForVietnameseSpeech(
      "Nếu $f'(x) > 0$ với $\\forall x \\in \\mathbb{R}$ và $\\lim_{x \\to +\\infty} \\frac{1}{x} = 0$"
    );
    expect(spoken).toContain('f phẩy x');
    expect(spoken).toContain('với mọi');
    expect(spoken).toContain('tập số thực R');
    expect(spoken).toContain('vô cực');
    expect(spoken).toContain('1 phần x');
    expect(spoken).not.toContain('$');
  });

  it('provides Grade 12 Chapter I Trial Exam 01 and triggers anti-cheat auto-submit at 3 tab violations', () => {
    const exams = getProctoredExamCatalogForGrade('12');
    expect(exams).toHaveLength(1);
    expect(exams[0].mcqQuestions).toHaveLength(12);
    expect(exams[0].trueFalseQuestions).toHaveLength(2);
    expect(exams[0].shortAnswerQuestions).toHaveLength(4);

    expect(shouldAutoSubmitForTabViolation(1, 3)).toBe(false);
    expect(shouldAutoSubmitForTabViolation(2, 3)).toBe(false);
    expect(shouldAutoSubmitForTabViolation(3, 3)).toBe(true);
  });

  it('grades perfect exam to 10/10, awards +10 Stars only with 0 violations, and unlocks solutions for -5 Stars', () => {
    const exam = getProctoredExamCatalogForGrade('12')[0];
    const mcqAnswers: Record<string, number> = {};
    exam.mcqQuestions.forEach((q, idx) => { mcqAnswers[q.id || ('mcq-' + idx)] = q.correctIndex; });

    const tfAnswers: Record<string, boolean> = {};
    for (const tf of exam.trueFalseQuestions) {
      for (const st of tf.statements) tfAnswers[tf.id + ':' + st.key] = st.isTrue;
    }

    const saAnswers: Record<string, string> = {};
    for (const sa of exam.shortAnswerQuestions) saAnswers[sa.id] = sa.displayAnswer;

    // Perfect score with 0 violations -> eligible for +10 Star bonus
    const cleanReport = gradeProctoredExam(exam, {
      mcqAnswers,
      tfAnswers,
      saAnswers,
      tabViolations: 0,
      autoSubmittedReason: 'manual',
      elapsedSeconds: 900,
    });
    expect(cleanReport.score10).toBe(10);
    expect(cleanReport.eligibleForBonus).toBe(true);

    // Same score with 1 tab violation -> NO bonus stars
    const cheatedReport = gradeProctoredExam(exam, {
      mcqAnswers,
      tfAnswers,
      saAnswers,
      tabViolations: 1,
      autoSubmittedReason: 'manual',
      elapsedSeconds: 900,
    });
    expect(cheatedReport.eligibleForBonus).toBe(false);

    // Apply bonus (+10) then unlock detailed solutions (-5)
    let wallet = createInitialStarWallet(30, T0);
    const bonusRes = applyExamHighScoreBonus(wallet, exam, cleanReport, T0 + 1000);
    expect(bonusRes.granted).toBe(10);
    wallet = bonusRes.nextWallet;
    expect(wallet.balance).toBe(40);

    const unlockRes = unlockExamSolutionWithStars(wallet, [], exam, T0 + 2000);
    expect(unlockRes.ok).toBe(true);
    expect(unlockRes.nextWallet.balance).toBe(35);
    expect(unlockRes.nextUnlockedIds).toContain(exam.id);
  });
});
