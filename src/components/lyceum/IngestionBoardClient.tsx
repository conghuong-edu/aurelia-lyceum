'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileCode2, Image as ImageIcon, Layers, Save, ShieldAlert, Upload } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  parseExTestLatex,
  sanitizeSvgMarkup,
  type CognitiveLevel,
  type ParsedQuestion,
  type VisibilityScope,
} from '@/modules/latex-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { DualHorizontalScrollContainer } from '@/components/ui/DualHorizontalScrollContainer';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';

export interface TaxonomyNodeOption {
  id: string;
  path_slug: string;
  node_type: string;
  title_vi: string;
  title_en: string;
}

interface StagingRow extends ParsedQuestion {
  curriculumNodeId: string;
  topicNodeId: string;
  cognitiveLevel: CognitiveLevel;
  visibilityScope: VisibilityScope;
  isDuplicateDb: boolean;
  isDuplicateBatch: boolean;
}

const SAMPLE_EX_TEST = [
  '\\begin{ex}%[2D1N1-1]',
  'Cho hàm số $y = x^3 - 3x^2 + 2$ có bảng biến thiên như sau:',
  '\\begin{tikzpicture}',
  '\\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5]{$x$/0.6,$y\x27$/0.6,$y$/2}{$-\\infty$,$0$,$2$,$+\\infty$}',
  '\\tkzTabLine{,+,0,-,0,+,}',
  '\\end{tikzpicture}',
  'Hàm số đạt cực đại tại điểm nào?',
  '\\choice',
  '{\\True $x = 0$}',
  '{$x = 2$}',
  '{$x = 1$}',
  '{$x = -2$}',
  '\\loigiai{Quan sát bảng biến thiên, $y\x27$ đổi dấu từ dương sang âm qua $x = 0$ nên hàm số đạt cực đại tại $x = 0$.}',
  '\\end{ex}',
  '',
  '\\begin{ex}%[2D1H2-2]',
  'Xét tính đúng sai của các mệnh đề sau đối với hàm số $f(x) = \\dfrac{2x-1}{x+1}$:',
  '\\choiceTF',
  '{\\True Tập xác định của hàm số là $D = \\mathbb{R}\\setminus\\{-1\\}$}',
  '{\\True Đạo hàm $f\x27(x) = \\dfrac{3}{(x+1)^2} > 0$ với mọi $x \\neq -1$}',
  '{Đồ thị hàm số có tiệm cận ngang $y = 1$}',
  '{Hàm số có một điểm cực tiểu}',
  '\\loigiai{Đồ thị có tiệm cận ngang $y = 2$ và hàm số đồng biến trên từng khoảng xác định nên không có cực trị.}',
  '\\end{ex}',
  '',
  '\\begin{ex}%[2D1V3-1]',
  'Tìm giá trị lớn nhất $M$ của hàm số $y = -x^2 + 4x + 5$ trên đoạn $[0; 3]$.',
  '\\shortans{9}',
  '\\loigiai{Ta có $y\x27 = -2x + 4 = 0 \\Leftrightarrow x = 2 \\in [0;3]$. Tính $y(0)=5, y(2)=9, y(3)=8 \\Rightarrow M = 9$.}',
  '\\end{ex}',
].join('\n');

const PAGE_SIZE = 5;

