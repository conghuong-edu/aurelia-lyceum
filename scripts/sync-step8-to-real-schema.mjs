import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. MOT TEP SQL DUY NHAT KHOP 100% LUOC DO SUPABASE THUC TE
// ============================================================================
writeUtf8(
    'supabase/migrations/20261213_007_step8_aligned_schema.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 8 ALIGNED MIGRATION (100% KHOP LUOC DO THUC TE BUOC 2)
-- ============================================================================

-- 1. RLS CHUAN CHO JOURNAL, POLLS, AGORA, MODERATION, BILLING & CREDITS
ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_poll_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_credits_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "journal_public_read" ON public.journal_posts;
CREATE POLICY "journal_public_read" ON public.journal_posts
  FOR SELECT USING (
    (is_published = true AND (auth.uid() IS NOT NULL OR is_demo_public = true))
    OR public.current_user_role() IN ('teacher', 'admin')
  );

DROP POLICY IF EXISTS "journal_staff_write" ON public.journal_posts;
CREATE POLICY "journal_staff_write" ON public.journal_posts
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'))
  WITH CHECK (public.current_user_role() IN ('teacher', 'admin'));

DROP POLICY IF EXISTS "polls_public_read" ON public.journal_polls;
CREATE POLICY "polls_public_read" ON public.journal_polls
  FOR SELECT USING (
    auth.uid() IS NOT NULL OR is_demo_public = true OR public.current_user_role() IN ('teacher', 'admin')
  );

DROP POLICY IF EXISTS "polls_staff_write" ON public.journal_polls;
CREATE POLICY "polls_staff_write" ON public.journal_polls
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'))
  WITH CHECK (public.current_user_role() IN ('teacher', 'admin'));

DROP POLICY IF EXISTS "poll_votes_read" ON public.journal_poll_votes;
CREATE POLICY "poll_votes_read" ON public.journal_poll_votes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "poll_votes_insert_own" ON public.journal_poll_votes;
CREATE POLICY "poll_votes_insert_own" ON public.journal_poll_votes
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "poll_votes_update_own" ON public.journal_poll_votes;
CREATE POLICY "poll_votes_update_own" ON public.journal_poll_votes
  FOR UPDATE USING (auth.uid() IS NOT NULL AND user_id = auth.uid())
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "agora_threads_read" ON public.forum_threads;
CREATE POLICY "agora_threads_read" ON public.forum_threads
  FOR SELECT USING (
    (moderation_status = 'approved' AND (auth.uid() IS NOT NULL OR is_demo_public = true))
    OR author_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "agora_threads_insert" ON public.forum_threads;
CREATE POLICY "agora_threads_insert" ON public.forum_threads
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

DROP POLICY IF EXISTS "agora_threads_admin_mod" ON public.forum_threads;
CREATE POLICY "agora_threads_admin_mod" ON public.forum_threads
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "replies_read" ON public.forum_replies;
CREATE POLICY "replies_read" ON public.forum_replies
  FOR SELECT USING (
    moderation_status = 'approved'
    OR author_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "replies_insert_auth" ON public.forum_replies;
CREATE POLICY "replies_insert_auth" ON public.forum_replies
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

DROP POLICY IF EXISTS "mod_logs_admin_all" ON public.moderation_logs;
CREATE POLICY "mod_logs_admin_all" ON public.moderation_logs
  FOR ALL USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "service_plans_public_read" ON public.service_plans;
CREATE POLICY "service_plans_public_read" ON public.service_plans
  FOR SELECT USING (is_active = true OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "payment_tx_read_own_or_admin" ON public.payment_transactions;
CREATE POLICY "payment_tx_read_own_or_admin" ON public.payment_transactions
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "payment_tx_insert_own" ON public.payment_transactions;
CREATE POLICY "payment_tx_insert_own" ON public.payment_transactions
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "payment_tx_admin_update" ON public.payment_transactions;
CREATE POLICY "payment_tx_admin_update" ON public.payment_transactions
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "credits_ledger_read_own_or_admin" ON public.user_credits_ledger;
CREATE POLICY "credits_ledger_read_own_or_admin" ON public.user_credits_ledger
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "credits_ledger_admin_insert" ON public.user_credits_ledger;
CREATE POLICY "credits_ledger_admin_insert" ON public.user_credits_ledger
  FOR INSERT WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 2. SEED 3 GOI DICH VU KHOP 100% COT SERVICE_PLANS
INSERT INTO public.service_plans (
  code, name_vi, name_en, price_vnd, credits_granted, duration_days,
  features_vi, features_en, is_active, is_demo_public
)
VALUES
  (
    'credits_100',
    'Gói 100 Credits Học thuật',
    '100 Academic Credits Pack',
    49000,
    100,
    365,
    '["100 Credits OCR & tạo đề tương đương", "Không giới hạn thời gian dùng trong 365 ngày", "Xuất biên lai điện tử minh bạch"]'::jsonb,
    '["100 Credits for OCR & equivalent variants", "Valid for 365 days", "Transparent electronic receipt"]'::jsonb,
    true,
    true
  ),
  (
    'scholar_member',
    'Gói Học giả Member (30 ngày)',
    'Scholar Member (30 Days)',
    129000,
    300,
    30,
    '["Nâng cấp bậc Member toàn hệ thống", "300 Credits AI & Mở phòng thảo luận Agora Member", "Lưu tiến độ 3D & Báo cáo điểm yếu cá nhân"]'::jsonb,
    '["Upgrades account to Member tier", "300 AI Credits & Member Agora rooms", "Live 3D progress & weak-topic reports"]'::jsonb,
    true,
    true
  ),
  (
    'educator_pro',
    'Gói Giáo viên Pro (30 ngày)',
    'Educator Pro (30 Days)',
    299000,
    1000,
    30,
    '["Nâng cấp bậc Pro · 1.000 Credits", "Ma trận đề hai chiều, trộn đa mã & SVG nền tối", "Thống kê chỉ số p-d & xuất hóa đơn thuế VAT"]'::jsonb,
    '["Upgrades account to Pro tier · 1,000 Credits", "Dual-taxonomy matrices, multi-code shuffle & SVG", "Psychometric p-d analytics & VAT invoice support"]'::jsonb,
    true,
    true
  )
ON CONFLICT (code) DO NOTHING;

-- 3. SEED 4 BAI VIET NHAT KY KHOP 100% CATEGORY CHECK ('ai','stem','research','innovation')
INSERT INTO public.journal_posts (
  slug, category, title_vi, title_en, summary_vi, summary_en,
  content_md_vi, content_md_en, is_published, is_demo_public, published_at
)
VALUES
  (
    'ai-socratic-math-pedagogy',
    'ai',
    'Ứng dụng AI gợi mở Socratic trong dạy học Giải tích THPT',
    'Applying Socratic AI Pedagogy in High School Calculus',
    'Thiết kế trợ lý AI gợi mở từng bước thay vì đưa thẳng đáp án giúp học sinh tự rèn tư duy chứng minh.',
    'Designing step-by-step Socratic AI tutors that cultivate mathematical proof skills instead of handing out raw answers.',
    'Khi học sinh gặp bài toán cực trị $f''(x) = 0$, việc AI hỏi ngược về tập xác định và dấu đạo hàm giúp ghi nhớ bản chất bền vững hơn nhiều lần so với chép lời giải mẫu.',
    'When students face $f''(x) = 0$ extrema problems, Socratic questioning on domain and sign tables builds far deeper retention than reading finished solutions.',
    true,
    true,
    now() - interval '4 hours'
  ),
  (
    'stem-trigonometry-sundial',
    'stem',
    'Dự án STEM: Chế tạo đồng hồ mặt trời bằng Lượng giác & Hình học',
    'STEM Project: Building an Ancient Sundial with Trigonometry',
    'Vận dụng công thức góc nghiêng vĩ độ $\\tan \\theta = \\sin \\phi \\cdot \\tan H$ để thiết kế mô hình thực hành ngoài trời.',
    'Applying the latitude angle law $\\tan \\theta = \\sin \\phi \\cdot \\tan H$ to build an outdoor sundial.',
    'Tại TP.HCM (vĩ độ $\\phi \\approx 10.8^\\circ$), học sinh dùng công thức $\\tan \\theta = \\sin \\phi \\cdot \\tan(15^\\circ \\cdot t)$ để vạch chia chính xác từng giờ trên mặt phẳng nằm ngang.',
    'At latitude $\\phi \\approx 10.8^\\circ$, students use $\\tan \\theta = \\sin \\phi \\cdot \\tan(15^\\circ \\cdot t)$ to mark hour lines accurately on a horizontal dial.',
    true,
    true,
    now() - interval '3 hours'
  ),
  (
    'nckh-psychometrics-pd-index',
    'research',
    'NCKH: Chuẩn hóa ngân hàng câu hỏi Toán bằng chỉ số p và d',
    'Research Note: Calibrating Math Item Banks via p and d Indices',
    'Phân tích dữ liệu khảo thí thực tế để loại bỏ phương án nhiễu yếu và giữ độ phân cách $d \\ge 0.30$.',
    'Using empirical item response metrics to prune weak distractors and maintain discrimination $d \\ge 0.30$.',
    'Một câu hỏi trắc nghiệm chuẩn hóa có độ khó lý tưởng $p \\in [0.35; 0.75]$ và độ phân cách $d = p_{\\text{top}} - p_{\\text{bottom}} \\ge 0.30$.',
    'A well-calibrated multiple-choice item exhibits difficulty $p \\in [0.35, 0.75]$ and discrimination $d = p_{\\text{top}} - p_{\\text{bottom}} \\ge 0.30$.',
    true,
    true,
    now() - interval '2 hours'
  ),
  (
    'dmst-digital-math-matrix',
    'innovation',
    'Đổi mới sáng tạo: Ma trận Đề thi hai chiều & Hình vẽ SVG nền tối',
    'Innovation: Dual-Taxonomy Exam Matrices & Dark-Mode SVG',
    'Tự động hóa tách đề ex_test.sty, băm SHA-256 chống trùng và xuất đề không lệ thuộc công cụ trả phí.',
    'Automating ex_test.sty parsing, SHA-256 deduplication, and multi-code exam exports at near-zero cost.',
    'Kết hợp Cây Chương trình và Cây Chuyên đề giúp giáo viên hoán đổi câu tương đương chỉ trong $1$ chạm mà vẫn bảo toàn ma trận nhận thức.',
    'Pairing a Curriculum Tree with a Topic Tree lets teachers swap equivalent items in one click while preserving cognitive balance.',
    true,
    true,
    now() - interval '1 hour'
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. SEED THAM DO DU LUAN TRUC TIEP (JOURNAL_POLLS) KHOP COT THUC TE
INSERT INTO public.journal_polls (post_id, question_vi, question_en, options, is_demo_public)
SELECT
  jp.id,
  'Bạn muốn Nhật ký Tri thức ưu tiên chuyên đề nào trong số tới?',
  'Which topic should the next Knowledge Journal issue prioritize?',
  '[
    {"key": "ai_socratic", "label_vi": "AI gợi mở Socratic trong Toán THPT", "label_en": "Socratic AI in High School Math"},
    {"key": "stem_geo", "label_vi": "Dự án STEM Hình học & Lượng giác", "label_en": "Geometry & Trigonometry STEM Projects"},
    {"key": "nckh_pd", "label_vi": "NCKH Kiểm định chỉ số p-d", "label_en": "Psychometric p-d Research"},
    {"key": "dmst_tex", "label_vi": "Đổi mới sáng tạo kho đề LaTeX 0đ", "label_en": "Zero-Cost LaTeX Exam Bank Innovation"}
  ]'::jsonb,
  true
FROM public.journal_posts jp
WHERE jp.slug = 'ai-socratic-math-pedagogy'
  AND NOT EXISTS (SELECT 1 FROM public.journal_polls p WHERE p.post_id = jp.id);

-- 5. SEED 1 CHU DE AGORA MAU KHOP 100% COT CONTENT_MD
INSERT INTO public.forum_threads (category_id, author_id, title, content_md, moderation_status, is_pinned, is_demo_public)
SELECT
  fc.id,
  NULL,
  'So sánh phương pháp vét cạn của Archimedes với tổng Riemann trong Tích phân',
  'Khi giảng bài Tích phân $\\int_a^b f(x)\\,dx$, mình thường kể câu chuyện Archimedes tính diện tích parabol bằng chuỗi hình học tỷ số $\\dfrac{1}{4}$. Học sinh dễ hình dung giới hạn hơn hẳn!',
  'approved',
  true,
  true
FROM public.forum_categories fc
WHERE NOT EXISTS (
  SELECT 1 FROM public.forum_threads ft WHERE ft.title LIKE 'So sánh phương pháp vét cạn%'
)
ORDER BY fc.sort_order ASC
LIMIT 1;
`
);

// ============================================================================
// 2. DONG BO MO-DUN BILLING KHOP 100% SCHEMA (MEMBER TIER + PROVIDER_TX_ID + TAX)
// ============================================================================
writeUtf8(
    'src/modules/billing/types.ts',
    `export type MembershipTier = 'free' | 'member' | 'pro';

export interface ServicePlanItem {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  price_vnd: number;
  credits_granted: number;
  duration_days: number;
  features_vi: string[];
  features_en: string[];
  is_active?: boolean;
}

export interface PaymentTransactionItem {
  id: string;
  user_id: string;
  plan_id: string;
  plan_code?: string;
  plan_name_vi?: string;
  provider_tx_id: string;
  amount_vnd: number;
  vat_included: boolean;
  invoice_requested: boolean;
  buyer_tax_code: string | null;
  status: 'pending' | 'paid' | 'refunded' | 'failed';
  paid_at: string | null;
  created_at: string;
}

export interface CreditsLedgerEntry {
  id: string;
  user_id: string;
  delta: number;
  reason: 'plan_purchase' | 'escrow_lock' | 'escrow_refund' | 'request_reward' | 'ai_tool_usage' | 'admin_adjust';
  ref_id: string | null;
  created_at: string;
}

export interface TaxSummaryReport {
  paidCount: number;
  pendingCount: number;
  grossPaidVnd: number;
  totalTaxVnd: number;
  netRevenueVnd: number;
  invoiceRequestedCount: number;
  byMonth: Array<{
    month: string;
    orders: number;
    grossVnd: number;
    taxVnd: number;
    netVnd: number;
  }>;
}
`
);

writeUtf8(
    'src/modules/billing/billing-engine.ts',
    `import type {
  MembershipTier,
  PaymentTransactionItem,
  TaxSummaryReport,
} from './types';

const TIER_RANK: Record<MembershipTier, number> = {
  free: 0,
  member: 1,
  pro: 2,
};

export function inferTierFromPlanCode(planCode: string): MembershipTier | null {
  const lower = planCode.toLowerCase();
  if (lower.includes('pro')) return 'pro';
  if (lower.includes('member')) return 'member';
  return null;
}

export function canTierPostInRoom(
  userTier: string | null | undefined,
  minTierRequired: string | null | undefined,
  role?: string | null
): boolean {
  if (role === 'admin' || role === 'teacher') return true;
  const u: MembershipTier =
    userTier === 'pro' || userTier === 'member' ? userTier : 'free';
  const req: MembershipTier =
    minTierRequired === 'pro' || minTierRequired === 'member'
      ? minTierRequired
      : 'free';
  return TIER_RANK[u] >= TIER_RANK[req];
}

/**
 * Tinh thue GTGT + TNCN khoan (mac dinh 7% = 5% GTGT + 2% TNCN theo TT 40/2021/TT-BTC)
 */
export function calculateTaxBreakdown(
  grossAmountVnd: number,
  combinedTaxRatePercent = 7
): { grossVnd: number; taxRate: number; taxVnd: number; netVnd: number } {
  const grossVnd = Math.max(0, Math.round(grossAmountVnd));
  const taxRate = Math.max(0, Math.min(30, combinedTaxRatePercent));
  const taxVnd = Math.round((grossVnd * taxRate) / 100);
  const netVnd = grossVnd - taxVnd;
  return { grossVnd, taxRate, taxVnd, netVnd };
}

/**
 * Tao ma doi soat provider_tx_id duy nhat (tach biet hoan toan voi ca phe da)
 */
export function buildServiceOrderCode(planCode: string, seqSeed: string): string {
  const cleanPlan = planCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'PLAN';
  const cleanSeq = seqSeed.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6) || '000001';
  return \`ALSVC\${cleanPlan}\${cleanSeq}\`;
}

export function buildReceiptNumber(providerTxId: string, isoDate: string): string {
  const ym = isoDate.slice(0, 7).replace('-', '');
  const tail = providerTxId.slice(-6).toUpperCase();
  return \`AL-\${ym}-\${tail}\`;
}

export function computeAppendOnlyBalance(deltas: number[]): number {
  return deltas.reduce((acc, d) => acc + d, 0);
}

export function evaluateWebhookReconciliation(
  tx: Pick<PaymentTransactionItem, 'status' | 'amount_vnd' | 'provider_tx_id'>,
  incomingAmountVnd: number,
  incomingContent: string
): { shouldCredit: boolean; reason: string } {
  if (tx.status === 'paid') {
    return { shouldCredit: false, reason: 'already_paid_idempotent' };
  }
  if (!tx.provider_tx_id || !incomingContent.toUpperCase().includes(tx.provider_tx_id.toUpperCase())) {
    return { shouldCredit: false, reason: 'order_code_mismatch' };
  }
  if (incomingAmountVnd < tx.amount_vnd) {
    return { shouldCredit: false, reason: 'underpaid_amount' };
  }
  return { shouldCredit: true, reason: 'matched_ok' };
}

export function summarizeTaxRevenue(transactions: PaymentTransactionItem[]): TaxSummaryReport {
  let paidCount = 0;
  let pendingCount = 0;
  let grossPaidVnd = 0;
  let totalTaxVnd = 0;
  let netRevenueVnd = 0;
  let invoiceRequestedCount = 0;

  const monthMap = new Map<
    string,
    { month: string; orders: number; grossVnd: number; taxVnd: number; netVnd: number }
  >();

  for (const tx of transactions) {
    if (tx.status === 'pending') {
      pendingCount += 1;
      continue;
    }
    if (tx.status !== 'paid') continue;

    paidCount += 1;
    if (tx.invoice_requested) invoiceRequestedCount += 1;
    const calc = calculateTaxBreakdown(tx.amount_vnd, 7);

    grossPaidVnd += calc.grossVnd;
    totalTaxVnd += calc.taxVnd;
    netRevenueVnd += calc.netVnd;

    const monthKey = (tx.paid_at || tx.created_at || '2026-01').slice(0, 7);
    const cur = monthMap.get(monthKey) ?? {
      month: monthKey,
      orders: 0,
      grossVnd: 0,
      taxVnd: 0,
      netVnd: 0,
    };
    cur.orders += 1;
    cur.grossVnd += calc.grossVnd;
    cur.taxVnd += calc.taxVnd;
    cur.netVnd += calc.netVnd;
    monthMap.set(monthKey, cur);
  }

  return {
    paidCount,
    pendingCount,
    grossPaidVnd,
    totalTaxVnd,
    netRevenueVnd,
    invoiceRequestedCount,
    byMonth: Array.from(monthMap.values()).sort((a, b) => b.month.localeCompare(a.month)),
  };
}

export function exportTaxCsv(transactions: PaymentTransactionItem[]): string {
  const header = [
    'receipt_no',
    'provider_tx_id',
    'plan_code',
    'status',
    'gross_vnd',
    'vat_included',
    'tax_7pct_vnd',
    'net_revenue_vnd',
    'invoice_requested',
    'buyer_tax_code',
    'paid_at',
  ].join(',');

  const rows = transactions
    .filter((tx) => tx.status === 'paid')
    .map((tx) => {
      const calc = calculateTaxBreakdown(tx.amount_vnd, 7);
      const receiptNo = buildReceiptNumber(tx.provider_tx_id, tx.paid_at || tx.created_at);
      return [
        receiptNo,
        tx.provider_tx_id,
        tx.plan_code ?? tx.plan_id,
        tx.status,
        String(calc.grossVnd),
        tx.vat_included ? 'true' : 'false',
        String(calc.taxVnd),
        String(calc.netVnd),
        tx.invoice_requested ? 'true' : 'false',
        tx.buyer_tax_code ?? '',
        tx.paid_at ?? tx.created_at,
      ].join(',');
    });

  return [header, ...rows].join('\\n');
}
`
);

// ============================================================================
// 3. API ROUTES KHOP 100% COT THUC TE
// ============================================================================

// 3.1 /api/journal
writeUtf8(
    'src/app/api/journal/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const createPostSchema = z.object({
  titleVi: z.string().min(4).max(200),
  titleEn: z.string().min(4).max(200).optional(),
  category: z.enum(['ai', 'tech', 'stem', 'research', 'innovation', 'math_edu']),
  summaryVi: z.string().min(8).max(400),
  contentMdVi: z.string().min(20).max(12000),
  isDemoPublic: z.boolean().default(true),
});

function toSlug(raw: string): string {
  const base = raw
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return \`\${base || 'journal-entry'}-\${Math.floor(Math.random() * 9000 + 1000)}\`;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'teacher' && session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid journal article payload' }, { status: 400 });
  }

  const supabase = await createClient();
  const slug = toSlug(parsed.data.titleEn || parsed.data.titleVi);
  const { data, error } = await supabase
    .from('journal_posts')
    .insert({
      author_id: session.profile?.id ?? null,
      slug,
      category: parsed.data.category,
      title_vi: parsed.data.titleVi,
      title_en: parsed.data.titleEn || parsed.data.titleVi,
      summary_vi: parsed.data.summaryVi,
      summary_en: parsed.data.summaryVi,
      content_md_vi: parsed.data.contentMdVi,
      content_md_en: parsed.data.contentMdVi,
      is_published: true,
      is_demo_public: parsed.data.isDemoPublic,
      published_at: new Date().toISOString(),
    })
    .select(
      'id, slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, published_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ post: data });
}
`
);

// 3.2 /api/journal/polls/vote (dung option_key)
writeUtf8(
    'src/app/api/journal/polls/vote/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const voteSchema = z.object({
  pollId: z.string().uuid(),
  optionKey: z.string().min(1).max(80),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to vote.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = voteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid poll vote payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from('journal_poll_votes').upsert(
    {
      poll_id: parsed.data.pollId,
      user_id: session.profile.id,
      option_key: parsed.data.optionKey,
    },
    { onConflict: 'poll_id,user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, pollId: parsed.data.pollId, optionKey: parsed.data.optionKey });
}
`
);

// 3.3 /api/agora/threads (dung content_md, category_id REQ)
writeUtf8(
    'src/app/api/agora/threads/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';
import { canTierPostInRoom } from '@/modules/billing';

const createThreadSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(4).max(200),
  contentMd: z.string().min(10).max(6000),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to post in Agora.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createThreadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid thread payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: cat } = await supabase
    .from('forum_categories')
    .select('id, min_tier_to_post')
    .eq('id', parsed.data.categoryId)
    .maybeSingle();

  if (!cat) {
    return NextResponse.json({ error: 'Forum category not found.' }, { status: 404 });
  }

  if (!canTierPostInRoom(session.profile.membership_tier, cat.min_tier_to_post, session.role)) {
    return NextResponse.json(
      {
        accepted: false,
        reasons: [\`Phòng này yêu cầu tối thiểu gói \${cat.min_tier_to_post.toUpperCase()}.\`,],
      },
      { status: 403 }
    );
  }

  const decision = moderateAgoraContent(parsed.data.title, parsed.data.contentMd);
  if (decision.status === 'rejected') {
    return NextResponse.json(
      { accepted: false, status: 'rejected', reasons: decision.reasons },
      { status: 422 }
    );
  }

  const { data, error } = await supabase
    .from('forum_threads')
    .insert({
      category_id: parsed.data.categoryId,
      author_id: session.profile.id,
      title: decision.sanitizedTitle,
      content_md: decision.sanitizedBody,
      moderation_status: 'pending',
      is_pinned: false,
      is_demo_public: false,
    })
    .select('id, category_id, title, content_md, moderation_status, is_pinned, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  return NextResponse.json({
    accepted: true,
    status: decision.status,
    reasons: decision.reasons,
    thread: { ...data, author_label: authorLabel },
  });
}
`
);

// 3.4 /api/agora/replies (dung content_md, author_id REQ)
writeUtf8(
    'src/app/api/agora/replies/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';

const replySchema = z.object({
  threadId: z.string().uuid(),
  contentMd: z.string().min(5).max(3000),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = replySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid reply payload.' }, { status: 400 });
  }

  const check = moderateAgoraContent('Phan hoi thao luan Agora', parsed.data.contentMd);
  if (check.status === 'rejected') {
    return NextResponse.json({ error: check.reasons.join(' ') }, { status: 422 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('forum_replies')
    .insert({
      thread_id: parsed.data.threadId,
      author_id: session.profile.id,
      content_md: check.sanitizedBody,
      moderation_status: check.piiDetected ? 'pending' : 'approved',
    })
    .select('id, thread_id, content_md, moderation_status, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  return NextResponse.json({ reply: { ...data, author_label: authorLabel } });
}
`
);

// 3.5 /api/olympus/moderation (cap nhat moderation_status & ghi moderation_logs dung cot)
writeUtf8(
    'src/app/api/olympus/moderation/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const modSchema = z.object({
  threadId: z.string().uuid(),
  action: z.enum(['approved', 'rejected']),
  reason: z.string().max(300).optional(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = modSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid moderation payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('forum_threads')
    .update({ moderation_status: parsed.data.action })
    .eq('id', parsed.data.threadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('moderation_logs').insert({
    moderator_id: session.profile.id,
    target_type: 'forum_thread',
    target_id: parsed.data.threadId,
    action: parsed.data.action,
    reason: parsed.data.reason?.trim() || 'Olympus Decree 147 moderation decision',
  });

  return NextResponse.json({ ok: true, threadId: parsed.data.threadId, status: parsed.data.action });
}
`
);

// 3.6 /api/payments/create (khop 100% payment_transactions)
writeUtf8(
    'src/app/api/payments/create/route.ts',
    `import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { buildServiceOrderCode } from '@/modules/billing';

const createOrderSchema = z.object({
  planCode: z.string().min(2).max(60),
  invoiceRequested: z.boolean().default(false),
  buyerTaxCode: z.string().max(30).optional().nullable(),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: plan } = await supabase
    .from('service_plans')
    .select('id, code, name_vi, price_vnd, credits_granted, duration_days')
    .eq('code', parsed.data.planCode)
    .eq('is_active', true)
    .maybeSingle();

  if (!plan || plan.price_vnd <= 0) {
    return NextResponse.json({ error: 'Paid service plan not found.' }, { status: 404 });
  }

  const seq = crypto.randomBytes(3).toString('hex');
  const providerTxId = buildServiceOrderCode(plan.code, seq);

  const { data: tx, error } = await supabase
    .from('payment_transactions')
    .insert({
      user_id: session.profile.id,
      plan_id: plan.id,
      provider_tx_id: providerTxId,
      amount_vnd: plan.price_vnd,
      vat_included: true,
      invoice_requested: parsed.data.invoiceRequested,
      buyer_tax_code: parsed.data.buyerTaxCode?.trim() || null,
      status: 'pending',
    })
    .select(
      'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    transaction: { ...tx, plan_code: plan.code, plan_name_vi: plan.name_vi },
    plan,
  });
}
`
);

// 3.7 /api/payments/webhook (khop 100% payment_transactions + user_credits_ledger + profiles)
writeUtf8(
    'src/app/api/payments/webhook/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  buildReceiptNumber,
  evaluateWebhookReconciliation,
  inferTierFromPlanCode,
} from '@/modules/billing';

const webhookSchema = z.object({
  providerTxId: z.string().min(4).max(64),
  transferAmount: z.number().int().positive(),
  content: z.string().min(4).max(500),
});

export async function POST(request: Request) {
  const configuredSecret = process.env.SEPAY_WEBHOOK_SECRET || '';
  const authHeader = request.headers.get('authorization') || '';
  const secretMatched =
    Boolean(configuredSecret) &&
    (authHeader === \`Apikey \${configuredSecret}\` || authHeader === \`Bearer \${configuredSecret}\`);

  const session = await getServerSession();
  const isAdminManual = session.role === 'admin';
  if (!secretMatched && !isAdminManual) {
    return NextResponse.json({ error: 'Unauthorized webhook caller.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: tx } = await supabase
    .from('payment_transactions')
    .select('id, user_id, plan_id, provider_tx_id, amount_vnd, status, paid_at, created_at')
    .eq('provider_tx_id', parsed.data.providerTxId)
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ error: 'Payment transaction not found.' }, { status: 404 });
  }

  const decision = evaluateWebhookReconciliation(
    { status: tx.status, amount_vnd: tx.amount_vnd, provider_tx_id: tx.provider_tx_id },
    parsed.data.transferAmount,
    parsed.data.content
  );

  if (!decision.shouldCredit) {
    return NextResponse.json({
      reconciled: false,
      reason: decision.reason,
      providerTxId: tx.provider_tx_id,
    });
  }

  const nowIso = new Date().toISOString();
  const receiptNo = buildReceiptNumber(tx.provider_tx_id, nowIso);

  const { error: updErr } = await supabase
    .from('payment_transactions')
    .update({ status: 'paid', paid_at: nowIso })
    .eq('id', tx.id)
    .eq('status', 'pending');

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  const { data: plan } = await supabase
    .from('service_plans')
    .select('code, credits_granted')
    .eq('id', tx.plan_id)
    .maybeSingle();

  const creditsGranted = Number(plan?.credits_granted ?? 0);
  if (creditsGranted > 0) {
    await supabase.from('user_credits_ledger').insert({
      user_id: tx.user_id,
      delta: creditsGranted,
      reason: 'plan_purchase',
      ref_id: tx.id,
    });
  }

  const upgradedTier = plan?.code ? inferTierFromPlanCode(plan.code) : null;
  if (upgradedTier) {
    await supabase
      .from('profiles')
      .update({ membership_tier: upgradedTier })
      .eq('id', tx.user_id);
  }

  return NextResponse.json({
    reconciled: true,
    receiptNo,
    providerTxId: tx.provider_tx_id,
    creditsGranted,
    upgradedTier,
  });
}
`
);

// 3.8 Dong bo luon /api/ai/orchestrate theo dung cot ai_usage_logs thuc te
writeUtf8(
    'src/app/api/ai/orchestrate/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { runEightLayerAi } from '@/modules/ai-orchestrator';

const reqSchema = z.object({
  prompt: z.string().min(2).max(2000),
  locale: z.enum(['vi', 'en']).default('vi'),
  zoneContext: z.enum(['lyceum', 'alexandria', 'atlantis', 'general']).default('general'),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = reqSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid AI prompt payload.' }, { status: 400 });
  }

  const startedAt = Date.now();
  const session = await getServerSession();
  const result = await runEightLayerAi({
    prompt: parsed.data.prompt,
    locale: parsed.data.locale,
    zoneContext: parsed.data.zoneContext,
    allowExternalLlm: !session.isGuest,
  });
  const latencyMs = Math.max(1, Date.now() - startedAt);

  if (!session.isGuest && session.profile) {
    const supabase = await createClient();
    await supabase.from('ai_usage_logs').insert({
      user_id: session.profile.id,
      layer_route: \`\${result.intent}:\${result.provider}\`,
      model_used: result.provider,
      tokens_in: Math.ceil(result.sanitizedPrompt.length / 4),
      tokens_out: Math.ceil(result.answer.length / 4),
      latency_ms: latencyMs,
      guardrail_passed: true,
      eval_score: 1.0,
    });
  }

  return NextResponse.json(result);
}
`
);

// ============================================================================
// 4. CAP NHAT JOURNAL PAGE & CLIENT (CONTENT_MD_VI + OPTION_KEY + 6 CATEGORY)
// ============================================================================
writeUtf8(
    'src/components/zones/JournalShellClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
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
    return posts.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (!q) return true;
      return (
        p.title_vi.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_vi.toLowerCase().includes(q)
      );
    });
  }, [posts, search, selectedCat]);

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
                    <p className="al-label mt-1 line-clamp-2 text-[#B8C7DC]">
                      {locale === 'vi' ? post.summary_vi : post.summary_en}
                    </p>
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

              <p className="al-body rounded-lg border-l-2 border-[#E6C24A] bg-[#0B1320]/70 px-4 py-3 text-[#C7D4E6]">
                {locale === 'vi' ? activePost.summary_vi : activePost.summary_en}
              </p>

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
                              style={{ width: \`\${pct}%\` }}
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
`
);

writeUtf8(
    'src/app/journal/page.tsx',
    `import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  JournalShellClient,
  type JournalPollItem,
  type JournalPollOption,
  type JournalPostItem,
} from '@/components/zones/JournalShellClient';

function normalizePollOptions(raw: unknown): JournalPollOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, idx) => {
    if (typeof entry === 'string') {
      return { key: \`opt_\${idx}\`, label_vi: entry, label_en: entry };
    }
    const obj = entry as { key?: string; label_vi?: string; label_en?: string };
    return {
      key: obj.key || \`opt_\${idx}\`,
      label_vi: obj.label_vi || obj.key || \`Option \${idx + 1}\`,
      label_en: obj.label_en || obj.label_vi || \`Option \${idx + 1}\`,
    };
  });
}

async function JournalContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  let postQuery = supabase
    .from('journal_posts')
    .select(
      'id, slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, published_at'
    )
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  let pollQuery = supabase
    .from('journal_polls')
    .select('id, post_id, question_vi, question_en, options, closes_at, is_demo_public');

  if (session.isGuest) {
    postQuery = postQuery.eq('is_demo_public', true);
    pollQuery = pollQuery.eq('is_demo_public', true);
  }

  const [postRes, pollRes, voteRes] = await Promise.all([
    postQuery,
    pollQuery,
    supabase.from('journal_poll_votes').select('poll_id, user_id, option_key'),
  ]);

  const votes = voteRes.data ?? [];
  const polls: JournalPollItem[] = (pollRes.data ?? []).map((p) => {
    const options = normalizePollOptions(p.options);
    const voteCounts: Record<string, number> = {};
    for (const opt of options) voteCounts[opt.key] = 0;

    let myVoteKey: string | null = null;
    for (const v of votes) {
      if (v.poll_id !== p.id) continue;
      voteCounts[v.option_key] = (voteCounts[v.option_key] ?? 0) + 1;
      if (session.profile && v.user_id === session.profile.id) {
        myVoteKey = v.option_key;
      }
    }

    return {
      id: p.id,
      post_id: p.post_id,
      question_vi: p.question_vi,
      question_en: p.question_en,
      options,
      voteCounts,
      myVoteKey,
    };
  });

  const canPublish = session.role === 'teacher' || session.role === 'admin';

  return (
    <JournalShellClient
      posts={(postRes.data ?? []) as JournalPostItem[]}
      polls={polls}
      isGuest={session.isGuest}
      canPublish={canPublish}
    />
  );
}

export default function JournalPage() {
  return (
    <Suspense fallback={<JournalShellClient posts={[]} polls={[]} isGuest={true} />}>
      <JournalContent />
    </Suspense>
  );
}
`
);

// ============================================================================
// 5. CAP NHAT AGORA PAGE & CLIENT (CONTENT_MD + JOIN PROFILES)
// ============================================================================
writeUtf8(
    'src/components/zones/AgoraShellClient.tsx',
    `'use client';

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
          msg: \`\${t('agora8.submittedRejected')} \${(json.reasons ?? [json.error ?? 'Error']).join(' ')}\`,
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
`
);

writeUtf8(
    'src/app/agora/page.tsx',
    `import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  AgoraShellClient,
  type ForumCategoryItem,
  type ForumReplyItem,
  type ForumThreadItem,
} from '@/components/zones/AgoraShellClient';

function pickAuthorLabel(profRaw: unknown): string {
  const row = Array.isArray(profRaw) ? profRaw[0] : profRaw;
  if (!row || typeof row !== 'object') return 'Học giả Lyceum';
  const p = row as { display_name?: string; alias_code?: string | null; is_under_16?: boolean };
  if (p.is_under_16 && p.alias_code) return p.alias_code;
  return p.display_name || 'Học giả Lyceum';
}

async function AgoraContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  let catQuery = supabase
    .from('forum_categories')
    .select('id, slug, title_vi, title_en, min_tier_to_post')
    .order('sort_order', { ascending: true });

  let threadQuery = supabase
    .from('forum_threads')
    .select(
      'id, category_id, title, content_md, moderation_status, is_pinned, created_at, profiles(display_name, alias_code, is_under_16)'
    )
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(40);

  if (session.isGuest) {
    catQuery = catQuery.eq('is_demo_public', true);
    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);
  }

  const [catRes, threadRes, replyRes] = await Promise.all([
    catQuery,
    threadQuery,
    supabase
      .from('forum_replies')
      .select(
        'id, thread_id, content_md, moderation_status, created_at, profiles(display_name, alias_code, is_under_16)'
      )
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: true })
      .limit(100),
  ]);

  const threads: ForumThreadItem[] = (threadRes.data ?? []).map((row) => ({
    id: row.id,
    category_id: row.category_id,
    author_label: pickAuthorLabel(row.profiles),
    title: row.title,
    content_md: row.content_md,
    moderation_status: row.moderation_status,
    is_pinned: row.is_pinned,
    created_at: row.created_at,
  }));

  const replies: ForumReplyItem[] = (replyRes.data ?? []).map((row) => ({
    id: row.id,
    thread_id: row.thread_id,
    author_label: pickAuthorLabel(row.profiles),
    content_md: row.content_md,
    moderation_status: row.moderation_status,
    created_at: row.created_at,
  }));

  return (
    <AgoraShellClient
      categories={(catRes.data ?? []) as ForumCategoryItem[]}
      threads={threads}
      replies={replies}
      isGuest={session.isGuest}
      userTier={session.profile?.membership_tier ?? 'free'}
      userRole={session.role}
    />
  );
}

export default function AgoraPage() {
  return (
    <Suspense fallback={<AgoraShellClient categories={[]} threads={[]} replies={[]} isGuest={true} />}>
      <AgoraContent />
    </Suspense>
  );
}
`
);

// ============================================================================
// 6. CAP NHAT BILLING PAGE & CLIENT (KHOP 100% SERVICE_PLANS & PAYMENT_TX)
// ============================================================================
writeUtf8(
    'src/components/billing/BillingPortalClient.tsx',
    `'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, CheckCircle2, Coins, CreditCard, Receipt, ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  buildReceiptNumber,
  calculateTaxBreakdown,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';

interface Props {
  isGuest: boolean;
  isAdmin: boolean;
  currentTier: string;
  creditsBalance: number;
  plans: ServicePlanItem[];
  transactions: PaymentTransactionItem[];
  ledger: CreditsLedgerEntry[];
}

export function BillingPortalClient({
  isGuest,
  isAdmin,
  currentTier,
  creditsBalance: initialBalance,
  plans,
  transactions: initialTx,
  ledger: initialLedger,
}: Props) {
  const { locale, t } = useAppContext();
  const [balance, setBalance] = useState(initialBalance);
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>(initialTx);
  const [ledger, setLedger] = useState<CreditsLedgerEntry[]>(initialLedger);
  const [activeOrder, setActiveOrder] = useState<PaymentTransactionItem | null>(null);
  const [invoiceRequested, setInvoiceRequested] = useState(false);
  const [buyerTaxCode, setBuyerTaxCode] = useState('');
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const bankId = process.env.NEXT_PUBLIC_COFFEE_BANK_ID || 'MB';
  const accountNo = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NO || '';
  const accountName = process.env.NEXT_PUBLIC_COFFEE_ACCOUNT_NAME || '';

  const handleCreateOrder = async (planCode: string) => {
    setBusyPlan(planCode);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planCode,
          invoiceRequested,
          buyerTaxCode: invoiceRequested ? buyerTaxCode.trim() : null,
        }),
      });
      const json = (await res.json()) as {
        transaction?: PaymentTransactionItem;
        error?: string;
      };
      if (!res.ok || !json.transaction) {
        setNotice(json.error || 'Could not create order');
        return;
      }
      setActiveOrder(json.transaction);
      setTransactions((prev) => [json.transaction!, ...prev]);
    } finally {
      setBusyPlan(null);
    }
  };

  const handleSimulateWebhook = async (tx: PaymentTransactionItem) => {
    setConfirmBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerTxId: tx.provider_tx_id,
          transferAmount: tx.amount_vnd,
          content: \`TT DICH VU \${tx.provider_tx_id}\`,
        }),
      });
      const json = (await res.json()) as {
        reconciled?: boolean;
        receiptNo?: string;
        creditsGranted?: number;
        error?: string;
      };
      if (!res.ok || !json.reconciled) {
        setNotice(json.error || 'Reconciliation skipped');
        return;
      }
      setTransactions((prev) =>
        prev.map((item) =>
          item.id === tx.id ? { ...item, status: 'paid', paid_at: new Date().toISOString() } : item
        )
      );
      const granted = Number(json.creditsGranted ?? 0);
      if (granted > 0) {
        setBalance((b) => b + granted);
        setLedger((prev) => [
          {
            id: \`live-\${prev.length + 1}\`,
            user_id: tx.user_id,
            delta: granted,
            reason: 'plan_purchase',
            ref_id: tx.id,
            created_at: 'just now',
          },
          ...prev,
        ]);
      }
      setActiveOrder(null);
      setNotice(\`Đã đối soát biên lai \${json.receiptNo} (+\${granted} Credits).\`);
    } finally {
      setConfirmBusy(false);
    }
  };

  const orderQrUrl =
    activeOrder && accountNo
      ? \`https://img.vietqr.io/image/\${encodeURIComponent(bankId)}-\${encodeURIComponent(accountNo)}-compact2.png?amount=\${activeOrder.amount_vnd}&addInfo=\${encodeURIComponent(activeOrder.provider_tx_id)}&accountName=\${encodeURIComponent(accountName)}\`
      : '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2E4161] bg-[#131D2E] px-5 py-3.5">
        <div>
          <h1 className="al-heading text-[#E6C24A]">{t('billing8.title')}</h1>
          <p className="al-label mt-0.5 text-[#C7D4E6]">{t('billing8.subtitle')}</p>
        </div>

        {!isGuest && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.currentTier')}</div>
              <div className="font-bold uppercase text-[#38A3C7]">{currentTier}</div>
            </div>
            <div className="rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-3.5 py-2">
              <div className="al-label text-[11px]">{t('billing8.creditsBalance')}</div>
              <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
                <Coins className="h-4 w-4" />
                {balance.toLocaleString('vi-VN')}
              </div>
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Optional VAT invoice toggle before creating order */}
      {!isGuest && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#24324A] bg-[#131D2E] px-4 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 al-label text-[#F1ECE1]">
            <input
              type="checkbox"
              checked={invoiceRequested}
              onChange={(e) => setInvoiceRequested(e.target.checked)}
              className="h-4 w-4 accent-[#E6C24A]"
            />
            <span>Yêu cầu xuất hóa đơn điện tử (đã gồm VAT)</span>
          </label>
          {invoiceRequested && (
            <input
              type="text"
              value={buyerTaxCode}
              onChange={(e) => setBuyerTaxCode(e.target.value)}
              placeholder="Mã số thuế đơn vị / cá nhân..."
              className="al-label rounded-md border border-[#33486B] bg-[#0B1320] px-3 py-1 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const features = locale === 'vi' ? plan.features_vi : plan.features_en;
          return (
            <article
              key={plan.code}
              className="flex flex-col justify-between rounded-xl border border-[#2E4161] bg-[#131D2E] p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="al-label uppercase tracking-wider text-[#38A3C7]">
                    +{plan.credits_granted} Credits · {plan.duration_days}d
                  </span>
                  <CreditCard className="h-4 w-4 text-[#E6C24A]" />
                </div>
                <h2 className="al-body font-bold text-[#F1ECE1]">
                  {locale === 'vi' ? plan.name_vi : plan.name_en}
                </h2>
                <div className="text-2xl font-bold text-[#E6C24A]">
                  {plan.price_vnd.toLocaleString('vi-VN')}đ
                </div>
                <ul className="space-y-1.5 pt-1">
                  {features.map((f, i) => (
                    <li key={i} className="al-label flex items-start gap-1.5 text-[#C7D4E6]">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isGuest ? (
                <Link
                  href="/login?next=/billing"
                  className="al-label block w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] py-2 text-center font-semibold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                >
                  {t('ui.login')}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={busyPlan === plan.code}
                  onClick={() => handleCreateOrder(plan.code)}
                  className="al-label w-full rounded-lg bg-[#E6C24A] py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
                >
                  {busyPlan === plan.code
                    ? t('billing8.creatingOrder')
                    : t('billing8.selectPlanBtn')}
                </button>
              )}
            </article>
          );
        })}
      </div>

      {activeOrder && (
        <section className="grid items-center gap-5 rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] p-5 md:grid-cols-[200px_1fr]">
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-center">
            {orderQrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={orderQrUrl}
                alt={activeOrder.provider_tx_id}
                className="mx-auto h-44 w-44 rounded bg-white p-1.5 object-contain"
              />
            ) : (
              <p className="al-label py-12">VietQR</p>
            )}
          </div>
          <div className="space-y-2.5">
            <h3 className="al-body font-bold text-[#E6C24A]">{t('billing8.orderReadyTitle')}</h3>
            <p className="al-label">
              {t('billing8.orderCodeLabel')}:{' '}
              <span className="font-mono font-bold text-[#F1ECE1]">
                {activeOrder.provider_tx_id}
              </span>
            </p>
            <p className="al-label">
              {t('billing8.amountLabel')}:{' '}
              <span className="font-bold text-[#E6C24A]">
                {activeOrder.amount_vnd.toLocaleString('vi-VN')}đ
              </span>
            </p>
            {isAdmin && (
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => handleSimulateWebhook(activeOrder)}
                className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
              >
                <CheckCircle2 className="h-4 w-4" />
                {t('billing8.demoConfirmBtn')}
              </button>
            )}
          </div>
        </section>
      )}

      <div className="al-label flex items-center gap-2 rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2.5 text-[#C7D4E6]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#E6C24A]" />
        <span>{t('billing8.separateCoffeeNote')}</span>
      </div>

      {!isGuest && (
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <section className="overflow-x-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">
                {t('billing8.receiptsTitle')}
              </h2>
            </div>
            {transactions.length === 0 ? (
              <p className="al-label">{t('billing8.noReceipts')}</p>
            ) : (
              <table className="w-full min-w-[540px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">{t('billing8.colTax')}</th>
                    <th className="py-2">{t('billing8.colStatus')}</th>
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
                        <td className="py-2">
                          <span
                            className={
                              tx.status === 'paid'
                                ? 'rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-[11px] text-emerald-300'
                                : 'rounded-full border border-amber-500/40 bg-amber-950/40 px-2 py-0.5 text-[11px] text-amber-300'
                            }
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <section className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-[#E6C24A]" />
              <h2 className="al-body font-semibold text-[#E6C24A]">{t('billing8.ledgerTitle')}</h2>
            </div>
            {ledger.length === 0 ? (
              <p className="al-label">{t('billing8.noLedger')}</p>
            ) : (
              <div className="space-y-2">
                {ledger.map((row) => (
                  <div
                    key={row.id}
                    className="al-label flex items-center justify-between rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                  >
                    <span className="truncate pr-2 text-[#F1ECE1]">{row.reason}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {row.delta >= 0 ? \`+\${row.delta}\` : row.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/billing/page.tsx',
    `import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { BillingPortalClient } from '@/components/billing/BillingPortalClient';
import {
  computeAppendOnlyBalance,
  type CreditsLedgerEntry,
  type PaymentTransactionItem,
  type ServicePlanItem,
} from '@/modules/billing';

async function BillingContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  const { data: planRows } = await supabase
    .from('service_plans')
    .select(
      'id, code, name_vi, name_en, price_vnd, credits_granted, duration_days, features_vi, features_en, is_active'
    )
    .eq('is_active', true)
    .order('price_vnd', { ascending: true });

  const plans: ServicePlanItem[] = (planRows ?? []).map((p) => ({
    id: p.id,
    code: p.code,
    name_vi: p.name_vi,
    name_en: p.name_en,
    price_vnd: Number(p.price_vnd),
    credits_granted: Number(p.credits_granted),
    duration_days: Number(p.duration_days),
    features_vi: Array.isArray(p.features_vi) ? (p.features_vi as string[]) : [],
    features_en: Array.isArray(p.features_en) ? (p.features_en as string[]) : [],
  }));

  const planCodeById = new Map(plans.map((p) => [p.id, p.code]));
  let transactions: PaymentTransactionItem[] = [];
  let ledger: CreditsLedgerEntry[] = [];

  if (!session.isGuest && session.profile) {
    const [txRes, ledRes] = await Promise.all([
      supabase
        .from('payment_transactions')
        .select(
          'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
        )
        .eq('user_id', session.profile.id)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('user_credits_ledger')
        .select('id, user_id, delta, reason, ref_id, created_at')
        .eq('user_id', session.profile.id)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    transactions = (txRes.data ?? []).map((row) => ({
      ...(row as PaymentTransactionItem),
      plan_code: planCodeById.get(row.plan_id) ?? row.plan_id.slice(0, 8),
    }));
    ledger = (ledRes.data ?? []) as CreditsLedgerEntry[];
  }

  const balance = computeAppendOnlyBalance(ledger.map((r) => Number(r.delta ?? 0)));

  return (
    <BillingPortalClient
      isGuest={session.isGuest}
      isAdmin={session.role === 'admin'}
      currentTier={session.profile?.membership_tier ?? 'free'}
      creditsBalance={balance}
      plans={plans}
      transactions={transactions}
      ledger={ledger}
    />
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <BillingContent />
    </Suspense>
  );
}
`
);

// ============================================================================
// 7. CAP NHAT OLYMPUS PAGE & CLIENT (KHOP 100% CONTENT_MD & PAYMENT_TX)
// ============================================================================
writeUtf8(
    'src/components/olympus/OlympusDashboardClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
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
}

export function OlympusDashboardClient({
  counts,
  pendingThreads: initialPending,
  modLogs,
  profiles: initialProfiles,
  transactions: initialTx,
}: Props) {
  const { t } = useAppContext();
  const [tab, setTab] = useState<'moderation' | 'revenue' | 'users' | 'modlogs'>('moderation');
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
      setNotice(\`Đã cập nhật chủ đề Agora: \${action} (đã ghi moderation_logs).\`);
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
      setNotice(\`Đã đối soát \${tx.provider_tx_id} → Biên lai \${json.receiptNo}.\`);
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

      <div className="flex flex-wrap gap-2">
        {(
          [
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
`
);

writeUtf8(
    'src/app/(olympus)/olympus/page.tsx',
    `import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import {
  OlympusDashboardClient,
  type OlympusModLogRow,
  type OlympusPendingThread,
  type OlympusProfileRow,
} from '@/components/olympus/OlympusDashboardClient';
import type { PaymentTransactionItem } from '@/modules/billing';

function pickAuthorLabel(profRaw: unknown): string {
  const row = Array.isArray(profRaw) ? profRaw[0] : profRaw;
  if (!row || typeof row !== 'object') return 'Học giả Lyceum';
  const p = row as { display_name?: string; alias_code?: string | null; is_under_16?: boolean };
  if (p.is_under_16 && p.alias_code) return p.alias_code;
  return p.display_name || 'Học giả Lyceum';
}

async function OlympusContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'olympus')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [uRes, fRes, cRes, profList, txList, modLogList, planRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('forum_threads')
      .select(
        'id, title, content_md, moderation_status, profiles(display_name, alias_code, is_under_16)'
      )
      .eq('moderation_status', 'pending')
      .order('created_at', { ascending: false })
      .limit(30),
    supabase.from('user_consents').select('id', { count: 'exact', head: true }),
    supabase
      .from('profiles')
      .select('id, display_name, role, membership_tier, is_under_16')
      .limit(50),
    supabase
      .from('payment_transactions')
      .select(
        'id, user_id, plan_id, provider_tx_id, amount_vnd, vat_included, invoice_requested, buyer_tax_code, status, paid_at, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('moderation_logs')
      .select('id, target_type, action, reason, created_at')
      .order('created_at', { ascending: false })
      .limit(40),
    supabase.from('service_plans').select('id, code'),
  ]);

  const planCodeById = new Map((planRes.data ?? []).map((p) => [p.id, p.code]));

  const pendingThreads: OlympusPendingThread[] = (fRes.data ?? []).map((row) => ({
    id: row.id,
    author_label: pickAuthorLabel(row.profiles),
    title: row.title,
    content_md: row.content_md,
    moderation_status: row.moderation_status,
  }));

  const transactions: PaymentTransactionItem[] = (txList.data ?? []).map((row) => ({
    ...(row as PaymentTransactionItem),
    plan_code: planCodeById.get(row.plan_id) ?? row.plan_id.slice(0, 8),
  }));

  return (
    <OlympusDashboardClient
      counts={{
        users: uRes.count ?? 0,
        pendingThreads: pendingThreads.length,
        payments: transactions.length,
        consents: cRes.count ?? 0,
      }}
      pendingThreads={pendingThreads}
      modLogs={(modLogList.data ?? []) as OlympusModLogRow[]}
      profiles={(profList.data ?? []) as OlympusProfileRow[]}
      transactions={transactions}
    />
  );
}

export default function OlympusPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <OlympusContent />
    </Suspense>
  );
}
`
);

// ============================================================================
// 8. CAP NHAT 8 CA VITEST KHOP 100% SCHEMA THUC TE
// ============================================================================
writeUtf8(
    'tests/billing-community/step8.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  buildReceiptNumber,
  buildServiceOrderCode,
  calculateTaxBreakdown,
  canTierPostInRoom,
  computeAppendOnlyBalance,
  evaluateWebhookReconciliation,
  exportTaxCsv,
  inferTierFromPlanCode,
  summarizeTaxRevenue,
  type PaymentTransactionItem,
} from '@/modules/billing';

describe('Aurelia Lyceum — Step 8 (Aligned Real Schema): Billing, Tax, Webhook & Agora RBAC', () => {
  it('enforces Agora room minimum tier (free / member / pro) accurately', () => {
    expect(canTierPostInRoom('free', 'free', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'member', 'student')).toBe(false);
    expect(canTierPostInRoom('member', 'member', 'student')).toBe(true);
    expect(canTierPostInRoom('pro', 'member', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'teacher')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'admin')).toBe(true);
    expect(inferTierFromPlanCode('scholar_member')).toBe('member');
    expect(inferTierFromPlanCode('educator_pro')).toBe('pro');
    expect(inferTierFromPlanCode('credits_100')).toBeNull();
  });

  it('calculates 7% digital service tax breakdown accurately', () => {
    const res = calculateTaxBreakdown(100000, 7);
    expect(res.grossVnd).toBe(100000);
    expect(res.taxVnd).toBe(7000);
    expect(res.netVnd).toBe(93000);
  });

  it('builds deterministic service provider_tx_id distinct from voluntary coffee memo', () => {
    const code = buildServiceOrderCode('educator_pro', 'a1b2c3');
    expect(code.startsWith('ALSVC')).toBe(true);
    expect(code).not.toContain('Ung ho');
    expect(buildReceiptNumber(code, '2026-12-13T00:00:00Z')).toMatch(/^AL-202612-/);
  });

  it('prevents double-crediting on duplicate webhooks (idempotency)', () => {
    const paidTx = { status: 'paid' as const, amount_vnd: 129000, provider_tx_id: 'ALSVCMEM123456' };
    const dup = evaluateWebhookReconciliation(paidTx, 129000, 'ALSVCMEM123456');
    expect(dup.shouldCredit).toBe(false);
    expect(dup.reason).toBe('already_paid_idempotent');
  });

  it('rejects underpaid or mismatched webhook transfers', () => {
    const pendingTx = { status: 'pending' as const, amount_vnd: 129000, provider_tx_id: 'ALSVCMEM123456' };
    expect(evaluateWebhookReconciliation(pendingTx, 100000, 'ALSVCMEM123456').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'WRONG_MEMO').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'CK ALSVCMEM123456').shouldCredit).toBe(true);
  });

  it('computes append-only credits ledger balance accurately', () => {
    expect(computeAppendOnlyBalance([100, 300, -50, -25])).toBe(325);
  });

  it('summarizes paid revenue, tax provision, and invoice requests excluding pending rows', () => {
    const txs: PaymentTransactionItem[] = [
      {
        id: '1',
        user_id: 'u1',
        plan_id: 'p1',
        plan_code: 'scholar_member',
        provider_tx_id: 'ALSVC1',
        amount_vnd: 100000,
        vat_included: true,
        invoice_requested: true,
        buyer_tax_code: '0312345678',
        status: 'paid',
        paid_at: '2026-12-13T01:00:00Z',
        created_at: '2026-12-13T00:00:00Z',
      },
      {
        id: '2',
        user_id: 'u2',
        plan_id: 'p2',
        plan_code: 'credits_100',
        provider_tx_id: 'ALSVC2',
        amount_vnd: 49000,
        vat_included: true,
        invoice_requested: false,
        buyer_tax_code: null,
        status: 'pending',
        paid_at: null,
        created_at: '2026-12-13T00:10:00Z',
      },
    ];
    const summary = summarizeTaxRevenue(txs);
    expect(summary.paidCount).toBe(1);
    expect(summary.pendingCount).toBe(1);
    expect(summary.invoiceRequestedCount).toBe(1);
    expect(summary.grossPaidVnd).toBe(100000);
    expect(summary.totalTaxVnd).toBe(7000);
    expect(summary.netRevenueVnd).toBe(93000);
    expect(summary.byMonth[0].month).toBe('2026-12');
  });

  it('exports valid CSV rows with buyer_tax_code for paid transactions only', () => {
    const csv = exportTaxCsv([
      {
        id: '1',
        user_id: 'u1',
        plan_id: 'p3',
        plan_code: 'educator_pro',
        provider_tx_id: 'ALSVCPRO99',
        amount_vnd: 299000,
        vat_included: true,
        invoice_requested: true,
        buyer_tax_code: '0312345678',
        status: 'paid',
        paid_at: '2026-12-13T02:00:00Z',
        created_at: '2026-12-13T01:55:00Z',
      },
    ]);
    const lines = csv.split('\\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('buyer_tax_code');
    expect(lines[1]).toContain('ALSVCPRO99');
    expect(lines[1]).toContain('0312345678');
  });
});
`
);

console.log('\n=== DA DONG BO 100% BUOC 8 VOI LUOC DO SUPABASE THUC TE ===');