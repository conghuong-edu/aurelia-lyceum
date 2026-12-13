'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Download, ExternalLink, Plus, RefreshCw, Shuffle, Sparkles } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  classifyPsychometricQuality,
  exportVariantToTex,
  pickQuestionsForMatrix,
  swapEquivalentQuestion,
  type BankQuestionCandidate,
  type ExamVariantPayload,
  type MatrixCell,
  type PickedMatrixItem,
} from '@/modules/taxonomy-matrix';
import type { CognitiveLevel, QuestionFormat } from '@/modules/latex-engine/types';
import { MathLatexView } from '@/components/math/MathLatexView';
import { DualHorizontalScrollContainer } from '@/components/ui/DualHorizontalScrollContainer';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';
import type { TaxonomyNodeOption } from './IngestionBoardClient';

const PSY_PAGE_SIZE = 8;

export function MatrixStudioClient({
  curriculumNodes,
  topicNodes,
  bankQuestions,
}: {
  curriculumNodes: TaxonomyNodeOption[];
  topicNodes: TaxonomyNodeOption[];
  bankQuestions: BankQuestionCandidate[];
}) {
  const { locale, t } = useAppContext();
  const [tab, setTab] = useState<'builder' | 'psy'>('builder');
  const [examTitle, setExamTitle] = useState('Đề kiểm tra Giải tích — Aurelia Lyceum');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [variantCount, setVariantCount] = useState(4);
  const [cells, setCells] = useState<MatrixCell[]>(() => [
    {
      id: 'cell-1',
      curriculumNodeId: curriculumNodes[0]?.id ?? '',
      topicNodeId: topicNodes[0]?.id ?? '',
      format: 'mcq_4',
      cognitiveLevel: 'NB',
      count: 1,
      pointsPerQuestion: 0.25,
    },
  ]);

  const [picked, setPicked] = useState<PickedMatrixItem[]>([]);
  const [shortfallMsg, setShortfallMsg] = useState<string | null>(null);
  const [swapNotice, setSwapNotice] = useState<string | null>(null);
  const [swapSeq, setSwapSeq] = useState(0);
  const [creating, setCreating] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [generatedVariants, setGeneratedVariants] = useState<ExamVariantPayload[]>([]);
  const [psyPage, setPsyPage] = useState(1);

  const handleAddCell = () => {
    setCells((prev) => [
      ...prev,
      {
        id: `cell-${prev.length + 1}`,
        curriculumNodeId: curriculumNodes[0]?.id ?? '',
        topicNodeId: topicNodes[0]?.id ?? '',
        format: 'mcq_4',
        cognitiveLevel: 'TH',
        count: 1,
        pointsPerQuestion: 0.25,
      },
    ]);
  };

  const updateCell = (id: string, patch: Partial<MatrixCell>) => {
    setCells((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handlePick = () => {
    const res = pickQuestionsForMatrix(cells, bankQuestions, `seed-${Date.now()}`);
    setPicked(res.picked);
    setShortfallMsg(res.shortfalls.length > 0 ? t('matrix.shortfallWarn') : null);
    setSwapSeq((prev) => prev + 1);
    setSwapNotice(null);
  };

  const handleSwap = (index: number) => {
    const currentItem = picked[index];
    if (!currentItem) return;
    const cell = cells.find((c) => c.id === currentItem.cellId);
    if (!cell) return;

    const replacement = swapEquivalentQuestion(picked, index, cell, bankQuestions, `swap-${swapSeq + 1}`);
    if (!replacement) {
      setSwapNotice(t('matrix.noEquivalent'));
      return;
    }
    setPicked((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, question: replacement } : item))
    );
    setSwapNotice(null);
  };

  const handleCreateExam = async () => {
    if (picked.length === 0) return;
    setCreating(true);
    try {
      const res = await fetch('/api/lyceum/matrix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: examTitle,
          durationMinutes,
          variantCount,
          shuffleSeed: `aurelia-${Date.now()}`,
          blueprint: cells,
          selectedQuestionIds: picked.map((p) => p.question.id),
        }),
      });
      const json = (await res.json()) as {
        roomCode?: string;
        variants?: ExamVariantPayload[];
        error?: string;
      };
      if (res.ok && json.roomCode && json.variants) {
        setRoomCode(json.roomCode);
        setGeneratedVariants(json.variants);
      } else {
        setSwapNotice(json.error || 'Failed to publish exam');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadTex = (variant: ExamVariantPayload) => {
    const tex = exportVariantToTex(examTitle, variant);
    const blob = new Blob([tex], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aurelia-made-${variant.variantCode}.tex`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const psyTotalPages = Math.max(1, Math.ceil(bankQuestions.length / PSY_PAGE_SIZE));
  const psyRows = useMemo(
    () => bankQuestions.slice((psyPage - 1) * PSY_PAGE_SIZE, psyPage * PSY_PAGE_SIZE),
    [bankQuestions, psyPage]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <h1 className="al-heading text-[#E6C24A]">{t('matrix.pageTitle')}</h1>
        <p className="al-label mt-1">{t('matrix.pageSubtitle')}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('builder')}
            className={
              tab === 'builder'
                ? 'al-label flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320]'
                : 'al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]'
            }
          >
            <Shuffle className="h-4 w-4" />
            {t('matrix.tabBuilder')}
          </button>
          <button
            type="button"
            onClick={() => setTab('psy')}
            className={
              tab === 'psy'
                ? 'al-label flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320]'
                : 'al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]'
            }
          >
            <BarChart3 className="h-4 w-4" />
            {t('matrix.tabPsychometrics')}
          </button>
        </div>
      </section>

      {tab === 'builder' ? (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5 space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="al-label block mb-1">{t('matrix.examTitleLabel')}</label>
                <input
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
              <div>
                <label className="al-label block mb-1">{t('matrix.durationLabel')}</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
              <div>
                <label className="al-label block mb-1">{t('matrix.variantCountLabel')}</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={variantCount}
                  onChange={(e) => setVariantCount(Number(e.target.value) || 4)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
            </div>

            <DualHorizontalScrollContainer>
              <table className="w-[1040px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#24324A] bg-[#0B1320]">
                    <th className="al-label px-3 py-2">{t('math.curriculumTree')}</th>
                    <th className="al-label px-3 py-2">{t('math.topicTree')}</th>
                    <th className="al-label px-3 py-2">{t('math.questionFormat')}</th>
                    <th className="al-label px-3 py-2">{t('math.cognitiveLevel')}</th>
                    <th className="al-label px-3 py-2">SL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {cells.map((cell) => (
                    <tr key={cell.id}>
                      <td className="px-3 py-2">
                        <select
                          value={cell.curriculumNodeId}
                          onChange={(e) => updateCell(cell.id, { curriculumNodeId: e.target.value })}
                          className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="">—</option>
                          {curriculumNodes.map((n) => (
                            <option key={n.id} value={n.id}>
                              {locale === 'vi' ? n.title_vi : n.title_en}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.topicNodeId}
                          onChange={(e) => updateCell(cell.id, { topicNodeId: e.target.value })}
                          className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="">—</option>
                          {topicNodes.map((n) => (
                            <option key={n.id} value={n.id}>
                              {locale === 'vi' ? n.title_vi : n.title_en}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.format}
                          onChange={(e) =>
                            updateCell(cell.id, { format: e.target.value as QuestionFormat })
                          }
                          className="al-label rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="mcq_4">mcq_4</option>
                          <option value="true_false">true_false</option>
                          <option value="short_answer">short_answer</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.cognitiveLevel}
                          onChange={(e) =>
                            updateCell(cell.id, { cognitiveLevel: e.target.value as CognitiveLevel })
                          }
                          className="al-label rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="NB">NB</option>
                          <option value="TH">TH</option>
                          <option value="VD">VD</option>
                          <option value="VDC">VDC</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={cell.count}
                          onChange={(e) => updateCell(cell.id, { count: Number(e.target.value) || 1 })}
                          className="al-label w-20 rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DualHorizontalScrollContainer>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleAddCell}
                className="al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
              >
                <Plus className="h-4 w-4 text-[#E6C24A]" />
                {t('matrix.addCellBtn')}
              </button>
              <button
                type="button"
                onClick={handlePick}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#1E6F8C] px-4 py-2 font-semibold text-[#F1ECE1]"
              >
                <Sparkles className="h-4 w-4" />
                {t('matrix.pickBtn')}
              </button>
              <button
                type="button"
                disabled={creating || picked.length === 0}
                onClick={handleCreateExam}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320] disabled:opacity-40"
              >
                <Shuffle className="h-4 w-4" />
                {t('matrix.shuffleExportBtn')}
              </button>
            </div>

            {shortfallMsg && <p className="al-label text-amber-300">{shortfallMsg}</p>}
            {swapNotice && <p className="al-label text-amber-300">{swapNotice}</p>}
          </section>

          {roomCode && (
            <section className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="al-body text-emerald-200">
                  {t('matrix.roomCreated')}{' '}
                  <span className="font-mono font-bold text-[#E6C24A]">{roomCode}</span>
                </p>
                <Link
                  href={`/realm/exam/${roomCode}`}
                  className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320]"
                >
                  <ExternalLink className="h-4 w-4" />
                  {t('matrix.openRoomLink')}
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {generatedVariants.map((v) => (
                  <button
                    key={v.variantCode}
                    type="button"
                    onClick={() => handleDownloadTex(v)}
                    className="al-label inline-flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#E6C24A]" />
                    {t('matrix.downloadTexBtn')} {v.variantCode}
                  </button>
                ))}
              </div>
            </section>
          )}

          {picked.length > 0 && (
            <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <DualHorizontalScrollContainer>
                <table className="w-[1040px] border-collapse text-left align-top">
                  <thead>
                    <tr className="border-b border-[#24324A] bg-[#0B1320]">
                      <th className="al-label w-32 px-3 py-2">{t('matrix.colCell')}</th>
                      <th className="al-label px-3 py-2">{t('matrix.colQuestion')}</th>
                      <th className="al-label w-44 px-3 py-2">{t('matrix.colAction')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#24324A]">
                    {picked.map((item, idx) => (
                      <tr key={`${item.cellId}-${item.question.id}`}>
                        <td className="al-label px-3 py-3 text-[#E6C24A]">
                          {item.question.format} · {item.question.cognitiveLevel}
                        </td>
                        <td className="px-3 py-3">
                          <MathLatexView
                            content={item.question.stem}
                            assets={item.question.assets}
                            compact
                          />
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => handleSwap(idx)}
                            className="al-label inline-flex items-center gap-1.5 rounded border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#E6C24A]"
                          >
                            <RefreshCw className="h-3.5 w-3.5 text-[#E6C24A]" />
                            {t('matrix.swapBtn')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </DualHorizontalScrollContainer>
            </section>
          )}
        </div>
      ) : (
        <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
          <DualHorizontalScrollContainer>
            <table className="w-[1100px] border-collapse text-left align-top">
              <thead>
                <tr className="border-b border-[#24324A] bg-[#0B1320]">
                  <th className="al-label w-[420px] px-3 py-2.5">{t('matrix.colQuestion')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.cognitiveLevel')}</th>
                  <th className="al-label px-3 py-2.5">{t('matrix.colAttempts')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.difficultyP')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.discriminationD')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.distractorAnalysis')}</th>
                  <th className="al-label px-3 py-2.5">{t('matrix.colQuality')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24324A]">
                {psyRows.map((q) => {
                  const quality = classifyPsychometricQuality(q.attemptCount, q.pIndex, q.dIndex);
                  const distEntries = Object.entries(q.distractorStats);
                  return (
                    <tr key={q.id}>
                      <td className="px-3 py-3">
                        <MathLatexView content={q.stem} assets={q.assets} compact />
                      </td>
                      <td className="al-label px-3 py-3 text-[#E6C24A]">{q.cognitiveLevel}</td>
                      <td className="al-body px-3 py-3">{q.attemptCount}</td>
                      <td className="al-body px-3 py-3 text-[#E6C24A]">
                        {q.pIndex !== null ? q.pIndex.toFixed(2) : '—'}
                      </td>
                      <td className="al-body px-3 py-3 text-[#1E6F8C]">
                        {q.dIndex !== null ? q.dIndex.toFixed(2) : '—'}
                      </td>
                      <td className="al-label px-3 py-3">
                        {distEntries.length > 0
                          ? distEntries.map(([k, v]) => `${k}: ${v}`).join(' | ')
                          : '—'}
                      </td>
                      <td className="al-label px-3 py-3">{t('matrix.quality_' + quality)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DualHorizontalScrollContainer>

          <CenteredNumericPagination
            currentPage={psyPage}
            totalPages={psyTotalPages}
            onPageChange={setPsyPage}
          />
        </section>
      )}
    </div>
  );
}
