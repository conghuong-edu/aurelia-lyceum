'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Download,
  FileText,
  Receipt,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  buildReceiptNumber,
  calculateTaxBreakdown,
  exportTaxCsv,
  summarizeTaxRevenue,
  type PaymentTransactionItem,
} from '@/modules/billing';
import type { ByokConfigSafe, RawAiUsageLogRow } from '@/modules/ai-orchestrator';
import {
  OlympusAi8Panel,
  type OlympusCacheRow,
  type OlympusSystemPromptRow,
} from './OlympusAi8Panel';

export interface OlympusPendingThread {
  id: string;
  author_label: string;
  title: string;
  content_md: string;
  moderation_status: string;
}

export interface OlympusModLogRow {
  id: string;
  target_type: string;
  action: string;
  reason: string;
  created_at: string;
}

export interface OlympusProfileRow {
  id: string;
  display_name: string;
  role: 'student' | 'teacher' | 'admin';
  membership_tier: string | null;
  is_under_16: boolean | null;
}

interface Props {
  counts: {
    users: number;
    pendingThreads: number;
    payments: number;
    consents: number;
  };
  pendingThreads: OlympusPendingThread[];
  modLogs: OlympusModLogRow[];
  profiles: OlympusProfileRow[];
  transactions: PaymentTransactionItem[];
  aiLogs: RawAiUsageLogRow[];
  aiCache: OlympusCacheRow[];
  byokConfig: ByokConfigSafe | null;
  systemPrompts: OlympusSystemPromptRow[];
}

