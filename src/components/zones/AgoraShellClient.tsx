'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageSquare, MessageSquarePlus, Send, ShieldCheck, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import { canTierPostInRoom } from '@/modules/billing';

export interface ForumCategoryItem {
  id: string;
  slug: string;
  title_vi: string;
  title_en: string;
  min_tier_to_post: string;
}

export interface ForumReplyItem {
  id: string;
  thread_id: string;
  author_label: string;
  content_md: string;
  moderation_status: string;
  created_at?: string | null;
}

export interface ForumThreadItem {
  id: string;
  category_id: string;
  author_label: string;
  title: string;
  content_md: string;
  moderation_status: string;
  is_pinned?: boolean;
  created_at?: string | null;
}

export function AgoraShellClient({
  categories,
  threads: initialThreads = [],
  replies: initialReplies = [],
  isGuest,
  userTier = 'free',
  userRole = 'guest',
}: {
  categories: ForumCategoryItem[];
  threads?: ForumThreadItem[];
  replies?: ForumReplyItem[];
  isGuest: boolean;
  userTier?: string;
  userRole?: string;
}) {
  const { locale, t } = useAppContext();
  const [threads, setThreads] = useState<ForumThreadItem[]>(initialThreads);
  const [replies, setReplies] = useState<ForumReplyItem[]>(initialReplies);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [composerOpen, setComposerOpen] = useState(false);

  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [contentMd, setContentMd] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyBusyId, setReplyBusyId] = useState<string | null>(null);

  const visibleThreads = useMemo(() => {
    if (selectedCat === 'all') return threads;
    return threads.filter((th) => th.category_id === selectedCat);
  }, [threads, selectedCat]);

  const selectedCategoryObj = categories.find((c) => c.id === categoryId) ?? null;
  const canPostInSelected = selectedCategoryObj
    ? canTierPostInRoom(userTier, selectedCategoryObj.min_tier_to_post, userRole)
    : true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId || !canPostInSelected) {
      setFeedback({ ok: false, msg: t('agora8.tierBlocked') });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/agora/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId, title, contentMd }),
      });
      const json = (await res.json()) as {
        accepted?: boolean;
        reasons?: string[];
        thread?: ForumThreadItem;
        error?: string;
      };

      if (!res.ok || !json.accepted) {
        setFeedback({
          ok: false,
          msg: `${t('agora8.submittedRejected')} ${(json.reasons ?? [json.error ?? 'Error']).join(' ')}`,
        });
        return;
      }

      if (json.thread) {
        setThreads((prev) => [json.thread!, ...prev]);
      }
      setTitle('');
      setContentMd('');
      setComposerOpen(false);
      setFeedback({ ok: true, msg: t('agora8.submittedPending') });
    } finally {
      setBusy(false);
    }
  };

  const handleReply = async (threadId: string) => {
    const draft = (replyDrafts[threadId] ?? '').trim();
    if (draft.length < 5) return;
    setReplyBusyId(threadId);
    try {
      const res = await fetch('/api/agora/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, contentMd: draft }),
      });
      const json = (await res.json()) as { reply?: ForumReplyItem; error?: string };
      if (!res.ok || !json.reply) {
        setFeedback({ ok: false, msg: json.error || 'Reply rejected' });
        return;
      }
      setReplies((prev) => [...prev, json.reply!]);
      setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
    } finally {
      setReplyBusyId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#E6C24A]" />
          <h1 className="text-[16px] font-semibold text-[#E6C24A]">{t('zones.agoraTitle')}</h1>
          <span className="al-label hidden xl:inline text-[#C7D4E6]">
            · {t('agora8.nd147Banner')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isGuest ? (
            <Link
              href="/login?next=/agora"
              className="al-label rounded-lg border border-[#E6C24A] bg-[#0B1320] px-3 py-1.5 font-medium text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
            >
              {t('ui.login')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {t('agora8.newThreadBtn')}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={
            selectedCat === 'all'
              ? 'al-label rounded-full border border-[#F3D35E] bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320]'
              : 'al-label rounded-full border border-[#2E4161] bg-[#131D2E] px-3 py-1 text-[#F1ECE1] hover:border-[#E6C24A]'
          }
        >
          {t('agora8.allCategories')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={
              selectedCat === cat.id
                ? 'al-label rounded-full border border-[#F3D35E] bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320]'
                : 'al-label rounded-full border border-[#2E4161] bg-[#131D2E] px-3 py-1 text-[#F1ECE1] hover:border-[#E6C24A]'
            }
          >
            {locale === 'vi' ? cat.title_vi : cat.title_en}{' '}
            <span className="opacity-75">({cat.min_tier_to_post.toUpperCase()})</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={
            feedback.ok
              ? 'al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200'
              : 'al-label rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2.5 text-red-100'
          }
        >
          {feedback.msg}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {visibleThreads.length === 0 ? (
          <div className="col-span-full rounded-xl border border-[#2E4161] bg-[#131D2E] p-8 text-center">
            <p className="al-body text-[#C7D4E6]">{t('agora8.noThreads')}</p>
          </div>
        ) : (
          visibleThreads.map((th) => {
            const threadReplies = replies.filter((r) => r.thread_id === th.id);
            return (
              <article
                key={th.id}
                className="flex flex-col justify-between rounded-xl border border-[#2E4161] bg-[#131D2E] p-4 space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="al-label font-medium text-[#38A3C7]">{th.author_label}</span>
                    <span
                      className={
                        th.moderation_status === 'approved'
                          ? 'al-label rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-0.5 text-[11px] text-emerald-300'
                          : 'al-label rounded-full border border-amber-500/40 bg-amber-950/40 px-2.5 py-0.5 text-[11px] text-amber-300'
                      }
                    >
                      {th.moderation_status === 'approved'
                        ? t('agora8.statusApproved')
                        : t('agora8.statusPending')}
                    </span>
                  </div>

                  <h2 className="al-body font-semibold text-[#E6C24A]">{th.title}</h2>

                  <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                    <MathLatexView content={th.content_md} compact />
                  </div>
                </div>

                <div className="border-t border-[#24324A] pt-3 space-y-2">
                  <div className="al-label flex items-center gap-1.5 text-[#B8C7DC]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#E6C24A]" />
                    <span>
                      {t('agora8.repliesTitle')} ({threadReplies.length})
                    </span>
                  </div>

                  {threadReplies.length > 0 && (
                    <div className="space-y-1.5">
                      {threadReplies.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-md border border-[#24324A] bg-[#0B1320]/80 px-3 py-2"
                        >
                          <div className="al-label text-[11px] font-medium text-[#38A3C7]">
                            {r.author_label}
                          </div>
                          <MathLatexView content={r.content_md} compact />
                        </div>
                      ))}
                    </div>
                  )}

                  {!isGuest && th.moderation_status === 'approved' && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[th.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [th.id]: e.target.value }))
                        }
                        placeholder={t('agora8.replyPlaceholder')}
                        className="al-label flex-1 rounded-md border border-[#33486B] bg-[#0B1320] px-2.5 py-1.5 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
                      />
                      <button
                        type="button"
                        disabled={replyBusyId === th.id}
                        onClick={() => handleReply(th.id)}
                        className="al-label inline-flex items-center gap-1 rounded-md bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                      >
                        <Send className="h-3 w-3" />
                        {t('agora8.replyBtn')}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>

      {composerOpen && (
        <div
          onClick={() => setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-3 rounded-xl border border-[#E6C24A]/50 bg-[#131D2E] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <h2 className="al-heading text-[#E6C24A]">{t('agora8.newThreadBtn')}</h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {categories.length > 0 && (
              <div className="space-y-1">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {locale === 'vi' ? c.title_vi : c.title_en} ({c.min_tier_to_post.toUpperCase()})
                    </option>
                  ))}
                </select>
                {!canPostInSelected && (
                  <p className="al-label text-amber-300">{t('agora8.tierBlocked')}</p>
                )}
              </div>
            )}

            <input
              required
              minLength={6}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('agora8.titlePlaceholder')}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
            />

            <textarea
              required
              minLength={15}
              rows={5}
              value={contentMd}
              onChange={(e) => setContentMd(e.target.value)}
              placeholder={t('agora8.bodyPlaceholder')}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="al-label rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]"
              >
                {t('journal8.cancelBtn')}
              </button>
              <button
                type="submit"
                disabled={busy || !canPostInSelected}
                className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                {t('agora8.submitBtn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
