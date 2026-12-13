'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  THEME_KATEX_MACROS,
  generateQrKeys,
  parseExTestV3Document,
  type CustomMacroEntry,
} from '@/modules/latex-engine';
import { useAppContext } from '@/i18n/AppProviders';

export interface CustomMacroRow {
  id: string;
  macro_name: string;
  expansion: string;
  category: string;
  description: string;
  is_active: boolean;
  updated_at?: string;
}

interface Props {
  initialMacros: CustomMacroRow[];
}

const SANDBOX_PRESETS: Array<{ id: string; label: string; code: string }> = [
  {
    id: 'groupA',
    label: 'Nhóm A: ex_test v3.1 + Theme + ID6',
    code: [
      '\\begin{dl}[Định lí cực trị]',
      'Nếu $f\x27(x)$ đổi dấu khi qua $x_0$ và $f(x)$ liên tục trên $(-infty; +infty)$ thì $x_0$ là điểm cực trị. Ký hiệu vectơ $\\vt{AB}$, góc $\\widearc[0.85em]{AB}$, hệ $\\heva{x+y=2\\\\x-y=0}$.',
      '\\end{dl}',
      '',
      '\\begin{ex}%[2D1V2-1]',
      'Cho hàm số $y=x^3-3x+1$. Khẳng định nào sau đây đúng trên $(-infty; +infty)$?',
      '\\choice[2]',
      '{\\True Đồng biến trên $(-infty; -1)$ và $(1; +infty)$}',
      '{Nghịch biến trên $\\R$}',
      '{##Cố định: Có 1 cực trị}',
      '{Không có cực trị}',
      '\\loigiai{Ta có $y\x27=3x^2-3=0 \\Leftrightarrow \\hoac{x=-1\\\\x=1}$.}',
      '\\end{ex}',
      '',
      '\\begin{ex}%[2D1H3-2]',
      'Xét tính đúng sai của các mệnh đề sau:',
      '\\choiceTF',
      '{\\True Giá trị cực đại bằng $3$}',
      '{Giá trị cực tiểu bằng $-2$}',
      '{\\True Hàm số đạt cực tiểu tại $x=1$}',
      '{Đồ thị cắt trục tung tại $(0;2)$}',
      '\\end{ex}',
      '',
      '\\begin{ex}%[2D1K4-1]',
      'Tìm giá trị lớn nhất của $f(x)$ (làm tròn đến hàng phần trăm).',
      '\\shortans{$1{,}27$}',
      '\\end{ex}',
    ].join('\n'),
  },
  {
    id: 'groupB_gtv',
    label: 'Nhóm B: graphtabvar + Interval + trucLG',
    code: [
      '\\immini{',
      'Bảng biến thiên và đồ thị của hàm số bậc ba $y=x^3-3x+1$ và phân thức $y=\\dfrac{x^2-2x+2}{x-1}$:',
      '\\BBTbacba{1}{0}{-3}{1}',
      '\\IntervalLR{-1}{1}',
      '}{',
      '\\DTptbachai{1}{-2}{2}{1}{-1}',
      '\\begin{tikzpicture}',
      '\\trucLG',
      '\\pointLG{30}{4}{M}{red}',
      '\\end{tikzpicture}',
      '}',
    ].join('\n'),
  },
  {
    id: 'groupB_tkz',
    label: 'Nhóm B: tkz-tab + tabvar + pst-plot',
    code: [
      '\\begin{tikzpicture}',
      '\\tkzTabInit[lgt=1.2,espcl=2.2]{$x$/0.7,$y\x27$/0.7,$y$/2}{$-\\infty$,$-1$,$1$,$+\\infty$}',
      '\\tkzTabLine{,+,0,-,d,-,0,+,}',
      '\\tkzTabVar{-/$-\\infty$,+/$3$,-D+/$-\\infty$/$+\\infty$,-/$-1$,+/$+\\infty$}',
      '\\tkzTabIma{1}{2}{0}{$1$}',
      '\\draw[red] (0,0) node{$y=2$};',
      '\\end{tikzpicture}',
      '',
      '\\begin{tabvar}{|C|CCCCC|}',
      'x & -\\infty & & 0 & & +\\infty \\\\',
      'y & +\\infty & \\decroit & 0 & \\croit & +\\infty',
      '\\end{tabvar}',
      '',
      '\\begin{pspicture}(-4,-2)(4,5)',
      '\\psplot{-3}{3}{x dup mul 2 div}',
      '\\end{pspicture}',
    ].join('\n'),
  },
  {
    id: 'groupC_casio',
    label: 'Nhóm C: casiovn + luadraw 3D',
    code: [
      '\\begin{luuy}[Quy trình bấm Casio 580VN X]',
      'Nhấn \\menuk \\ninek \\twok \\twok, nhập hệ số rồi nhấn \\equalk, dùng \\shiftk \\calck hoặc \\convertk để đổi phân số, kết thúc bấm \\ack. Phím tổng quát: \\key{OPTN} \\dfrack \\sqrtk \\intk.',
      '\\end{luuy}',
      '',
      '\\begin{luadraw}{name=hinh_chop}',
      'local S = pyramid(4, 2, 3)',
      '\\end{luadraw}',
      '',
      '\\begin{luadraw}{name=dandelin_cut}',
      'local C = cutfacet(cone, plane_dandelin)',
      '\\end{luadraw}',
    ].join('\n'),
  },
];

