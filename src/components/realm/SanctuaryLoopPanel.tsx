'use client';

import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Play, ShieldCheck, Timer } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  evaluateQuestionSet,
  getSanctuaryPack,
  mergeStepCompletion,
  type ComputedRealmState,
} from '@/modules/realm-engine';
import { InteractiveMathLab } from './InteractiveMathLab';

interface Props {
  realmState: ComputedRealmState;
  nextRealmId: string | null;
  isGuest: boolean;
  onProgressUpdated: (
    realmId: string,
    masteryScore: number,
    completedSteps: number[],
    unlockedNextId: string | null
  ) => void;
}

export function SanctuaryLoopPanel({
  realmState,
  nextRealmId,
  isGuest,
  onProgressUpdated,
}: Props) {
  const { locale, t } = useAppContext();
  const pack = getSanctuaryPack(realmState.zone);

  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, number>>({});
  const [diagScore, setDiagScore] = useState<number | null>(null);

  // Step 3 Arena Duel state
  const [duelStarted, setDuelStarted] = useState(false);
  const [duelIndex, setDuelIndex] = useState(0);
  const [duelCombo, setDuelCombo] = useState(0);
  const [duelCorrect, setDuelCorrect] = useState(0);
  const [duelSeconds, setDuelSeconds] = useState(45);
  const [duelFinished, setDuelFinished] = useState(false);

  // Step 4 Unlock Test state
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});
  const [testOutcome, setTestOutcome] = useState<{ scorePercent: number; passed: boolean } | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!duelStarted || duelFinished) return;
    const id = window.setInterval(() => {
      setDuelSeconds((prev) => {
        if (prev <= 1) {
          setDuelFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [duelStarted, duelFinished]);

  const persistProgress = async (
    nextScore: number,
    nextSteps: number[],
    unlockNext: boolean
  ) => {
    setSaving(true);
    setSyncMessage(t('realm3d.savingProgress'));
    try {
      const res = await fetch('/api/realm/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          realmId: realmState.realm.id,
          masteryScore: nextScore,
          completedSteps: nextSteps,
          isUnlocked: true,
          nextRealmId: unlockNext ? nextRealmId : null,
        }),
      });
      const json = (await res.json()) as { persisted?: boolean; error?: string };
      if (!res.ok) {
        setSyncMessage(json.error || 'Sync warning');
      } else {
        setSyncMessage(json.persisted ? t('realm3d.savedReal') : t('realm3d.savedGuest'));
      }
      onProgressUpdated(
        realmState.realm.id,
        nextScore,
        nextSteps,
        unlockNext ? nextRealmId : null
      );
    } finally {
      setSaving(false);
    }
  };

  if (!realmState.isUnlocked) {
    return (
      <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center space-y-2">
        <Lock className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="al-heading text-[#E6C24A]">
          {locale === 'vi' ? realmState.realm.mythos_title_vi : realmState.realm.mythos_title_en}
        </h2>
        <p className="al-body text-[#C7D4E6]">{t('realm3d.unlockHint')}</p>
      </section>
    );
  }

  const handleCompleteDiagnostic = async () => {
    const evalRes = evaluateQuestionSet(pack.diagnostic, diagAnswers);
    setDiagScore(evalRes.scorePercent);
    const nextSteps = mergeStepCompletion(realmState.completedSteps, 1);
    const nextScore = Math.max(realmState.masteryScore, Math.round(evalRes.scorePercent * 0.25));
    await persistProgress(nextScore, nextSteps, false);
    setActiveStep(2);
  };

  const handleCompleteLecture = async () => {
    const nextSteps = mergeStepCompletion(realmState.completedSteps, 2);
    const nextScore = Math.max(realmState.masteryScore, 45);
    await persistProgress(nextScore, nextSteps, false);
    setActiveStep(3);
  };

  const handleDuelAnswer = async (optIdx: number) => {
    const currentQ = pack.duel[duelIndex];
    if (!currentQ) return;
    const isRight = optIdx === currentQ.correctIndex;
    const nextCorrect = isRight ? duelCorrect + 1 : duelCorrect;
    setDuelCorrect(nextCorrect);
    setDuelCombo(isRight ? duelCombo + 1 : 0);

    if (duelIndex + 1 >= pack.duel.length) {
      setDuelFinished(true);
      const nextSteps = mergeStepCompletion(realmState.completedSteps, 3);
      const nextScore = Math.max(realmState.masteryScore, 60);
      await persistProgress(nextScore, nextSteps, false);
    } else {
      setDuelIndex((i) => i + 1);
    }
  };

  const handleSubmitMasteryTest = async () => {
    const evalRes = evaluateQuestionSet(pack.masteryTest, testAnswers);
    const passed = evalRes.scorePercent >= realmState.minMasteryScore;
    setTestOutcome({ scorePercent: evalRes.scorePercent, passed });
    const nextSteps = passed
      ? mergeStepCompletion(realmState.completedSteps, 4)
      : realmState.completedSteps;
    const nextScore = Math.max(realmState.masteryScore, evalRes.scorePercent);
    await persistProgress(nextScore, nextSteps, passed);
  };

  const stepTabs: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
    { num: 1, label: t('realm3d.step1') },
    { num: 2, label: t('realm3d.step2') },
    { num: 3, label: t('realm3d.step3') },
    { num: 4, label: t('realm3d.step4') },
  ];

  return (
    <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24324A] pb-4">
        <div>
          <span className="al-label uppercase tracking-wider text-[#38A3C7]">
            {t('realm3d.loopTitle')}
          </span>
          <h2 className="al-heading mt-0.5 text-[#E6C24A]">
            {locale === 'vi' ? realmState.realm.mythos_title_vi : realmState.realm.mythos_title_en}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="al-label rounded-full border border-[#2E4161] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {t('realm3d.masteryLabel')}: <strong className="text-[#E6C24A]">{realmState.masteryScore}%</strong>
          </span>
          {realmState.isMastered && (
            <span className="al-label inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('realm3d.statusMastered')}
            </span>
          )}
        </div>
      </div>

      {/* 4-step switcher */}
      <div className="grid gap-2 sm:grid-cols-4">
        {stepTabs.map((tab) => {
          const done = realmState.completedSteps.includes(tab.num);
          const isCurrent = activeStep === tab.num;
          return (
            <button
              key={tab.num}
              type="button"
              onClick={() => setActiveStep(tab.num)}
              className={
                isCurrent
                  ? 'al-label flex items-center justify-between rounded-lg border border-[#F3D35E] bg-[#E6C24A] px-3.5 py-2.5 font-bold text-[#0B1320]'
                  : 'al-label flex items-center justify-between rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2.5 font-medium text-[#F1ECE1] hover:border-[#E6C24A]'
              }
            >
              <span>{tab.label}</span>
              {done && (
                <CheckCircle2
                  className={isCurrent ? 'h-4 w-4 text-[#0B1320]' : 'h-4 w-4 text-emerald-400'}
                />
              )}
            </button>
          );
        })}
      </div>

      {syncMessage && (
        <div className="al-label rounded-lg border border-[#2E4161] bg-[#0B1320]/80 px-3.5 py-2 text-[#C7D4E6]">
          {syncMessage} {isGuest ? '' : ''}
        </div>
      )}

      {/* STEP 1: DIAGNOSTIC */}
      {activeStep === 1 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.diagIntro')}</p>
          {pack.diagnostic.map((q, idx) => (
            <div key={q.id} className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-3">
              <div className="font-medium text-[#E6C24A]">
                {idx + 1}.{' '}
                <MathLatexView content={locale === 'vi' ? q.promptVi : q.promptEn} compact />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = diagAnswers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setDiagAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                      className={
                        chosen
                          ? 'rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 px-3 py-2 text-left'
                          : 'rounded-lg border border-[#2E4161] bg-[#131D2E] px-3 py-2 text-left hover:border-[#38A3C7]'
                      }
                    >
                      <MathLatexView content={opt} compact />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {diagScore !== null && (
            <p className="al-body font-semibold text-emerald-300">
              {t('realm3d.diagResultPrefix')} {diagScore}%
            </p>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleCompleteDiagnostic}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.diagCheckBtn')}
          </button>
        </div>
      )}

      {/* STEP 2: INTERACTIVE LECTURE & GRAPH LAB */}
      {activeStep === 2 && (
        <div className="space-y-4">
          <h3 className="al-heading text-[#F1ECE1]">
            {locale === 'vi' ? pack.lectureTitleVi : pack.lectureTitleEn}
          </h3>
          <p className="al-label text-[#C7D4E6]">{t('realm3d.lectureIntro')}</p>

          <ul className="space-y-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            {(locale === 'vi' ? pack.lectureBulletsVi : pack.lectureBulletsEn).map((line, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#E6C24A]" />
                <MathLatexView content={line} compact />
              </li>
            ))}
          </ul>

          <InteractiveMathLab zone={realmState.zone} />

          <button
            type="button"
            disabled={saving}
            onClick={handleCompleteLecture}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.lectureCompleteBtn')}
          </button>
        </div>
      )}

      {/* STEP 3: ARENA MINI-GAME */}
      {activeStep === 3 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.duelIntro')}</p>

          {!duelStarted ? (
            <button
              type="button"
              onClick={() => {
                setDuelStarted(true);
                setDuelIndex(0);
                setDuelCombo(0);
                setDuelCorrect(0);
                setDuelSeconds(45);
                setDuelFinished(false);
              }}
              className="al-body inline-flex items-center gap-2 rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <Play className="h-4 w-4" />
              {t('realm3d.duelStartBtn')}
            </button>
          ) : duelFinished ? (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-300">
                <Award className="h-5 w-5" />
                <span className="al-body font-semibold text-emerald-200">
                  {t('realm3d.duelDone')} ({duelCorrect}/{pack.duel.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveStep(4)}
                  className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
                >
                  {t('realm3d.duelNextBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuelIndex(0);
                    setDuelCombo(0);
                    setDuelCorrect(0);
                    setDuelSeconds(45);
                    setDuelFinished(false);
                  }}
                  className="al-label rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
                >
                  {t('realm3d.duelRetryBtn')}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="al-label inline-flex items-center gap-1.5 text-[#E6C24A]">
                  <Timer className="h-4 w-4" /> {t('realm3d.duelTimer')}: {duelSeconds}s
                </span>
                <span className="al-label inline-flex items-center gap-1.5 text-emerald-400">
                  <Flame className="h-4 w-4" /> {t('realm3d.duelCombo')}: x{duelCombo}
                </span>
                <span className="al-label">
                  {duelIndex + 1} / {pack.duel.length}
                </span>
              </div>

              <div className="rounded-lg border border-[#24324A] bg-[#131D2E] p-4">
                <MathLatexView
                  content={
                    locale === 'vi'
                      ? pack.duel[duelIndex].promptVi
                      : pack.duel[duelIndex].promptEn
                  }
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {pack.duel[duelIndex].options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => handleDuelAnswer(optIdx)}
                    className="rounded-lg border border-[#2E4161] bg-[#131D2E] px-4 py-3 text-left transition hover:border-[#E6C24A]"
                  >
                    <MathLatexView content={opt} compact />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4: UNLOCK MASTERY TEST */}
      {activeStep === 4 && (
        <div className="space-y-4">
          <p className="al-body text-[#C7D4E6]">{t('realm3d.testIntro')}</p>

          {pack.masteryTest.map((q, idx) => (
            <div key={q.id} className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-3">
              <div className="font-medium text-[#E6C24A]">
                {idx + 1}.{' '}
                <MathLatexView content={locale === 'vi' ? q.promptVi : q.promptEn} compact />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = testAnswers[q.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setTestAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                      className={
                        chosen
                          ? 'rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 px-3 py-2 text-left'
                          : 'rounded-lg border border-[#2E4161] bg-[#131D2E] px-3 py-2 text-left hover:border-[#38A3C7]'
                      }
                    >
                      <MathLatexView content={opt} compact />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {testOutcome && (
            <div
              className={
                testOutcome.passed
                  ? 'al-body rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-4 py-3 text-emerald-200'
                  : 'al-body rounded-lg border border-amber-500/50 bg-amber-950/40 px-4 py-3 text-amber-200'
              }
            >
              <strong>{testOutcome.scorePercent}%</strong> —{' '}
              {testOutcome.passed ? t('realm3d.testPassed') : t('realm3d.testFailed')}
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSubmitMasteryTest}
            className="al-body rounded-lg bg-[#E6C24A] px-5 py-2.5 font-semibold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
          >
            {t('realm3d.testSubmitBtn')}
          </button>
        </div>
      )}
    </section>
  );
}
