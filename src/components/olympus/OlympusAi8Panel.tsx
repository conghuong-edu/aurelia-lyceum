'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  Database,
  KeyRound,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  summarizeOlympusAiMetrics,
  type AiIntent,
  type AiOrchestratorResult,
  type ByokConfigSafe,
  type ByokProvider,
  type RawAiUsageLogRow,
} from '@/modules/ai-orchestrator';

export interface OlympusSystemPromptRow {
  task_type: AiIntent;
  version: number;
  prompt_vi: string;
  prompt_en: string;
}

export interface OlympusCacheRow {
  id: string;
  prompt_hash: string;
  task_type: string;
  hit_count: number;
  expires_at: string;
}

interface Props {
  initialLogs: RawAiUsageLogRow[];
  initialCache: OlympusCacheRow[];
  initialByok: ByokConfigSafe | null;
  initialPrompts: OlympusSystemPromptRow[];
}

export function OlympusAi8Panel({
  initialLogs,
  initialCache,
  initialByok,
  initialPrompts,
}: Props) {
  const { locale, t } = useAppContext();

  const [logs, setLogs] = useState<RawAiUsageLogRow[]>(initialLogs);
  const [cacheRows] = useState<OlympusCacheRow[]>(initialCache);
  const [notice, setNotice] = useState<string | null>(null);

  // Live 8-layer console state
  const [prompt, setPrompt] = useState('');
  const [zoneContext, setZoneContext] = useState<'general' | 'lyceum' | 'alexandria' | 'atlantis'>('lyceum');
  const [running, setRunning] = useState(false);
  const [aiResult, setAiResult] = useState<AiOrchestratorResult | null>(null);

  // Layer 1 BYOK state
  const [byokConfig, setByokConfig] = useState<ByokConfigSafe | null>(initialByok);
  const [provider, setProvider] = useState<ByokProvider>(initialByok?.provider ?? 'gemini');
  const [defaultModel, setDefaultModel] = useState(initialByok?.defaultModel ?? 'gemini-2.5-flash');
  const [budgetCap, setBudgetCap] = useState(initialByok?.monthlyBudgetCap ?? 5);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [byokBusy, setByokBusy] = useState(false);

  // Layer 2 System Prompt state
  const [prompts, setPrompts] = useState<OlympusSystemPromptRow[]>(initialPrompts);
  const [selectedTask, setSelectedTask] = useState<AiIntent>(
    initialPrompts[0]?.task_type ?? 'math_hint'
  );
  const currentPromptObj = prompts.find((p) => p.task_type === selectedTask);
  const [editPromptVi, setEditPromptVi] = useState(currentPromptObj?.prompt_vi ?? '');
  const [editPromptEn, setEditPromptEn] = useState(currentPromptObj?.prompt_en ?? '');
  const [promptBusy, setPromptBusy] = useState(false);

  const metrics = useMemo(() => summarizeOlympusAiMetrics(logs), [logs]);

  const handleSelectPromptTask = (task: AiIntent) => {
    setSelectedTask(task);
    const found = prompts.find((p) => p.task_type === task);
    setEditPromptVi(found?.prompt_vi ?? '');
    setEditPromptEn(found?.prompt_en ?? '');
  };

  const handleRunPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setRunning(true);
    setNotice(null);
    try {
      const res = await fetch('/api/ai/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, locale, zoneContext }),
      });
      if (res.ok) {
        const data = (await res.json()) as AiOrchestratorResult;
        setAiResult(data);
        setLogs((prev) => [
          {
            id: 'live-' + (prev.length + 1),
            layer_route: data.layerRoute,
            model_used: data.modelUsed,
            tokens_in: data.tokensIn,
            tokens_out: data.tokensOut,
            latency_ms: data.latencyMs,
            guardrail_passed: data.guardrailPassed,
            eval_score: data.evalScore,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSaveByok = async (e: React.FormEvent) => {
    e.preventDefault();
    setByokBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/ai/byok', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          apiKey: apiKeyInput.trim() || undefined,
          defaultModel,
          monthlyBudgetCap: Number(budgetCap),
        }),
      });
      const json = (await res.json()) as { config?: ByokConfigSafe; error?: string };
      if (!res.ok || !json.config) {
        setNotice(json.error || 'BYOK save failed');
        return;
      }
      setByokConfig(json.config);
      setApiKeyInput('');
      setNotice('Đã mã hóa AES-256-GCM và lưu cấu hình BYOK an toàn vào user_ai_configs.');
    } finally {
      setByokBusy(false);
    }
  };

  const handleDeleteByok = async () => {
    setByokBusy(true);
    try {
      const res = await fetch('/api/ai/byok', { method: 'DELETE' });
      if (res.ok) {
        setByokConfig(null);
        setNotice('Đã xóa khóa BYOK khỏi user_ai_configs.');
      }
    } finally {
      setByokBusy(false);
    }
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromptBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/olympus/prompts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType: selectedTask,
          promptVi: editPromptVi,
          promptEn: editPromptEn,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; version?: number; error?: string };
      if (!res.ok || !json.ok) {
        setNotice(json.error || 'Prompt save failed');
        return;
      }
      setPrompts((prev) =>
        prev.map((p) =>
          p.task_type === selectedTask
            ? {
                ...p,
                version: json.version ?? p.version + 1,
                prompt_vi: editPromptVi,
                prompt_en: editPromptEn,
              }
            : p
        )
      );
      setNotice('Đã cập nhật System Prompt cho ' + selectedTask + ' (v' + (json.version ?? 1) + ').');
    } finally {
      setPromptBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Layer 8 AI Telemetry KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#2E4161] bg-[#0B1320] px-4 py-3">
          <div className="al-label flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-[#38A3C7]" />
            {t('olympus9.kpiTotalCalls')}
          </div>
          <div className="mt-1 text-xl font-bold text-[#E6C24A]">
            {metrics.totalCalls}{' '}
            <span className="al-label font-normal">({metrics.avgLatencyMs}ms TB)</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#0B1320] px-4 py-3">
          <div className="al-label flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-emerald-400" />
            {t('olympus9.kpiCacheHitRate')}
          </div>
          <div className="mt-1 text-xl font-bold text-emerald-400">
            {metrics.cacheHitRatePercent}%
          </div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#0B1320] px-4 py-3">
          <div className="al-label flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('olympus9.kpiGuardrailRate')}
          </div>
          <div className="mt-1 text-xl font-bold text-[#F1ECE1]">
            {metrics.guardrailPassRatePercent}%
          </div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#0B1320] px-4 py-3">
          <div className="al-label flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('olympus9.kpiAvgEval')}
          </div>
          <div className="mt-1 text-xl font-bold text-[#E6C24A]">
            {metrics.avgEvalScore.toFixed(2)} / 1.00
          </div>
        </div>
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Row 1: 8-Layer Orchestrator Console + BYOK AES-256-GCM */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <section className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">{t('olympus9.consoleTitle')}</h2>
            </div>
            <select
              value={zoneContext}
              onChange={(e) =>
                setZoneContext(
                  e.target.value as 'general' | 'lyceum' | 'alexandria' | 'atlantis'
                )
              }
              className="al-label rounded border border-[#33486B] bg-[#0B1320] px-2.5 py-1 text-[#F1ECE1]"
            >
              <option value="lyceum">Lyceum</option>
              <option value="alexandria">Alexandria</option>
              <option value="atlantis">Atlantis</option>
              <option value="general">General</option>
            </select>
          </div>

          <form onSubmit={handleRunPipeline} className="space-y-2.5">
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('olympus9.promptPlaceholder')}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] p-3 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
            <button
              type="submit"
              disabled={running}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {running ? t('olympus9.running') : t('olympus9.runBtn')}
            </button>
          </form>

          {aiResult && (
            <div className="space-y-3 pt-1">
              <div className="rounded-lg border border-[#E6C24A]/40 bg-[#0B1320] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 al-label">
                  <span className="font-semibold text-[#38A3C7]">
                    {aiResult.layerRoute} · {aiResult.modelUsed}
                  </span>
                  <span className="font-semibold text-[#E6C24A]">
                    Eval {aiResult.evalScore.toFixed(2)} · {aiResult.estimatedCostVnd}đ ·{' '}
                    {aiResult.latencyMs}ms
                  </span>
                </div>
                <MathLatexView content={aiResult.answer} />
              </div>

              {aiResult.ragHits.length > 0 && (
                <div className="space-y-1">
                  <div className="al-label font-semibold text-[#38A3C7]">
                    {t('olympus9.ragHitsTitle')}
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-3">
                    {aiResult.ragHits.map((h) => (
                      <div
                        key={h.id}
                        className="al-label rounded border border-[#24324A] bg-[#0B1320] p-2"
                      >
                        <div className="font-semibold text-[#F1ECE1] truncate">{h.title}</div>
                        <div className="text-[11px] text-[#E6C24A]">
                          {h.sourceType} · sim {h.score}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="al-label font-semibold text-[#E6C24A]">
                  {t('olympus9.traceTitle')}
                </div>
                {aiResult.layerTrace.map((step) => (
                  <div
                    key={step.layer}
                    className="al-label flex items-center justify-between gap-2 rounded border border-[#24324A] bg-[#0B1320] px-3 py-1.5"
                  >
                    <span className="font-medium text-[#F1ECE1] shrink-0">{step.name}</span>
                    <span className="text-[#C7D4E6] truncate">{step.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Layer 1: BYOK Encrypted Config */}
        <section className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#E6C24A]" />
            <h2 className="al-body font-semibold text-[#E6C24A]">{t('olympus9.byokTitle')}</h2>
          </div>
          <p className="al-label text-[#C7D4E6]">{t('olympus9.byokSubtitle')}</p>

          <div className="al-label rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2">
            {byokConfig?.hasKey ? (
              <span>
                {t('olympus9.byokSavedMask')}{' '}
                <strong className="font-mono text-[#E6C24A]">{byokConfig.maskedKey}</strong> (
                {byokConfig.provider} · {byokConfig.defaultModel})
              </span>
            ) : (
              <span>{t('olympus9.byokNoKey')}</span>
            )}
          </div>

          <form onSubmit={handleSaveByok} className="space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="al-label block">
                {t('olympus9.byokProvider')}
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as ByokProvider)}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-2.5 py-1.5 text-[#F1ECE1]"
                >
                  <option value="gemini">Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                </select>
              </label>

              <label className="al-label block">
                {t('olympus9.byokBudget')}
                <input
                  type="number"
                  min={0}
                  max={5000}
                  step={0.5}
                  value={budgetCap}
                  onChange={(e) => setBudgetCap(Number(e.target.value))}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-2.5 py-1.5 text-[#F1ECE1]"
                />
              </label>
            </div>

            <label className="al-label block">
              {t('olympus9.byokModel')}
              <input
                required
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
              />
            </label>

            <label className="al-label block">
              {t('olympus9.byokKeyLabel')}
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza... / sk-..."
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
              />
            </label>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                disabled={byokBusy}
                className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {t('olympus9.byokSaveBtn')}
              </button>
              {byokConfig?.hasKey && (
                <button
                  type="button"
                  disabled={byokBusy}
                  onClick={handleDeleteByok}
                  className="al-label inline-flex items-center gap-1.5 rounded-lg border border-red-400/60 bg-red-950/40 px-3 py-2 text-red-200 hover:bg-red-900/60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t('olympus9.byokDeleteBtn')}
                </button>
              )}
            </div>
          </form>
        </section>
      </div>

      {/* Row 2: Layer 2 System Prompt Manager + Layer 7/8 Logs & Cache */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <section className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <h2 className="al-body font-semibold text-[#E6C24A]">{t('olympus9.promptsTitle')}</h2>
          <div className="flex flex-wrap gap-1.5">
            {prompts.map((p) => (
              <button
                key={p.task_type}
                type="button"
                onClick={() => handleSelectPromptTask(p.task_type)}
                className={
                  selectedTask === p.task_type
                    ? 'al-label rounded-md bg-[#E6C24A] px-2.5 py-1 font-bold text-[#0B1320]'
                    : 'al-label rounded-md border border-[#2E4161] bg-[#0B1320] px-2.5 py-1 text-[#F1ECE1]'
                }
              >
                {p.task_type} (v{p.version})
              </button>
            ))}
          </div>

          <form onSubmit={handleSavePrompt} className="space-y-2.5">
            <label className="al-label block">
              System Prompt (VI)
              <textarea
                rows={3}
                required
                value={editPromptVi}
                onChange={(e) => setEditPromptVi(e.target.value)}
                className="al-label mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
              />
            </label>
            <label className="al-label block">
              System Prompt (EN)
              <textarea
                rows={3}
                required
                value={editPromptEn}
                onChange={(e) => setEditPromptEn(e.target.value)}
                className="al-label mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
              />
            </label>
            <button
              type="submit"
              disabled={promptBusy}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {t('olympus9.promptSaveBtn')}
            </button>
          </form>
        </section>

        <section className="space-y-4 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <div>
            <h2 className="al-body mb-2 font-semibold text-[#E6C24A]">{t('olympus9.logsTitle')}</h2>
            {logs.length === 0 ? (
              <p className="al-label">{t('olympus9.noLogs')}</p>
            ) : (
              <div className="al-scrollbar max-h-56 overflow-auto">
                <table className="w-full min-w-[520px] text-left">
                  <thead>
                    <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                      <th className="py-1.5 pr-2">Route</th>
                      <th className="py-1.5 pr-2">Model</th>
                      <th className="py-1.5 pr-2">Tokens</th>
                      <th className="py-1.5 pr-2">Latency</th>
                      <th className="py-1.5">Eval</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#24324A]">
                    {logs.slice(0, 20).map((row) => (
                      <tr key={row.id} className="al-label text-[#F1ECE1]">
                        <td className="py-1.5 pr-2 font-mono">{row.layer_route}</td>
                        <td className="py-1.5 pr-2 text-[#38A3C7]">{row.model_used}</td>
                        <td className="py-1.5 pr-2">
                          {row.tokens_in}/{row.tokens_out}
                        </td>
                        <td className="py-1.5 pr-2">{row.latency_ms}ms</td>
                        <td className="py-1.5 font-semibold text-[#E6C24A]">
                          {row.eval_score ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t border-[#24324A] pt-3">
            <h3 className="al-label mb-2 font-semibold text-[#38A3C7]">{t('olympus9.cacheTitle')}</h3>
            {cacheRows.length === 0 ? (
              <p className="al-label">{t('olympus9.noCache')}</p>
            ) : (
              <div className="space-y-1.5">
                {cacheRows.slice(0, 6).map((c) => (
                  <div
                    key={c.id}
                    className="al-label flex items-center justify-between rounded border border-[#24324A] bg-[#0B1320] px-3 py-1.5"
                  >
                    <span className="font-mono text-[#F1ECE1]">
                      {c.task_type} · {c.prompt_hash.slice(0, 12)}…
                    </span>
                    <span className="font-semibold text-emerald-400">hits: {c.hit_count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