export function LatexStudioClient({ initialMacros }: Props) {
  const { t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'sandbox' | 'macros'>('sandbox');
  const [source, setSource] = useState<string>(SANDBOX_PRESETS[0].code);
  const [macros, setMacros] = useState<CustomMacroRow[]>(initialMacros);

  const [newName, setNewName] = useState('\\mp');
  const [newExpansion, setNewExpansion] = useState('\\left(#1\\right)');
  const [newCategory, setNewCategory] = useState('Theme.tex');
  const [newDesc, setNewDesc] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeMacroEntries = useMemo<CustomMacroEntry[]>(
    () =>
      macros
        .filter((m) => m.is_active)
        .map((m) => ({
          name: m.macro_name,
          expansion: m.expansion,
          category: m.category,
          description: m.description,
          isActive: m.is_active,
        })),
    [macros]
  );

  const parsedQuestions = useMemo(() => parseExTestV3Document(source), [source]);
  const qrKeys = useMemo(
    () => (parsedQuestions.length > 0 ? generateQrKeys(parsedQuestions, '101') : null),
    [parsedQuestions]
  );

  const handleSaveMacro = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const normalized = newName.startsWith('\\') ? newName : '\\' + newName;

    try {
      const res = await fetch('/api/olympus/latex-macros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          macroName: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          isActive: true,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { macro?: CustomMacroRow };
        const saved: CustomMacroRow = data.macro ?? {
          id: normalized,
          macro_name: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          is_active: true,
        };
        setMacros((prev) => {
          const rest = prev.filter((item) => item.macro_name !== saved.macro_name);
          return [...rest, saved].sort((a, b) => a.macro_name.localeCompare(b.macro_name));
        });
        setStatusMsg(t('latexStudio.savedSupabase'));
      } else {
        // Fallback local session update so Live Sandbox still works immediately
        const localRow: CustomMacroRow = {
          id: 'local-' + normalized,
          macro_name: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          is_active: true,
        };
        setMacros((prev) => [
          ...prev.filter((item) => item.macro_name !== normalized),
          localRow,
        ]);
        setStatusMsg(t('latexStudio.savedLocalFallback'));
      }
    } catch {
      setStatusMsg(t('latexStudio.savedLocalFallback'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMacro = async (macroName: string) => {
    setMacros((prev) => prev.filter((m) => m.macro_name !== macroName));
    await fetch('/api/olympus/latex-macros', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ macroName }),
    }).catch(() => null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 text-[#F1ECE1]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#24324A] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E6C24A]">
            Olympus · Step 10.5
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F1ECE1]">
            {t('latexStudio.title')}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">{t('latexStudio.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/olympus"
            className="rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-2 text-xs font-medium text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            ← Olympus
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={
              'rounded-lg px-4 py-2 text-xs font-semibold transition ' +
              (activeTab === 'sandbox'
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            {t('latexStudio.tabSandbox')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('macros')}
            className={
              'rounded-lg px-4 py-2 text-xs font-semibold transition ' +
              (activeTab === 'macros'
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            {t('latexStudio.tabMacros')} ({Object.keys(THEME_KATEX_MACROS).length + macros.length})
          </button>
        </div>
      </div>

      {activeTab === 'sandbox' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SANDBOX_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSource(preset.code)}
                className="rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs font-medium text-[#E6C24A] hover:border-[#E6C24A]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#E6C24A]">
                  {t('latexStudio.editorLabel')}
                </span>
                <span className="text-[11px] text-[#94A3B8]">0đ · Client Transpiler</span>
              </div>
              <textarea
                value={source}
                onChange={(e) => setSource(e.target.value)}
                rows={22}
                spellCheck={false}
                className="al-scrollbar w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 font-mono text-xs leading-relaxed text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#E6C24A]">
                  {t('latexStudio.previewLabel')}
                </span>
                <span className="text-[11px] text-emerald-400">
                  KaTeX · SVG · Casio · luadraw
                </span>
              </div>
              <div className="al-scrollbar max-h-[540px] overflow-y-auto rounded-lg border border-[#24324A] bg-[#0B1320]/70 p-4">
                <MathLatexView content={source} customMacros={activeMacroEntries} />
              </div>

              {qrKeys && (
                <div className="mt-3 rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#E6C24A]">{t('latexStudio.qrKeysTitle')}</div>
                  <div className="font-mono text-[#F1ECE1]/90">UnT: {qrKeys.unT}</div>
                  <div className="font-mono text-[#F1ECE1]/90">TNMaker: {qrKeys.tnMaker}</div>
                  <div className="font-mono text-[#F1ECE1]/90">QM 2025: {qrKeys.qm2025}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMacro}
            className="lg:col-span-5 rounded-xl border border-[#24324A] bg-[#131D2E] p-5 space-y-3"
          >
            <h2 className="text-base font-semibold text-[#E6C24A]">
              {t('latexStudio.addMacroTitle')}
            </h2>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroName')}</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 font-mono text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroExpansion')}</label>
              <input
                value={newExpansion}
                onChange={(e) => setNewExpansion(e.target.value)}
                required
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 font-mono text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroCategory')}</label>
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroDesc')}</label>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-sm text-[#F1ECE1]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#E6C24A] px-4 py-2 text-sm font-semibold text-[#0B1320] hover:opacity-90 disabled:opacity-60"
            >
              {saving ? '...' : t('latexStudio.saveMacroBtn')}
            </button>
            {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <h2 className="mb-3 text-base font-semibold text-[#E6C24A]">
                {t('latexStudio.customMacrosTitle')} ({macros.length})
              </h2>
              {macros.length === 0 ? (
                <p className="text-xs text-[#94A3B8]">{t('latexStudio.emptyCustomMacros')}</p>
              ) : (
                <div className="space-y-2">
                  {macros.map((m) => (
                    <div
                      key={m.macro_name}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#E6C24A]">{m.macro_name}</span>
                        <span className="mx-2 text-[#94A3B8]">→</span>
                        <span className="font-mono text-[#F1ECE1]">{m.expansion}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMacro(m.macro_name)}
                        className="text-rose-400 hover:underline"
                      >
                        {t('latexStudio.deleteBtn')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <h2 className="mb-3 text-base font-semibold text-[#E6C24A]">
                {t('latexStudio.builtinMacrosTitle')} ({Object.keys(THEME_KATEX_MACROS).length})
              </h2>
              <div className="al-scrollbar grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {Object.entries(THEME_KATEX_MACROS).map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded border border-[#24324A] bg-[#0B1320]/70 px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-[#E6C24A]">{k}</span> → <span className="text-[#94A3B8]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