export function OlympusDashboardClient({
  counts,
  pendingThreads: initialPending,
  modLogs,
  profiles: initialProfiles,
  transactions: initialTx,
  aiLogs,
  aiCache,
  byokConfig,
  systemPrompts,
}: Props) {
  const { t } = useAppContext();
  const [tab, setTab] = useState<'ai8' | 'moderation' | 'revenue' | 'users' | 'modlogs'>('ai8');
  const [pendingThreads, setPendingThreads] = useState<OlympusPendingThread[]>(initialPending);
  const [profiles, setProfiles] = useState<OlympusProfileRow[]>(initialProfiles);
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>(initialTx);
  const [notice, setNotice] = useState<string | null>(null);

  const taxReport = useMemo(() => summarizeTaxRevenue(transactions), [transactions]);

  const handleModerate = async (threadId: string, action: 'approved' | 'rejected') => {
    setNotice(null);
    const res = await fetch('/api/olympus/moderation', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threadId, action }),
    });
    if (res.ok) {
      setPendingThreads((prev) => prev.filter((item) => item.id !== threadId));
      setNotice('Đã cập nhật chủ đề Agora: ' + action + ' (đã ghi moderation_logs).');
    }
  };

  const handleRoleChange = async (userId: string, role: 'student' | 'teacher' | 'admin') => {
    setNotice(null);
    const res = await fetch('/api/olympus/roles', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) {
      setProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, role } : p)));
      setNotice(t('olympus8.roleUpdated'));
    }
  };

  const handleConfirmPaid = async (tx: PaymentTransactionItem) => {
    setNotice(null);
    const res = await fetch('/api/payments/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerTxId: tx.provider_tx_id,
        transferAmount: tx.amount_vnd,
        content: tx.provider_tx_id,
      }),
    });
    const json = (await res.json()) as { reconciled?: boolean; receiptNo?: string };
    if (res.ok && json.reconciled) {
      setTransactions((prev) =>
        prev.map((row) =>
          row.id === tx.id ? { ...row, status: 'paid', paid_at: new Date().toISOString() } : row
        )
      );
      setNotice('Đã đối soát ' + tx.provider_tx_id + ' → Biên lai ' + (json.receiptNo ?? '') + '.');
    }
  };

  const handleDownloadCsv = () => {
    const csv = exportTaxCsv(transactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurelia-lyceum-tax-revenue.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusUsers')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{counts.users}</div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusPendingThreads')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{pendingThreads.length}</div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('olympus8.grossRevenue')}</div>
          <div className="mt-1 text-2xl font-bold text-emerald-400">
            {taxReport.grossPaidVnd.toLocaleString('vi-VN')}đ
          </div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('olympus8.complianceNd13')}</div>
          <div className="mt-1 text-2xl font-bold text-[#38A3C7]">{counts.consents}</div>
        </div>
      </div>

      <Link
        href="/olympus/latex-studio"
        className="flex items-center justify-between gap-3 rounded-xl border border-[#24324A] bg-[#131D2E] px-4 py-3 transition-colors hover:border-[#E6C24A]"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="al-body font-semibold text-[#E6C24A]">{t('latexStudio.title')}</div>
          <div className="al-label text-[#C7D4E6]">{t('latexStudio.subtitle')}</div>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#E6C24A]" />
      </Link>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'ai8', label: t('olympus9.tabAi8'), icon: Cpu },
            { key: 'moderation', label: t('olympus8.tabModeration'), icon: ShieldCheck },
            { key: 'revenue', label: t('olympus8.tabRevenueTax'), icon: Receipt },
            { key: 'users', label: t('olympus8.tabUsers'), icon: Users },
            { key: 'modlogs', label: t('olympus8.tabModLogs'), icon: FileText },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={
                active
                  ? 'al-label inline-flex items-center gap-1.5 rounded-lg border border-[#F3D35E] bg-[#E6C24A] px-3.5 py-2 font-bold text-[#0B1320]'
                  : 'al-label inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#131D2E] px-3.5 py-2 font-medium text-[#F1ECE1] hover:border-[#E6C24A]'
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-emerald-200">
          {notice}
        </div>
      )}

      {tab === 'ai8' && (
        <OlympusAi8Panel
          initialLogs={aiLogs}
          initialCache={aiCache}
          initialByok={byokConfig}
          initialPrompts={systemPrompts}
        />
      )}

      {tab === 'moderation' && (
        <section className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          {pendingThreads.length === 0 ? (
            <p className="al-body text-[#C7D4E6]">{t('olympus8.noPending')}</p>
          ) : (
            pendingThreads.map((th) => (
              <div
                key={th.id}
                className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="al-label font-medium text-[#38A3C7]">{th.author_label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleModerate(th.id, 'approved')}
                      className="al-label inline-flex items-center gap-1 rounded-md bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('olympus8.approveBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(th.id, 'rejected')}
                      className="al-label inline-flex items-center gap-1 rounded-md border border-red-400/60 bg-red-950/40 px-3 py-1 text-red-200 hover:bg-red-900/60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {t('olympus8.rejectBtn')}
                    </button>
                  </div>
                </div>
                <h3 className="al-body font-semibold text-[#E6C24A]">{th.title}</h3>
                <MathLatexView content={th.content_md} compact />
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'revenue' && (
        <section className="space-y-4 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid flex-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                <div className="al-label">{t('olympus8.grossRevenue')}</div>
                <div className="mt-1 text-lg font-bold text-[#E6C24A]">
                  {taxReport.grossPaidVnd.toLocaleString('vi-VN')}đ
                </div>
              </div>
              <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                <div className="al-label">{t('olympus8.totalTaxDeclared')}</div>
                <div className="mt-1 text-lg font-bold text-amber-300">
                  {taxReport.totalTaxVnd.toLocaleString('vi-VN')}đ
                </div>
              </div>
              <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                <div className="al-label">{t('olympus8.netRevenue')}</div>
                <div className="mt-1 text-lg font-bold text-emerald-400">
                  {taxReport.netRevenueVnd.toLocaleString('vi-VN')}đ
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2.5 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <Download className="h-4 w-4" />
              {t('olympus8.exportCsvBtn')}
            </button>
          </div>

          <div className="overflow-x-auto">
            {transactions.length === 0 ? (
              <p className="al-label">{t('olympus8.noTransactions')}</p>
            ) : (
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">{t('billing8.colTax')}</th>
                    <th className="py-2 pr-3">MST / HĐĐT</th>
                    <th className="py-2 pr-3">{t('billing8.colStatus')}</th>
                    <th className="py-2">{t('olympus8.colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {transactions.map((tx) => {
                    const tax = calculateTaxBreakdown(tx.amount_vnd, 7);
                    const receipt =
                      tx.status === 'paid'
                        ? buildReceiptNumber(tx.provider_tx_id, tx.paid_at || tx.created_at)
                        : tx.provider_tx_id;
                    return (
                      <tr key={tx.id} className="al-label text-[#F1ECE1]">
                        <td className="py-2 pr-3 font-mono">{receipt}</td>
                        <td className="py-2 pr-3">{tx.plan_code ?? tx.plan_id.slice(0, 8)}</td>
                        <td className="py-2 pr-3 font-semibold text-[#E6C24A]">
                          {tx.amount_vnd.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-2 pr-3">{tax.taxVnd.toLocaleString('vi-VN')}đ</td>
                        <td className="py-2 pr-3">
                          {tx.invoice_requested ? tx.buyer_tax_code || 'Có HĐĐT' : '-'}
                        </td>
                        <td className="py-2 pr-3">{tx.status}</td>
                        <td className="py-2">
                          {tx.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleConfirmPaid(tx)}
                              className="rounded bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320] hover:bg-[#F3D35E]"
                            >
                              {t('olympus8.confirmPaidBtn')}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {tab === 'users' && (
        <section className="overflow-x-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                <th className="py-2 pr-3">{t('olympus8.colUser')}</th>
                <th className="py-2 pr-3">{t('olympus8.colRole')}</th>
                <th className="py-2 pr-3">{t('olympus8.colTier')}</th>
                <th className="py-2 pr-3">{t('olympus8.colUnder16')}</th>
                <th className="py-2">{t('olympus8.colAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324A]">
              {profiles.map((p) => (
                <tr key={p.id} className="al-label text-[#F1ECE1]">
                  <td className="py-2.5 pr-3 font-medium">{p.display_name}</td>
                  <td className="py-2.5 pr-3 text-[#E6C24A]">{p.role}</td>
                  <td className="py-2.5 pr-3">{p.membership_tier ?? 'free'}</td>
                  <td className="py-2.5 pr-3">{p.is_under_16 ? 'Yes (Alias)' : 'No'}</td>
                  <td className="py-2.5">
                    <select
                      value={p.role}
                      onChange={(e) =>
                        handleRoleChange(p.id, e.target.value as 'student' | 'teacher' | 'admin')
                      }
                      className="rounded border border-[#33486B] bg-[#0B1320] px-2 py-1 text-[#F1ECE1]"
                    >
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'modlogs' && (
        <section className="space-y-2 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          {modLogs.length === 0 ? (
            <p className="al-label">{t('olympus8.noModLogs')}</p>
          ) : (
            modLogs.map((log) => (
              <div
                key={log.id}
                className="al-label flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2"
              >
                <span className="font-medium text-[#E6C24A]">
                  {log.target_type} → {log.action}
                </span>
                <span className="text-[#C7D4E6]">{log.reason}</span>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}
