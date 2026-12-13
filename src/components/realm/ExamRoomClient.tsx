'use client';

import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';

export interface SafeExamQuestion {
  order: number;
  questionId: string;
  format: 'mcq_4' | 'true_false' | 'short_answer';
  cognitiveLevel: string;
  stem: string;
  options: string[];
  assets: QuestionAssetDraft[];
}

export function ExamRoomClient({
  roomCode,
  title,
  variantId,
  variantCode,
  questions,
}: {
  roomCode: string;
  title: string;
  variantId: string;
  variantCode: string;
  questions: SafeExamQuestion[];
}) {
  const { t } = useAppContext();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    maxScore: number;
    correctCount: number;
    totalQuestions: number;
    weakTopics: string[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const setTfChoice = (questionId: string, stmtIdx: number, val: 'T' | 'F') => {
    setAnswers((prev) => {
      const current = (prev[questionId] || 'FFFF').padEnd(4, 'F').split('');
      current[stmtIdx] = val;
      return { ...prev, [questionId]: current.join('') };
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/realm/exam/${encodeURIComponent(roomCode)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId, answers }),
      });
      const json = (await res.json()) as {
        score?: number;
        maxScore?: number;
        correctCount?: number;
        totalQuestions?: number;
        weakTopics?: string[];
        error?: string;
      };
      if (!res.ok || json.score === undefined) {
        setErrorMsg(json.error || 'Submission failed');
        return;
      }
      setResult({
        score: json.score,
        maxScore: json.maxScore ?? 10,
        correctCount: json.correctCount ?? 0,
        totalQuestions: json.totalQuestions ?? questions.length,
        weakTopics: json.weakTopics ?? [],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#E6C24A]">{title}</h1>
          <span className="al-label rounded-full border border-[#E6C24A]/50 bg-[#0B1320] px-3 py-1 text-[#E6C24A]">
            {roomCode} · Mã đề {variantCode}
          </span>
        </div>
        <p className="al-label mt-1">{t('matrix.examRoomTitle')}</p>
      </section>

      {result && (
        <section className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="al-heading text-emerald-200">
              {t('matrix.scoreResult')}: {result.score} / {result.maxScore} ({result.correctCount}/
              {result.totalQuestions})
            </h2>
          </div>
          {result.weakTopics.length > 0 && (
            <p className="al-label text-[#F1ECE1]">
              {t('matrix.weakTopicsTitle')}: {result.weakTopics.join(', ')}
            </p>
          )}
        </section>
      )}

      {errorMsg && (
        <div className="al-label rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-red-200">
          {errorMsg}
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q) => (
          <article key={q.questionId} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="al-label font-semibold text-[#E6C24A]">
                Câu {q.order} ({q.cognitiveLevel})
              </span>
              <span className="al-label">{q.format}</span>
            </div>
            <MathLatexView content={q.stem} assets={q.assets} />

            {q.format === 'mcq_4' && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  const selected = answers[q.questionId] === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.questionId]: letter }))}
                      className={
                        selected
                          ? 'flex items-start gap-2 rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 p-3 text-left'
                          : 'flex items-start gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-left hover:border-[#1E6F8C]'
                      }
                    >
                      <span className="al-label font-bold text-[#E6C24A]">{letter}.</span>
                      <MathLatexView content={opt} assets={q.assets} compact />
                    </button>
                  );
                })}
              </div>
            )}

            {q.format === 'true_false' && (
              <div className="mt-3 space-y-2">
                {q.options.map((opt, idx) => {
                  const cur = (answers[q.questionId] || 'FFFF')[idx] || 'F';
                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3"
                    >
                      <div className="flex-1">
                        <MathLatexView content={opt} assets={q.assets} compact />
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTfChoice(q.questionId, idx, 'T')}
                          className={
                            cur === 'T'
                              ? 'al-label rounded bg-emerald-600 px-3 py-1 font-semibold text-white'
                              : 'al-label rounded border border-[#24324A] px-3 py-1'
                          }
                        >
                          {t('matrix.trueLabel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setTfChoice(q.questionId, idx, 'F')}
                          className={
                            cur === 'F'
                              ? 'al-label rounded bg-[#1E6F8C] px-3 py-1 font-semibold text-white'
                              : 'al-label rounded border border-[#24324A] px-3 py-1'
                          }
                        >
                          {t('matrix.falseLabel')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {q.format === 'short_answer' && (
              <input
                type="text"
                value={answers[q.questionId] ?? ''}
                onChange={(e) => setAnswers((p) => ({ ...p, [q.questionId]: e.target.value }))}
                placeholder={t('matrix.shortAnswerPlaceholder')}
                className="al-body mt-3 w-full max-w-sm rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 outline-none focus:border-[#E6C24A]"
              />
            )}
          </article>
        ))}
      </div>

      <button
        type="button"
        disabled={submitting}
        onClick={handleSubmit}
        className="al-body inline-flex items-center gap-2 rounded-lg bg-[#E6C24A] px-6 py-2.5 font-semibold text-[#0B1320] disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        {submitting ? t('matrix.submittingExam') : t('matrix.submitExamBtn')}
      </button>
    </div>
  );
}