export function IngestionBoardClient({
  curriculumNodes,
  topicNodes,
  initialExistingHashes,
}: {
  curriculumNodes: TaxonomyNodeOption[];
  topicNodes: TaxonomyNodeOption[];
  initialExistingHashes: string[];
}) {
  const { locale, t } = useAppContext();
  const [sourceTex, setSourceTex] = useState('');
  const [rows, setRows] = useState<StagingRow[]>([]);
  const [existingHashes, setExistingHashes] = useState<Set<string>>(
    () => new Set(initialExistingHashes)
  );
  const [page, setPage] = useState(1);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const defaultCurrId = curriculumNodes[0]?.id ?? '';
  const defaultTopicId = topicNodes[0]?.id ?? '';

  const runParse = (texInput: string) => {
    const batch = parseExTestLatex(texInput);
    const seen = new Set<string>();
    const nextRows: StagingRow[] = batch.items.map((item) => {
      const isDuplicateBatch = seen.has(item.contentHash);
      seen.add(item.contentHash);
      return {
        ...item,
        curriculumNodeId: defaultCurrId,
        topicNodeId: defaultTopicId,
        cognitiveLevel: item.inferredLevel,
        visibilityScope: 'private',
        isDuplicateDb: existingHashes.has(item.contentHash),
        isDuplicateBatch,
      };
    });
    setRows(nextRows);
    setPage(1);
    setBanner(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSourceTex(text);
    runParse(text);
  };

  const handlePasteImage = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData.items);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (!imgItem) return;
    e.preventDefault();

    const file = imgItem.getAsFile();
    if (!file) return;

    setOcrStatus(t('ingest.ocrBusy'));
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      const res = await fetch('/api/ai/ocr-latex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
      });
      const data = (await res.json()) as { latex?: string; error?: string };
      if (!res.ok || !data.latex) {
        setOcrStatus(data.error === 'MISSING_GEMINI_KEY' ? t('ingest.ocrNoKey') : data.error || 'OCR Error');
        return;
      }
      const combined = sourceTex ? `${sourceTex}\n\n${data.latex}` : data.latex;
      setSourceTex(combined);
      runParse(combined);
      setOcrStatus(t('ingest.ocrReady'));
    };
    reader.readAsDataURL(file);
  };

  const updateRow = (index: number, patch: Partial<StagingRow>) => {
    setRows((prev) => prev.map((r) => (r.index === index ? { ...r, ...patch } : r)));
  };

  const handleReplaceSvg = async (rowIndex: number, slotKey: string, file: File) => {
    const rawSvg = await file.text();
    const cleanSvg = sanitizeSvgMarkup(rawSvg);
    setRows((prev) =>
      prev.map((r) =>
        r.index === rowIndex
          ? {
              ...r,
              assets: r.assets.map((a) =>
                a.slotKey === slotKey ? { ...a, svgContent: cleanSvg, renderStatus: 'ready' } : a
              ),
            }
          : r
      )
    );
  };

  const stats = useMemo(() => {
    const valid = rows.filter((r) => r.guardrails.passed && !r.isDuplicateDb && !r.isDuplicateBatch).length;
    const dupes = rows.filter((r) => r.isDuplicateDb || r.isDuplicateBatch).length;
    const assets = rows.reduce((acc, r) => acc + r.assets.length, 0);
    return { total: rows.length, valid, dupes, assets };
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pagedRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCommitBatch = async () => {
    const committable = rows.filter(
      (r) => r.guardrails.passed && !r.isDuplicateDb && !r.isDuplicateBatch
    );
    if (committable.length === 0) return;

    if (committable.some((r) => !r.curriculumNodeId || !r.topicNodeId)) {
      setBanner({ kind: 'err', text: t('ingest.saveNeedTaxonomy') });
      return;
    }

    setSaving(true);
    setBanner(null);
    try {
      const res = await fetch('/api/lyceum/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: 'tex',
          items: committable.map((r) => ({
            rawTex: r.rawTex,
            format: r.format,
            cognitiveLevel: r.cognitiveLevel,
            visibilityScope: r.visibilityScope,
            curriculumNodeId: r.curriculumNodeId,
            topicNodeId: r.topicNodeId,
            stem: r.stem,
            options: r.options,
            solutionTex: r.solutionTex,
            answerKey: r.answerKey,
            assets: r.assets,
          })),
        }),
      });
      const json = (await res.json()) as { savedCount?: number; duplicateHits?: number; error?: string };
      if (!res.ok) {
        setBanner({ kind: 'err', text: json.error || 'Commit failed' });
        return;
      }

      const nextSet = new Set(existingHashes);
      committable.forEach((r) => nextSet.add(r.contentHash));
      setExistingHashes(nextSet);
      setRows((prev) =>
        prev.map((r) => (nextSet.has(r.contentHash) ? { ...r, isDuplicateDb: true } : r))
      );
      setBanner({
        kind: 'ok',
        text: `${t('ingest.saveSuccess')} (${json.savedCount ?? 0})`,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="al-heading text-[#E6C24A]">{t('ingest.pageTitle')}</h1>
            <p className="al-label mt-1">{t('ingest.pageSubtitle')}</p>
          </div>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {t('ingest.batchRecommendation')}
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-2.5">
            <label className="al-label block">{t('ingest.sourceLabel')}</label>
            <textarea
              value={sourceTex}
              onChange={(e) => setSourceTex(e.target.value)}
              rows={7}
              placeholder="\begin{ex} ... \choice{\True ...}{...}{...}{...} \loigiai{...} \end{ex}"
              className="al-scrollbar w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 font-mono text-[13px] text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => runParse(sourceTex)}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320] hover:bg-[#F3D35E]"
              >
                <FileCode2 className="h-4 w-4" />
                {t('ingest.parseNowBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceTex(SAMPLE_EX_TEST);
                  runParse(SAMPLE_EX_TEST);
                }}
                className="al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
              >
                <Layers className="h-4 w-4 text-[#E6C24A]" />
                {t('ingest.loadSampleBtn')}
              </button>
              <label className="al-label flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#1E6F8C]">
                <Upload className="h-4 w-4 text-[#1E6F8C]" />
                {t('ingest.uploadTexBtn')}
                <input type="file" accept=".tex,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div
            onPaste={handlePasteImage}
            tabIndex={0}
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E6C24A]/50 bg-[#0B1320]/70 p-4 text-center outline-none focus:border-[#E6C24A]"
          >
            <ImageIcon className="h-8 w-8 text-[#E6C24A]" />
            <p className="al-label mt-2.5 text-[#F1ECE1]/90">{t('ingest.pasteImageZone')}</p>
            {ocrStatus && <p className="al-label mt-2 text-[#E6C24A]">{ocrStatus}</p>}
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryTotal')}</div>
          <div className="mt-1 text-2xl font-semibold text-[#F1ECE1]">{stats.total}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryValid')}</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">{stats.valid}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryDuplicates')}</div>
          <div className="mt-1 text-2xl font-semibold text-amber-400">{stats.dupes}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryAssets')}</div>
          <div className="mt-1 text-2xl font-semibold text-[#E6C24A]">{stats.assets}</div>
        </div>
      </div>

      {banner && (
        <div
          className={
            banner.kind === 'ok'
              ? 'al-body rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-4 py-3 text-emerald-200'
              : 'al-body rounded-lg border border-red-500/50 bg-red-950/40 px-4 py-3 text-red-200'
          }
        >
          {banner.text}
        </div>
      )}

      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="al-label">{t('ui.scrollHint')}</p>
          <button
            type="button"
            disabled={saving || stats.valid === 0}
            onClick={handleCommitBatch}
            className="al-label flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-semibold text-[#0B1320] disabled:opacity-40 hover:bg-[#F3D35E]"
          >
            <Save className="h-4 w-4" />
            {saving ? t('ingest.savingBtn') : `${t('ingest.saveBatchBtn')} (${stats.valid})`}
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="al-body py-10 text-center text-[#9FB0C8]">{t('ingest.noItemsYet')}</p>
        ) : (
          <>
            <DualHorizontalScrollContainer>
              <table className="w-[1260px] border-collapse text-left align-top">
                <thead>
                  <tr className="border-b border-[#24324A] bg-[#0B1320]">
                    <th className="al-label w-12 px-3 py-2.5">{t('ingest.colIndex')}</th>
                    <th className="al-label w-[460px] px-3 py-2.5">{t('ingest.colPreview')}</th>
                    <th className="al-label w-56 px-3 py-2.5">{t('ingest.colFormat')}</th>
                    <th className="al-label w-64 px-3 py-2.5">{t('ingest.colTaxonomy')}</th>
                    <th className="al-label w-48 px-3 py-2.5">{t('ingest.colLevelScope')}</th>
                    <th className="al-label w-52 px-3 py-2.5">{t('ingest.colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {pagedRows.map((row) => {
                    const isDupe = row.isDuplicateDb || row.isDuplicateBatch;
                    return (
                      <tr key={row.index} className="hover:bg-[#0B1320]/40">
                        <td className="al-body px-3 py-3 font-semibold text-[#E6C24A]">{row.index}</td>
                        <td className="px-3 py-3">
                          <MathLatexView content={row.stem} assets={row.assets} compact />
                          {row.options.length > 0 && (
                            <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                              {row.options.map((opt, optIdx) => {
                                const isRight =
                                  row.format === 'mcq_4'
                                    ? row.answerKey.correctIndex === optIdx
                                    : Boolean(row.answerKey.correctFlags?.[optIdx]);
                                const prefix =
                                  row.format === 'mcq_4'
                                    ? ['A', 'B', 'C', 'D'][optIdx]
                                    : ['a', 'b', 'c', 'd'][optIdx];
                                return (
                                  <li
                                    key={optIdx}
                                    className={
                                      isRight
                                        ? 'rounded border border-emerald-500/50 bg-emerald-950/30 px-2.5 py-1.5'
                                        : 'rounded border border-[#24324A] bg-[#0B1320]/60 px-2.5 py-1.5'
                                    }
                                  >
                                    <span className="al-label mr-1.5 font-semibold text-[#E6C24A]">
                                      {prefix}.
                                    </span>
                                    <MathLatexView content={opt} assets={row.assets} compact />
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                          {row.assets.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {row.assets.map((a) => (
                                <label
                                  key={a.slotKey}
                                  className="al-label cursor-pointer rounded border border-[#1E6F8C] bg-[#0B1320] px-2 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
                                >
                                  {t('ingest.uploadSvgBtn')} ({a.slotKey})
                                  <input
                                    type="file"
                                    accept=".svg"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleReplaceSvg(row.index, a.slotKey, f);
                                    }}
                                  />
                                </label>
                              ))}
                            </div>
                          )}
                          {row.solutionTex && (
                            <details className="mt-2">
                              <summary className="al-label cursor-pointer text-[#1E6F8C]">
                                {t('ingest.solutionLabel')}
                              </summary>
                              <div className="mt-1.5 rounded border border-[#24324A] bg-[#0B1320]/70 p-2.5">
                                <MathLatexView content={row.solutionTex} assets={row.assets} compact />
                              </div>
                            </details>
                          )}
                        </td>
                        <td className="px-3 py-3 space-y-1.5">
                          <span className="al-label inline-block rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 text-[#E6C24A]">
                            {row.format}
                          </span>
                          <div className="al-label text-[#F1ECE1]">
                            {row.format === 'mcq_4' && `Key: ${row.answerKey.correctLetter ?? 'MISSING'}`}
                            {row.format === 'true_false' &&
                              `Key: ${(row.answerKey.correctFlags ?? []).map((v) => (v ? 'Đ' : 'S')).join('-')}`}
                            {row.format === 'short_answer' && `Key: ${row.answerKey.shortAnswer ?? 'MISSING'}`}
                          </div>
                          {row.metadataTag && <div className="al-label">ID: {row.metadataTag}</div>}
                        </td>
                        <td className="px-3 py-3 space-y-2">
                          <select
                            value={row.curriculumNodeId}
                            onChange={(e) => updateRow(row.index, { curriculumNodeId: e.target.value })}
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            {curriculumNodes.map((n) => (
                              <option key={n.id} value={n.id}>
                                {locale === 'vi' ? n.title_vi : n.title_en}
                              </option>
                            ))}
                          </select>
                          <select
                            value={row.topicNodeId}
                            onChange={(e) => updateRow(row.index, { topicNodeId: e.target.value })}
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            {topicNodes.map((n) => (
                              <option key={n.id} value={n.id}>
                                {locale === 'vi' ? n.title_vi : n.title_en}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3 space-y-2">
                          <select
                            value={row.cognitiveLevel}
                            onChange={(e) =>
                              updateRow(row.index, { cognitiveLevel: e.target.value as CognitiveLevel })
                            }
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            <option value="NB">NB</option>
                            <option value="TH">TH</option>
                            <option value="VD">VD</option>
                            <option value="VDC">VDC</option>
                          </select>
                          <select
                            value={row.visibilityScope}
                            onChange={(e) =>
                              updateRow(row.index, { visibilityScope: e.target.value as VisibilityScope })
                            }
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            <option value="private">{t('ingest.scopePrivate')}</option>
                            <option value="shared_public">{t('ingest.scopeShared')}</option>
                            <option value="exchange_gated">{t('ingest.scopeExchange')}</option>
                          </select>
                        </td>
                        <td className="px-3 py-3 space-y-1.5">
                          {isDupe ? (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-amber-950/60 px-2 py-0.5 text-amber-300">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {t('ingest.statusDuplicate')}
                            </span>
                          ) : row.guardrails.passed ? (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t('ingest.statusOk')}
                            </span>
                          ) : (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-red-950/60 px-2 py-0.5 text-red-300">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {t('ingest.statusError')}
                            </span>
                          )}
                          <div className="al-label font-mono text-[11px]">
                            SHA: {row.contentHash.slice(0, 12)}…
                          </div>
                          {row.guardrails.errors.map((err, i) => (
                            <p key={i} className="al-label text-red-300">
                              • {err}
                            </p>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </DualHorizontalScrollContainer>

            <CenteredNumericPagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
