import { describe, expect, it } from 'vitest';
import {
  computePsychometrics,
  createSeededRng,
  exportVariantToTex,
  generateExamVariant,
  pickQuestionsForMatrix,
  swapEquivalentQuestion,
  type BankQuestionCandidate,
  type MatrixCell,
} from '@/modules/taxonomy-matrix';

function makeCandidate(overrides: Partial<BankQuestionCandidate> & { id: string }): BankQuestionCandidate {
  return {
    curriculumNodeId: 'curr-1',
    topicNodeId: 'topic-1',
    format: 'mcq_4',
    cognitiveLevel: 'NB',
    rawTex: '\\begin{ex}Sample\\end{ex}',
    stem: 'Câu hỏi mẫu [[ASSET:TAB_1]]',
    options: ['Opt 0', 'Opt 1', 'Opt 2', 'Opt 3'],
    solutionTex: 'Lời giải mẫu.',
    answerKey: { format: 'mcq_4', correctIndex: 0, correctLetter: 'A' },
    assets: [
      {
        slotKey: 'TAB_1',
        assetType: 'tkz_tab',
        latexSource: '\\begin{tikzpicture}\\tkzTabInit{$x$}{$-\\infty$,$+\\infty$}\\end{tikzpicture}',
        svgContent: '<svg></svg>',
        renderStatus: 'ready',
      },
    ],
    pIndex: null,
    dIndex: null,
    attemptCount: 0,
    distractorStats: {},
    ...overrides,
  };
}

describe('Aurelia Lyceum — Taxonomy Matrix, Shuffler & p-d Psychometrics', () => {
  it('produces 100% reproducible PRNG sequences for the same seed', () => {
    const r1 = createSeededRng('aurelia-seed-101');
    const r2 = createSeededRng('aurelia-seed-101');
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it('picks questions matching dual taxonomy cells and reports shortfalls accurately', () => {
    const pool = [
      makeCandidate({ id: 'q1', cognitiveLevel: 'NB' }),
      makeCandidate({ id: 'q2', cognitiveLevel: 'NB' }),
      makeCandidate({ id: 'q3', format: 'short_answer', cognitiveLevel: 'VD', options: [], answerKey: { format: 'short_answer', shortAnswer: '9' } }),
    ];
    const blueprint: MatrixCell[] = [
      { id: 'c1', curriculumNodeId: 'curr-1', topicNodeId: 'topic-1', format: 'mcq_4', cognitiveLevel: 'NB', count: 1, pointsPerQuestion: 0.25 },
      { id: 'c2', curriculumNodeId: 'curr-1', topicNodeId: 'topic-1', format: 'short_answer', cognitiveLevel: 'VD', count: 2, pointsPerQuestion: 0.5 },
    ];

    const res = pickQuestionsForMatrix(blueprint, pool, 'matrix-1');
    expect(res.picked).toHaveLength(2);
    expect(res.shortfalls).toEqual([{ cellId: 'c2', requested: 2, matched: 1 }]);
  });

  it('swaps an equivalent question in 1 click without duplicating already picked IDs', () => {
    const q1 = makeCandidate({ id: 'q1' });
    const q2 = makeCandidate({ id: 'q2' });
    const cell: MatrixCell = {
      id: 'c1',
      curriculumNodeId: 'curr-1',
      topicNodeId: 'topic-1',
      format: 'mcq_4',
      cognitiveLevel: 'NB',
      count: 1,
      pointsPerQuestion: 0.25,
    };

    const replacement = swapEquivalentQuestion([{ cellId: 'c1', question: q1 }], 0, cell, [q1, q2], 'swap-1');
    expect(replacement?.id).toBe('q2');

    const noneLeft = swapEquivalentQuestion(
      [{ cellId: 'c1', question: q1 }, { cellId: 'c1', question: q2 }],
      0,
      cell,
      [q1, q2],
      'swap-2'
    );
    expect(noneLeft).toBeNull();
  });

  it('shuffles mcq_4 and true_false options while preserving exact answer key mapping', () => {
    const qMcq = makeCandidate({
      id: 'mcq1',
      options: ['CorrectVal', 'Wrong1', 'Wrong2', 'Wrong3'],
      answerKey: { format: 'mcq_4', correctIndex: 0, correctLetter: 'A' },
    });
    const qTf = makeCandidate({
      id: 'tf1',
      format: 'true_false',
      options: ['TrueA', 'FalseB', 'TrueC', 'FalseD'],
      answerKey: { format: 'true_false', correctFlags: [true, false, true, false] },
    });

    const variant = generateExamVariant([qTf, qMcq], '101', 'seed-alpha');
    expect(variant.questions[0].format).toBe('mcq_4');
    expect(variant.questions[1].format).toBe('true_false');

    const mcqOut = variant.questions[0];
    expect(mcqOut.options[mcqOut.variantAnswerKey.correctIndex!]).toBe('CorrectVal');

    const tfOut = variant.questions[1];
    tfOut.options.forEach((opt, i) => {
      const shouldBeTrue = opt.startsWith('True');
      expect(tfOut.variantAnswerKey.correctFlags?.[i]).toBe(shouldBeTrue);
    });
  });

  it('exports variant .tex restoring frozen tkz-tab verbatim without loss', () => {
    const q = makeCandidate({ id: 'q-tex' });
    const variant = generateExamVariant([q], '102', 'seed-tex');
    const tex = exportVariantToTex('Đề kiểm tra', variant);
    expect(tex).toContain('\\begin{tikzpicture}\\tkzTabInit{$x$}{$-\\infty$,$+\\infty$}\\end{tikzpicture}');
    expect(tex).not.toContain('[[ASSET:TAB_1]]');
    expect(tex).toContain('\\True ');
  });

  it('computes p, d (27% upper vs 27% lower) and distractor stats matching hand calculation', () => {
    const submissions = [
      { submissionId: 's1', totalScore: 10, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's2', totalScore: 9, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's3', totalScore: 6, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
      { submissionId: 's4', totalScore: 5, responses: [{ questionId: 'q1', selectedOption: 'C', isCorrect: false }] },
      { submissionId: 's5', totalScore: 3, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
      { submissionId: 's6', totalScore: 2, responses: [{ questionId: 'q1', selectedOption: 'D', isCorrect: false }] },
      { submissionId: 's7', totalScore: 1, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's8', totalScore: 0, responses: [{ questionId: 'q1', selectedOption: 'C', isCorrect: false }] },
    ];

    const [stat] = computePsychometrics(submissions, ['q1']);
    // N = 8 -> 27% = round(2.16) = 2 (top 2: s1, s2 -> 2/2 = 1.0; bottom 2: s7, s8 -> 1/2 = 0.5)
    expect(stat.attemptCount).toBe(8);
    expect(stat.pIndex).toBe(0.375);
    expect(stat.dIndex).toBe(0.5);
    expect(stat.distractorStats).toEqual({ A: 3, B: 2, C: 2, D: 1 });
    expect(stat.quality).toBe('good');
  });

  it('handles small sample size (N < 4) gracefully with d = null', () => {
    const subs = [
      { submissionId: 's1', totalScore: 10, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's2', totalScore: 5, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
    ];
    const [stat] = computePsychometrics(subs, ['q1']);
    expect(stat.pIndex).toBe(0.5);
    expect(stat.dIndex).toBeNull();
    expect(stat.quality).toBe('insufficient_data');
  });
});
