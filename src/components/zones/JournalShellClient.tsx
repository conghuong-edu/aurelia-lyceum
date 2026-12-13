'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, PenSquare, Search, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';

export interface JournalPostItem {
  id: string;
  slug: string;
  category: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  content_md_vi: string;
  content_md_en: string;
  published_at?: string | null;
}

export interface JournalPollOption {
  key: string;
  label_vi: string;
  label_en: string;
}

export interface JournalPollItem {
  id: string;
  post_id: string;
  question_vi: string;
  question_en: string;
  options: JournalPollOption[];
  voteCounts: Record<string, number>;
  myVoteKey: string | null;
}

const CATEGORY_LABELS: Record<string, { vi: string; en: string }> = {
  ai: { vi: 'AI', en: 'AI' },
  stem: { vi: 'STEM', en: 'STEM' },
  research: { vi: 'NCKH', en: 'Research' },
  innovation: { vi: 'Đổi mới sáng tạo', en: 'Innovation' },
  math_edu: { vi: 'Giáo dục Toán', en: 'Math Education' },
  tech: { vi: 'Công nghệ', en: 'Technology' },
};

type TimeFilter = 'all' | 'week' | 'month' | 'year';

const PAGE_SIZE = 5;

export function JournalShellClient({
  posts: initialPosts,
  polls: initialPolls = [],
  isGuest,
  canPublish = false,
}: {
  posts: JournalPostItem[];
  polls?: JournalPollItem[];
  isGuest: boolean;
  canPublish?: boolean;
}) {
  const { locale, t } = useAppContext();
  const [posts, setPosts] = useState<JournalPostItem[]>(initialPosts);
  const [polls, setPolls] = useState<JournalPollItem[]>(initialPolls);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const [page, setPage] = useState(1);
  const [activeId, setActiveId] = useState<string>(() => initialPosts[0]?.id ?? '');

  const [composerOpen, setComposerOpen] = useState(false);
  const [titleVi, setTitleVi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<'ai' | 'tech' | 'stem' | 'research' | 'innovation' | 'math_edu'>('ai');
  const [summaryVi, setSummaryVi] = useState('');
  const [contentMdVi, setContentMdVi] = useState('');
  const [isDemoPublic, setIsDemoPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const catLabel = (code: string) => {
    const found = CATEGORY_LABELS[code];
    return found ? (locale === 'vi' ? found.vi : found.en) : code;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxDays =
      timeFilter === 'week'
        ? 7
        : timeFilter === 'month'
          ? 30
          : timeFilter === 'year'
            ? 365
            : null;

    return posts.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (maxDays !== null && nowMs !== null) {
        if (!p.published_at) return false;
        const ts = Date.parse(p.published_at);
        if (Number.isNaN(ts)) return false;
        const diffMs = nowMs - ts;
        if (diffMs < -86_400_000 || diffMs > maxDays * 86_400_000) return false;
      }
      if (!q) return true;
      return (
        p.title_vi.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_vi.toLowerCase().includes(q)
      );
    });
  }, [posts, search, selectedCat, timeFilter, nowMs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedPosts = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activePost =
    filtered.find((p) => p.id === activeId) ?? pagedPosts[0] ?? filtered[0] ?? null;

  const activePoll = activePost
    ? polls.find((pl) => pl.post_id === activePost.id) ?? null
    : null;

  const handleVotePoll = async (poll: JournalPollItem, optionKey: string) => {
    if (isGuest) return;
    const res = await fetch('/api/journal/polls/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pollId: poll.id, optionKey }),
    });
    if (!res.ok) return;

    setPolls((prev) =>
      prev.map((item) => {
        if (item.id !== poll.id) return item;
        const nextCounts = { ...item.voteCounts };
        if (item.myVoteKey && (nextCounts[item.myVoteKey] ?? 0) > 0) {
          nextCounts[item.myVoteKey] -= 1;
        }
        nextCounts[optionKey] = (nextCounts[optionKey] ?? 0) + 1;
        return { ...item, voteCounts: nextCounts, myVoteKey: optionKey };
      })
    );
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleVi,
          titleEn: titleEn || titleVi,
          category,
          summaryVi,
          contentMdVi,
          isDemoPublic,
        }),
      });
      const json = (await res.json()) as { post?: JournalPostItem; error?: string };
      if (!res.ok || !json.post) {
        setNotice(json.error || 'Publish failed');
        return;
      }
      setPosts((prev) => [json.post!, ...prev]);
      setActiveId(json.post.id);
      setPage(1);
      setTitleVi('');
      setTitleEn('');
      setSummaryVi('');
      setContentMdVi('');
      setComposerOpen(false);
      setNotice(t('journal8.publishedOk'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#E6C24A]" />
          <h1 className="text-[16px] font-semibold text-[#E6C24A]">{t('zones.journalTitle')}</h1>
          <span className="al-label hidden md:inline text-[#C7D4E6]">
            · AI · STEM · NCKH · Đổi mới sáng tạo
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-[#B8C7DC]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('journal8.searchPlaceholder')}
              className="al-label w-52 rounded-lg border border-[#33486B] bg-[#0B1320] py-1.5 pr-3 pl-8 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
          </div>

          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value);
              setPage(1);
            }}
            className="al-label rounded-lg border border-[#33486B] bg-[#0B1320] px-2.5 py-1.5 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
          >
            <option value="all">{t('journal8.allCategories')}</option>
            {Object.keys(CATEGORY_LABELS).map((code) => (
              <option key={code} value={code}>
                {catLabel(code)}
              </option>
            ))}
          </select>
          <select
            aria-label={locale === 'vi' ? 'Lọc theo thời gian' : 'Filter by time'}
            value={timeFilter}
            onChange={(e) => {
              setTimeFilter(e.target.value as TimeFilter);
              setPage(1);
            }}
            className="rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
          >
            <option value="all">{locale === 'vi' ? 'Mọi thời gian' : 'All time'}</option>
            <option value="week">{locale === 'vi' ? 'Tuần này (7 ngày)' : 'This week (7d)'}</option>
            <option value="month">{locale === 'vi' ? 'Tháng này (30 ngày)' : 'This month (30d)'}</option>
            <option value="year">{locale === 'vi' ? 'Năm nay (12 tháng)' : 'This year (12m)'}</option>
          </select>

          {canPublish && (
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <PenSquare className="h-3.5 w-3.5" />
              {t('journal8.newArticleBtn')}
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-emerald-200">
          {notice}
        </div>
      )}

      <div className="grid min-h-[calc(100vh-230px)] gap-4 lg:grid-cols-[360px_1fr]">
        <aside className="flex flex-col justify-between rounded-xl border border-[#2E4161] bg-[#131D2E] p-3">
          <div className="space-y-2.5">
            {pagedPosts.length === 0 ? (
              <p className="al-label p-4 text-center">{t('zones.journalEmpty')}</p>
            ) : (
              pagedPosts.map((post) => {
                const selected = activePost?.id === post.id;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setActiveId(post.id)}
                    className={
                      selected
                        ? 'w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] p-3 text-left transition'
                        : 'w-full rounded-lg border border-[#24324A] bg-[#0B1320]/60 p-3 text-left transition hover:border-[#E6C24A]/60'
                    }
                  >
                    <span className="al-label text-[11px] uppercase tracking-wider text-[#38A3C7]">
                      {catLabel(post.category)}
                    </span>
                    <h2 className="mt-1 text-[14px] font-semibold leading-snug text-[#F1ECE1]">
                      {locale === 'vi' ? post.title_vi : post.title_en}
                    </h2>
                    <div className="al-label mt-1 line-clamp-2 text-[#B8C7DC]"><MathLatexView content={locale === 'vi' ? post.summary_vi : post.summary_en} compact richMode={false} /></div>
                  </button>
                );
              })
            )}
          </div>
          <CenteredNumericPagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </aside>

        <article className="al-scrollbar max-h-[calc(100vh-200px)] overflow-y-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-6">
          {!activePost ? (
            <p className="al-body text-[#C7D4E6]">{t('journal8.emptySelect')}</p>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                <span className="al-label rounded-full border border-[#38A3C7]/40 bg-[#0B1320] px-3 py-0.5 uppercase tracking-wider text-[#38A3C7]">
                  {catLabel(activePost.category)}
                </span>
                <span className="al-label font-mono text-[#B8C7DC]">{activePost.slug}</span>
              </div>

              <h2 className="al-heading text-[#E6C24A]">
                {locale === 'vi' ? activePost.title_vi : activePost.title_en}
              </h2>

              <div className="al-body rounded-lg border-l-2 border-[#E6C24A] bg-[#0B1320]/70 px-4 py-3 text-[#C7D4E6]"><MathLatexView content={locale === 'vi' ? activePost.summary_vi : activePost.summary_en} compact richMode={false} /></div>

              <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-5">
                <MathLatexView
                  content={
                    locale === 'vi'
                      ? activePost.content_md_vi || activePost.summary_vi
                      : activePost.content_md_en || activePost.summary_en
                  }
                />
              </div>

              {activePoll && (
                <div className="rounded-xl border border-[#E6C24A]/40 bg-[#0B1320] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-[#E6C24A]" />
                      <span className="al-label font-semibold uppercase tracking-wider text-[#E6C24A]">
                        {t('journal8.pollTitle')}
                      </span>
                    </div>
                    <span className="al-label">
                      {Object.values(activePoll.voteCounts).reduce((a, b) => a + b, 0)}{' '}
                      {t('journal8.pollTotalVotes')}
                    </span>
                  </div>

                  <p className="al-body font-medium text-[#F1ECE1]">
                    {locale === 'vi' ? activePoll.question_vi : activePoll.question_en}
                  </p>

                  <div className="space-y-2">
                    {activePoll.options.map((opt) => {
                      const total = Object.values(activePoll.voteCounts).reduce((a, b) => a + b, 0);
                      const count = activePoll.voteCounts[opt.key] ?? 0;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      const picked = activePoll.myVoteKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={isGuest}
                          onClick={() => handleVotePoll(activePoll, opt.key)}
                          className={
                            picked
                              ? 'w-full rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 p-2.5 text-left transition'
                              : 'w-full rounded-lg border border-[#24324A] bg-[#131D2E] p-2.5 text-left transition hover:border-[#E6C24A]/70 disabled:cursor-not-allowed'
                          }
                        >
                          <div className="flex items-center justify-between gap-2 al-label text-[#F1ECE1]">
                            <span>{locale === 'vi' ? opt.label_vi : opt.label_en}</span>
                            <span className="font-semibold text-[#E6C24A]">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0B1320]">
                            <div
                              className="h-full rounded-full bg-[#E6C24A] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {isGuest && (
                    <p className="al-label text-[#B8C7DC]">{t('journal8.pollLoginHint')}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </article>
      </div>

      {composerOpen && (
        <div
          onClick={() => setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handlePublish}
            onClick={(e) => e.stopPropagation()}
            className="al-scrollbar max-h-[85vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-xl border border-[#E6C24A]/50 bg-[#131D2E] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <h2 className="al-heading text-[#E6C24A]">{t('journal8.newArticleBtn')}</h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="al-label block">
                {t('journal8.titleViLabel')}
                <input
                  required
                  value={titleVi}
                  onChange={(e) => setTitleVi(e.target.value)}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                />
              </label>
              <label className="al-label block">
                {t('journal8.titleEnLabel')}
                <input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                />
              </label>
            </div>

            <label className="al-label block">
              {t('journal8.categoryLabel')}
              <select
                value={category}
                onChange={(e) =>
                  setCategory(
                    e.target.value as 'ai' | 'tech' | 'stem' | 'research' | 'innovation' | 'math_edu'
                  )
                }
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              >
                {Object.keys(CATEGORY_LABELS).map((code) => (
                  <option key={code} value={code}>
                    {catLabel(code)}
                  </option>
                ))}
              </select>
            </label>

            <label className="al-label block">
              {t('journal8.summaryViLabel')}
              <input
                required
                value={summaryVi}
                onChange={(e) => setSummaryVi(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              />
            </label>

            <label className="al-label block">
              {t('journal8.contentViLabel')}
              <textarea
                required
                rows={6}
                value={contentMdVi}
                onChange={(e) => setContentMdVi(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isDemoPublic}
                onChange={(e) => setIsDemoPublic(e.target.checked)}
                className="h-4 w-4 accent-[#E6C24A]"
              />
              <span className="al-label text-[#F1ECE1]">{t('journal8.demoPublicLabel')}</span>
            </label>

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
                disabled={busy}
                className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                {t('journal8.publishBtn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
