import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. SQL MIGRATION BO SUNG CHO BUOC 8 CHUAN (POLLS, REPLIES, MOD LOGS, BILLING)
// ============================================================================
writeUtf8(
    'supabase/migrations/20261213_006_step8_polls_replies_billing_tax.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 8 (CHUAN): POLLS, REPLIES, MODERATION LOGS & BILLING
-- ============================================================================

-- 1. THAM DO DU LUAN TRUC TIEP TRONG NHAT KY (JOURNAL_POLLS & JOURNAL_POLL_VOTES)
CREATE TABLE IF NOT EXISTS public.journal_polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.journal_posts(id) ON DELETE CASCADE,
  question_vi text NOT NULL,
  question_en text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.journal_poll_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.journal_polls(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  option_index integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_id, user_id)
);

ALTER TABLE public.journal_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_poll_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "polls_public_read" ON public.journal_polls;
CREATE POLICY "polls_public_read" ON public.journal_polls
  FOR SELECT USING (is_active = true OR public.current_user_role() IN ('teacher', 'admin'));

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

-- 2. BINH LUAN AGORA (FORUM_REPLIES) & NHAT KY KIEM DUYET (MODERATION_LOGS)
CREATE TABLE IF NOT EXISTS public.forum_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.forum_threads(id) ON DELETE CASCADE,
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_label text NOT NULL DEFAULT 'Scholar',
  body text NOT NULL,
  moderation_status text NOT NULL DEFAULT 'approved',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.moderation_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  moderator_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.forum_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;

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

-- 3. THU PHI MINH BACH: GOI DICH VU, SO CAI CREDITS MOT CHIEU & HOA DON THANH TOAN
CREATE TABLE IF NOT EXISTS public.service_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name_vi text NOT NULL,
  name_en text NOT NULL,
  description_vi text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  tier_granted text NOT NULL DEFAULT 'free',
  credits_granted integer NOT NULL DEFAULT 0,
  price_vnd integer NOT NULL DEFAULT 0,
  billing_cycle text NOT NULL DEFAULT 'one_time',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 1
);

ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS code text;
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS description_vi text NOT NULL DEFAULT '';
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS description_en text NOT NULL DEFAULT '';
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS tier_granted text NOT NULL DEFAULT 'free';
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS credits_granted integer NOT NULL DEFAULT 0;
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS price_vnd integer NOT NULL DEFAULT 0;
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS billing_cycle text NOT NULL DEFAULT 'one_time';
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.service_plans
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS public.user_credits_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delta integer NOT NULL,
  balance_after integer NOT NULL DEFAULT 0,
  reason text NOT NULL,
  reference_tx_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Bao ve so cai Credits MOT CHIEU (chi INSERT, chan UPDATE/DELETE)
ALTER TABLE public.user_credits_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "credits_ledger_read_own_or_admin" ON public.user_credits_ledger;
CREATE POLICY "credits_ledger_read_own_or_admin" ON public.user_credits_ledger
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "credits_ledger_admin_insert" ON public.user_credits_ledger;
CREATE POLICY "credits_ledger_admin_insert" ON public.user_credits_ledger
  FOR INSERT WITH CHECK (public.current_user_role() = 'admin');

ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS plan_code text NOT NULL DEFAULT 'credits_pack';
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS order_code text;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS amount_vnd integer NOT NULL DEFAULT 0;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS vat_rate numeric(4,2) NOT NULL DEFAULT 0;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS tax_vnd integer NOT NULL DEFAULT 0;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS net_revenue_vnd integer NOT NULL DEFAULT 0;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS credits_granted integer NOT NULL DEFAULT 0;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'vietqr_sepay';
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS provider_ref text;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS receipt_no text;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_tx_order_code
  ON public.payment_transactions (order_code)
  WHERE order_code IS NOT NULL;

ALTER TABLE public.service_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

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

-- 4. SEED 3 GOI DICH VU MINH BACH + 4 CHUYEN MUC CHUAN (AI/STEM/NCKH/DMST) + POLL MAU
INSERT INTO public.service_plans (code, name_vi, name_en, description_vi, description_en, tier_granted, credits_granted, price_vnd, billing_cycle, sort_order)
VALUES
  (
    'credits_100',
    'Gói 100 Credits Học thuật',
    '100 Academic Credits Pack',
    'Dùng cho OCR ảnh đề thi, tạo đề tương đương và trợ lý sư phạm AI.',
    'Used for exam OCR, equivalent variant generation, and AI Socratic assistance.',
    'free',
    100,
    49000,
    'one_time',
    1
  ),
  (
    'scholar_plus',
    'Gói Học giả Plus (30 ngày)',
    'Scholar Plus (30 Days)',
    'Mở toàn bộ diễn đàn Agora nâng cao, 300 Credits AI và kho bài giảng chuyên sâu.',
    'Unlocks advanced Agora rooms, 300 AI Credits, and deep interactive lectures.',
    'plus',
    300,
    129000,
    'monthly',
    2
  ),
  (
    'educator_pro',
    'Gói Giáo viên Pro (30 ngày)',
    'Educator Pro (30 Days)',
    'Không giới hạn ma trận đề, xuất đề đa mã kèm SVG, 1.000 Credits và thống kê p-d chuyên sâu.',
    'Unlimited exam matrices, multi-code SVG export, 1,000 Credits, and deep p-d analytics.',
    'pro',
    1000,
    299000,
    'monthly',
    3
  )
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.journal_posts (slug, category, title_vi, title_en, summary_vi, summary_en, content_vi, content_en, is_published, is_demo_public, published_at)
VALUES
  (
    'ai-socratic-math-pedagogy',
    'AI',
    'Ứng dụng AI gợi mở Socratic trong dạy học Giải tích THPT',
    'Applying Socratic AI Pedagogy in High School Calculus',
    'Cách thiết kế trợ lý AI gợi mở từng bước thay vì đưa thẳng đáp án giúp học sinh tự xây dựng tư duy chứng minh.',
    'Designing step-by-step Socratic AI tutors that cultivate mathematical proof skills instead of handing out raw answers.',
    'Khi học sinh gặp bài toán cực trị $f''(x) = 0$, việc AI hỏi ngược về tập xác định và dấu đạo hàm giúp ghi nhớ bản chất bền vững hơn $2.3$ lần so với chép lời giải mẫu.',
    'When students face $f''(x) = 0$ extrema problems, Socratic questioning on domain and sign tables builds far deeper retention than reading finished solutions.',
    true,
    true,
    now() - interval '3 hours'
  ),
  (
    'stem-trigonometry-sundial',
    'STEM',
    'Dự án STEM: Chế tạo đồng hồ mặt trời bằng Lượng giác & Hình học',
    'STEM Project: Building an Ancient Sundial with Trigonometry',
    'Kết hợp công thức góc nghiêng vĩ độ $\\tan \\theta = \\sin \\phi \\cdot \\tan H$ để thiết kế mô hình thực hành ngoài trời.',
    'Combining the latitude angle law $\\tan \\theta = \\sin \\phi \\cdot \\tan H$ to build a working outdoor sundial.',
    'Tại TP.HCM (vĩ độ $\\phi \\approx 10.8^\\circ$), học sinh dùng công thức $\\tan \\theta = \\sin \\phi \\cdot \\tan(15^\\circ \\cdot t)$ để vạch chia chính xác từng giờ trên mặt phẳng nằm ngang.',
    'At latitude $\\phi \\approx 10.8^\\circ$, students use $\\tan \\theta = \\sin \\phi \\cdot \\tan(15^\\circ \\cdot t)$ to mark hour lines accurately on a horizontal dial.',
    true,
    true,
    now() - interval '2 hours'
  ),
  (
    'nckh-psychometrics-pd-index',
    'NCKH',
    'Nghiên cứu khoa học: Chuẩn hóa ngân hàng câu hỏi bằng chỉ số p và d',
    'Research Note: Calibrating Math Item Banks via p and d Indices',
    'Phân tích dữ liệu khảo thí thực tế để loại bỏ phương án nhiễu yếu và giữ độ phân cách $d \\ge 0.30$.',
    'Using empirical item response metrics to prune weak distractors and maintain discrimination $d \\ge 0.30$.',
    'Một câu hỏi trắc nghiệm chuẩn hóa có độ khó lý tưởng $p \\in [0.35; 0.75]$ và độ phân cách $d = p_{\\text{top}} - p_{\\text{bottom}} \\ge 0.30$.',
    'A well-calibrated multiple-choice item exhibits difficulty $p \\in [0.35, 0.75]$ and discrimination $d = p_{\\text{top}} - p_{\\text{bottom}} \\ge 0.30$.',
    true,
    true,
    now() - interval '1 hour'
  ),
  (
    'dmst-digital-math-matrix',
    'Đổi mới sáng tạo',
    'Đổi mới sáng tạo: Chuyển đổi số Ma trận Đề thi hai chiều & Hình vẽ SVG',
    'Innovation: Digitizing Dual-Taxonomy Exam Matrices & Dark-Mode SVG',
    'Quy trình tự động hóa tách đề ex_test.sty, băm SHA-256 chống trùng và xuất đề không lệ thuộc công cụ trả phí.',
    'Automating ex_test.sty parsing, SHA-256 deduplication, and multi-code exam exports at near-zero cost.',
    'Việc kết hợp Cây Chương trình và Cây Chuyên đề giúp giáo viên hoán đổi câu tương đương chỉ trong $1$ chạm mà vẫn bảo toàn ma trận nhận thức.',
    'Pairing a Curriculum Tree with a Topic Tree lets teachers swap equivalent items in one click while preserving cognitive balance.',
    true,
    true,
    now()
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.journal_polls (post_id, question_vi, question_en, options, is_active)
SELECT
  jp.id,
  'Bạn muốn Nhật ký Tri thức ưu tiên chuyên đề nào trong số tới?',
  'Which topic should the next Knowledge Journal issue prioritize?',
  '["AI gợi mở Socratic trong Toán THPT", "Dự án STEM Hình học & Lượng giác", "NCKH Kiểm định chỉ số p-d", "Đổi mới sáng tạo kho đề LaTeX 0đ"]'::jsonb,
  true
FROM public.journal_posts jp
WHERE jp.slug = 'ai-socratic-math-pedagogy'
  AND NOT EXISTS (SELECT 1 FROM public.journal_polls p WHERE p.post_id = jp.id);
`
);

// ============================================================================
// 2. BO SUNG TU DIEN SONG NGU VN/EN CHO STEP 8 CHUAN
// ============================================================================
function mergeDictionary(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    for (const [k, v] of Object.entries(extra)) {
        current[k] = typeof v === 'object' && v !== null && !Array.isArray(v)
            ? { ...(current[k] ?? {}), ...v }
            : v;
    }
    fs.writeFileSync(abs, JSON.stringify(current, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDictionary('src/i18n/dictionaries/vi.json', {
    ui: {
        navBilling: 'Gói & Biên lai',
    },
    journal8: {
        pollTitle: 'Thăm dò dư luận trực tiếp',
        pollVoteBtn: 'Gửi bình chọn',
        pollVoted: 'Bạn đã bình chọn',
        pollTotalVotes: 'lượt bình chọn',
        pollLoginHint: 'Đăng nhập để tham gia bình chọn thăm dò dư luận.',
    },
    agora8: {
        tierNotice: 'Yêu cầu gói tối thiểu:',
        tierBlocked: 'Gói thành viên hiện tại chưa đủ cấp độ để đăng bài trong phòng này. Hãy nâng cấp tại trang Gói & Biên lai.',
        repliesTitle: 'Phản hồi thảo luận',
        replyPlaceholder: 'Viết phản hồi học thuật (hỗ trợ KaTeX)...',
        replyBtn: 'Gửi phản hồi',
        noReplies: 'Chưa có phản hồi nào.',
    },
    billing8: {
        title: 'Gói Dịch vụ, Credits & Lịch sử Biên lai',
        subtitle: 'Minh bạch 100% giá niêm yết, đối soát tự động qua Webhook, tách biệt hoàn toàn với biểu tượng Ly cà phê đá ủng hộ tinh thần.',
        creditsBalance: 'Số dư Credits (Sổ cái 1 chiều)',
        currentTier: 'Gói hiện tại',
        selectPlanBtn: 'Tạo đơn thanh toán VietQR',
        creatingOrder: 'Đang tạo đơn...',
        orderReadyTitle: 'Thông tin chuyển khoản đối soát tự động',
        orderCodeLabel: 'Mã đơn (bắt buộc đúng nội dung CK)',
        amountLabel: 'Số tiền thanh toán',
        demoConfirmBtn: 'Giả lập Webhook đối soát thành công (Admin Test)',
        receiptsTitle: 'Lịch sử Hóa đơn & Biên lai của bạn',
        ledgerTitle: 'Sổ cái Credits một chiều (Không thể sửa/xóa)',
        noReceipts: 'Chưa có giao dịch dịch vụ nào.',
        noLedger: 'Chưa có biến động Credits.',
        colReceipt: 'Số biên lai / Mã đơn',
        colPlan: 'Gói dịch vụ',
        colAmount: 'Số tiền',
        colTax: 'Thuế kê khai',
        colStatus: 'Trạng thái',
        colDate: 'Thời gian',
        separateCoffeeNote: 'Lưu ý pháp lý: Mọi giao dịch tại trang này là doanh thu dịch vụ chịu kê khai thuế đầy đủ theo pháp luật Việt Nam, tách biệt hoàn toàn với biểu tượng Ly cà phê đá ủng hộ tự nguyện.',
    },
    olympus8: {
        tabRevenueTax: 'Doanh thu & Kê khai Thuế',
        tabModLogs: 'Nhật ký Kiểm duyệt',
        exportCsvBtn: 'Xuất CSV Kê khai Thuế',
        grossRevenue: 'Tổng doanh thu đã đối soát (Paid)',
        totalTaxDeclared: 'Thuế dự kiến kê khai (VAT/TNCN)',
        netRevenue: 'Doanh thu thuần sau thuế',
        paidOrdersCount: 'Số đơn đã thanh toán',
        confirmPaidBtn: 'Xác nhận đối soát (Cộng Credits)',
        noTransactions: 'Chưa có giao dịch thanh toán nào.',
        noModLogs: 'Chưa có nhật ký kiểm duyệt nào.',
    },
});

mergeDictionary('src/i18n/dictionaries/en.json', {
    ui: {
        navBilling: 'Plans & Receipts',
    },
    journal8: {
        pollTitle: 'Live Reader Poll',
        pollVoteBtn: 'Cast Vote',
        pollVoted: 'Vote recorded',
        pollTotalVotes: 'votes',
        pollLoginHint: 'Sign in to participate in live polls.',
    },
    agora8: {
        tierNotice: 'Minimum tier required:',
        tierBlocked: 'Your current membership tier cannot post in this room. Upgrade in Plans & Receipts.',
        repliesTitle: 'Discussion Replies',
        replyPlaceholder: 'Write an academic reply (KaTeX supported)...',
        replyBtn: 'Post Reply',
        noReplies: 'No replies yet.',
    },
    billing8: {
        title: 'Service Plans, Credits & Receipts',
        subtitle: '100% transparent pricing with automated webhook reconciliation — strictly separated from the voluntary Iced Coffee support icon.',
        creditsBalance: 'Credits Balance (Append-Only Ledger)',
        currentTier: 'Current Tier',
        selectPlanBtn: 'Create VietQR Payment Order',
        creatingOrder: 'Creating order...',
        orderReadyTitle: 'Automated Reconciliation Transfer Details',
        orderCodeLabel: 'Order Code (exact transfer memo)',
        amountLabel: 'Amount Due',
        demoConfirmBtn: 'Simulate Webhook Confirmation (Admin Test)',
        receiptsTitle: 'Your Invoices & Payment Receipts',
        ledgerTitle: 'Append-Only Credits Ledger',
        noReceipts: 'No service transactions yet.',
        noLedger: 'No credit movements yet.',
        colReceipt: 'Receipt / Order',
        colPlan: 'Service Plan',
        colAmount: 'Amount',
        colTax: 'Declared Tax',
        colStatus: 'Status',
        colDate: 'Timestamp',
        separateCoffeeNote: 'Legal notice: All transactions here constitute taxable service revenue under Vietnamese tax law, strictly separated from voluntary Iced Coffee appreciation.',
    },
    olympus8: {
        tabRevenueTax: 'Revenue & Tax Ledger',
        tabModLogs: 'Moderation Logs',
        exportCsvBtn: 'Export Tax CSV',
        grossRevenue: 'Total Reconciled Revenue (Paid)',
        totalTaxDeclared: 'Declared Tax Provision (VAT/PIT)',
        netRevenue: 'Net Revenue After Tax',
        paidOrdersCount: 'Paid Orders Count',
        confirmPaidBtn: 'Reconcile & Grant Credits',
        noTransactions: 'No payment transactions yet.',
        noModLogs: 'No moderation logs yet.',
    },
});

// ============================================================================
// 3. MO-DUN THU PHI, SO CAI CREDITS 1 CHIEU, THUE & PHAN QUYEN GOI AGORA
// ============================================================================
writeUtf8(
    'src/modules/billing/types.ts',
    `export type MembershipTier = 'free' | 'plus' | 'pro';

export interface ServicePlanItem {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  description_vi: string;
  description_en: string;
  tier_granted: MembershipTier;
  credits_granted: number;
  price_vnd: number;
  billing_cycle: string;
}

export interface PaymentTransactionItem {
  id: string;
  user_id: string | null;
  plan_code: string;
  order_code: string | null;
  amount_vnd: number;
  vat_rate: number;
  tax_vnd: number;
  net_revenue_vnd: number;
  credits_granted: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  provider: string;
  provider_ref: string | null;
  receipt_no: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface CreditsLedgerEntry {
  id: string;
  user_id: string;
  delta: number;
  balance_after: number;
  reason: string;
  reference_tx_id: string | null;
  created_at: string;
}

export interface TaxSummaryReport {
  paidCount: number;
  pendingCount: number;
  grossPaidVnd: number;
  totalTaxVnd: number;
  netRevenueVnd: number;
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
  plus: 1,
  pro: 2,
};

/**
 * Kiem tra quyen dang bai Agora theo goi thanh vien (free / plus / pro)
 */
export function canTierPostInRoom(
  userTier: string | null | undefined,
  minTierRequired: string | null | undefined,
  role?: string | null
): boolean {
  if (role === 'admin' || role === 'teacher') return true;
  const u: MembershipTier =
    userTier === 'pro' || userTier === 'plus' ? userTier : 'free';
  const req: MembershipTier =
    minTierRequired === 'pro' || minTierRequired === 'plus'
      ? minTierRequired
      : 'free';
  return TIER_RANK[u] >= TIER_RANK[req];
}

/**
 * Tinh thue GTGT + TNCN khoan cho dich vu so (mac dinh 7% = 5% GTGT + 2% TNCN theo TT 40/2021/TT-BTC)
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
 * Tao ma don duy nhat cho noi dung chuyen khoan VietQR (tach biet hoan toan voi ca phe da)
 */
export function buildServiceOrderCode(planCode: string, seqSeed: string): string {
  const cleanPlan = planCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'PLAN';
  const cleanSeq = seqSeed.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-6) || '000001';
  return \`ALSVC\${cleanPlan}\${cleanSeq}\`;
}

/**
 * Tao so bien lai dien tu chuan hoa
 */
export function buildReceiptNumber(orderCode: string, isoDate: string): string {
  const ym = isoDate.slice(0, 7).replace('-', '');
  const tail = orderCode.slice(-6).toUpperCase();
  return \`AL-\${ym}-\${tail}\`;
}

/**
 * Tinh so du Credits tu so cai mot chieu (append-only ledger)
 */
export function computeAppendOnlyBalance(deltas: number[]): number {
  return deltas.reduce((acc, d) => acc + d, 0);
}

/**
 * Kiem tra dieu kien doi soat Webhook chong cong trung (idempotency)
 */
export function evaluateWebhookReconciliation(
  tx: Pick<PaymentTransactionItem, 'status' | 'amount_vnd' | 'order_code'>,
  incomingAmountVnd: number,
  incomingContent: string
): { shouldCredit: boolean; reason: string } {
  if (tx.status === 'paid') {
    return { shouldCredit: false, reason: 'already_paid_idempotent' };
  }
  if (!tx.order_code || !incomingContent.toUpperCase().includes(tx.order_code.toUpperCase())) {
    return { shouldCredit: false, reason: 'order_code_mismatch' };
  }
  if (incomingAmountVnd < tx.amount_vnd) {
    return { shouldCredit: false, reason: 'underpaid_amount' };
  }
  return { shouldCredit: true, reason: 'matched_ok' };
}

/**
 * Tong hop bao cao doanh thu & ke khai thue cho Olympus Admin
 */
export function summarizeTaxRevenue(transactions: PaymentTransactionItem[]): TaxSummaryReport {
  let paidCount = 0;
  let pendingCount = 0;
  let grossPaidVnd = 0;
  let totalTaxVnd = 0;
  let netRevenueVnd = 0;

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
    const taxVnd =
      tx.tax_vnd > 0
        ? tx.tax_vnd
        : calculateTaxBreakdown(tx.amount_vnd, tx.vat_rate || 7).taxVnd;
    const netVnd = tx.net_revenue_vnd > 0 ? tx.net_revenue_vnd : tx.amount_vnd - taxVnd;

    grossPaidVnd += tx.amount_vnd;
    totalTaxVnd += taxVnd;
    netRevenueVnd += netVnd;

    const monthKey = (tx.paid_at || tx.created_at || '2026-01').slice(0, 7);
    const cur = monthMap.get(monthKey) ?? {
      month: monthKey,
      orders: 0,
      grossVnd: 0,
      taxVnd: 0,
      netVnd: 0,
    };
    cur.orders += 1;
    cur.grossVnd += tx.amount_vnd;
    cur.taxVnd += taxVnd;
    cur.netVnd += netVnd;
    monthMap.set(monthKey, cur);
  }

  return {
    paidCount,
    pendingCount,
    grossPaidVnd,
    totalTaxVnd,
    netRevenueVnd,
    byMonth: Array.from(monthMap.values()).sort((a, b) => b.month.localeCompare(a.month)),
  };
}

/**
 * Xuat CSV sach phuc vu ke khai thue
 */
export function exportTaxCsv(transactions: PaymentTransactionItem[]): string {
  const header = [
    'receipt_no',
    'order_code',
    'plan_code',
    'status',
    'gross_vnd',
    'tax_rate_percent',
    'tax_vnd',
    'net_revenue_vnd',
    'paid_at',
  ].join(',');

  const rows = transactions
    .filter((tx) => tx.status === 'paid')
    .map((tx) => {
      const calc = calculateTaxBreakdown(tx.amount_vnd, tx.vat_rate || 7);
      const tax = tx.tax_vnd > 0 ? tx.tax_vnd : calc.taxVnd;
      const net = tx.net_revenue_vnd > 0 ? tx.net_revenue_vnd : tx.amount_vnd - tax;
      return [
        tx.receipt_no ?? '',
        tx.order_code ?? '',
        tx.plan_code,
        tx.status,
        String(tx.amount_vnd),
        String(tx.vat_rate || 7),
        String(tax),
        String(net),
        tx.paid_at ?? tx.created_at,
      ].join(',');
    });

  return [header, ...rows].join('\\n');
}
`
);

writeUtf8(
    'src/modules/billing/index.ts',
    `export * from './types';
export * from './billing-engine';
`
);

// ============================================================================
// 4. API ROUTES BO SUNG CHO BUOC 8 CHUAN
// ============================================================================

// 4.1 Bo phieu tham do du luan Journal (/api/journal/polls/vote)
writeUtf8(
    'src/app/api/journal/polls/vote/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const voteSchema = z.object({
  pollId: z.string().uuid(),
  optionIndex: z.number().int().min(0).max(10),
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
      option_index: parsed.data.optionIndex,
    },
    { onConflict: 'poll_id,user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, pollId: parsed.data.pollId, optionIndex: parsed.data.optionIndex });
}
`
);

// 4.2 Binh luan tra loi Agora (/api/agora/replies) + kiem tra goi & loc ND 147
writeUtf8(
    'src/app/api/agora/replies/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';

const replySchema = z.object({
  threadId: z.string().uuid(),
  body: z.string().min(5).max(3000),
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

  const check = moderateAgoraContent('Phan hoi thao luan Agora', parsed.data.body);
  if (check.status === 'rejected') {
    return NextResponse.json({ error: check.reasons.join(' ') }, { status: 422 });
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('forum_replies')
    .insert({
      thread_id: parsed.data.threadId,
      author_id: session.profile.id,
      author_label: authorLabel,
      body: check.sanitizedBody,
      moderation_status: check.piiDetected ? 'pending' : 'approved',
    })
    .select('id, thread_id, author_label, body, moderation_status, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reply: data });
}
`
);

// 4.3 Cap nhat /api/agora/threads de kiem tra phan quyen theo goi thanh vien (min_tier_to_post)
writeUtf8(
    'src/app/api/agora/threads/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';
import { canTierPostInRoom } from '@/modules/billing';

const createThreadSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  title: z.string().min(4).max(200),
  body: z.string().min(10).max(6000),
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
  if (parsed.data.categoryId) {
    const { data: cat } = await supabase
      .from('forum_categories')
      .select('min_tier_to_post')
      .eq('id', parsed.data.categoryId)
      .maybeSingle();

    if (
      cat &&
      !canTierPostInRoom(session.profile.membership_tier, cat.min_tier_to_post, session.role)
    ) {
      return NextResponse.json(
        {
          accepted: false,
          reasons: [\`Phòng này yêu cầu tối thiểu gói \${cat.min_tier_to_post.toUpperCase()}.\`,],
        },
        { status: 403 }
      );
    }
  }

  const decision = moderateAgoraContent(parsed.data.title, parsed.data.body);
  if (decision.status === 'rejected') {
    return NextResponse.json(
      { accepted: false, status: 'rejected', reasons: decision.reasons },
      { status: 422 }
    );
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  const { data, error } = await supabase
    .from('forum_threads')
    .insert({
      category_id: parsed.data.categoryId ?? null,
      author_id: session.profile.id,
      author_label: authorLabel,
      title: decision.sanitizedTitle,
      body: decision.sanitizedBody,
      moderation_status: 'pending',
      moderation_reason: decision.reasons.join(' ') || null,
      is_demo_public: false,
    })
    .select('id, category_id, author_label, title, body, moderation_status, moderation_reason, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    accepted: true,
    status: decision.status,
    reasons: decision.reasons,
    thread: data,
  });
}
`
);

// 4.4 Cap nhat /api/olympus/moderation ghi them moderation_logs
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
    .update({
      moderation_status: parsed.data.action,
      moderation_reason: parsed.data.reason ?? null,
      reviewed_by: session.profile.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.threadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('moderation_logs').insert({
    target_type: 'forum_thread',
    target_id: parsed.data.threadId,
    moderator_id: session.profile.id,
    action: parsed.data.action,
    reason: parsed.data.reason ?? 'Olympus ND147 review',
  });

  return NextResponse.json({ ok: true, threadId: parsed.data.threadId, status: parsed.data.action });
}
`
);

// 4.5 Tao don thanh toan dich vu (/api/payments/create)
writeUtf8(
    'src/app/api/payments/create/route.ts',
    `import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { buildServiceOrderCode, calculateTaxBreakdown } from '@/modules/billing';

const createOrderSchema = z.object({
  planCode: z.string().min(2).max(60),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid plan code.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: plan } = await supabase
    .from('service_plans')
    .select('code, name_vi, tier_granted, credits_granted, price_vnd')
    .eq('code', parsed.data.planCode)
    .eq('is_active', true)
    .maybeSingle();

  if (!plan) {
    return NextResponse.json({ error: 'Service plan not found.' }, { status: 404 });
  }

  const seq = crypto.randomBytes(3).toString('hex');
  const orderCode = buildServiceOrderCode(plan.code, seq);
  const tax = calculateTaxBreakdown(plan.price_vnd, 7);

  const { data: tx, error } = await supabase
    .from('payment_transactions')
    .insert({
      user_id: session.profile.id,
      plan_code: plan.code,
      order_code: orderCode,
      amount_vnd: tax.grossVnd,
      vat_rate: tax.taxRate,
      tax_vnd: tax.taxVnd,
      net_revenue_vnd: tax.netVnd,
      credits_granted: plan.credits_granted,
      status: 'pending',
      provider: 'vietqr_sepay',
    })
    .select(
      'id, user_id, plan_code, order_code, amount_vnd, vat_rate, tax_vnd, net_revenue_vnd, credits_granted, status, provider, provider_ref, receipt_no, paid_at, created_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ transaction: tx, plan });
}
`
);

// 4.6 Webhook doi soat tu dong chong cong trung + ghi so cai Credits 1 chieu (/api/payments/webhook)
writeUtf8(
    'src/app/api/payments/webhook/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  buildReceiptNumber,
  computeAppendOnlyBalance,
  evaluateWebhookReconciliation,
} from '@/modules/billing';

const webhookSchema = z.object({
  orderCode: z.string().min(4).max(64),
  transferAmount: z.number().int().positive(),
  content: z.string().min(4).max(500),
  providerRef: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const configuredSecret = process.env.SEPAY_WEBHOOK_SECRET || '';
  const authHeader = request.headers.get('authorization') || '';
  const secretMatched =
    Boolean(configuredSecret) &&
    (authHeader === \`Apikey \${configuredSecret}\` || authHeader === \`Bearer \${configuredSecret}\`);

  // Cho phep goi tu SePay Webhook (dung Secret) HOAC tu Admin Olympus doi soat thu cong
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
    .select('*')
    .eq('order_code', parsed.data.orderCode)
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  const decision = evaluateWebhookReconciliation(
    { status: tx.status, amount_vnd: tx.amount_vnd, order_code: tx.order_code },
    parsed.data.transferAmount,
    parsed.data.content
  );

  if (!decision.shouldCredit) {
    return NextResponse.json({
      reconciled: false,
      reason: decision.reason,
      orderCode: tx.order_code,
    });
  }

  const nowIso = new Date().toISOString();
  const receiptNo = buildReceiptNumber(tx.order_code, nowIso);

  const { error: updErr } = await supabase
    .from('payment_transactions')
    .update({
      status: 'paid',
      provider_ref: parsed.data.providerRef || \`WH-\${tx.order_code}\`,
      receipt_no: receiptNo,
      paid_at: nowIso,
    })
    .eq('id', tx.id)
    .eq('status', 'pending');

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  // Ghi so cai Credits mot chieu (append-only) va nang goi thanh vien
  if (tx.user_id && tx.credits_granted > 0) {
    const { data: existingLedger } = await supabase
      .from('user_credits_ledger')
      .select('delta')
      .eq('user_id', tx.user_id);

    const prevBalance = computeAppendOnlyBalance(
      (existingLedger ?? []).map((r) => Number(r.delta ?? 0))
    );
    const nextBalance = prevBalance + Number(tx.credits_granted);

    await supabase.from('user_credits_ledger').insert({
      user_id: tx.user_id,
      delta: Number(tx.credits_granted),
      balance_after: nextBalance,
      reason: \`purchase:\${tx.plan_code}:\${receiptNo}\`,
      reference_tx_id: tx.id,
    });

    const { data: plan } = await supabase
      .from('service_plans')
      .select('tier_granted')
      .eq('code', tx.plan_code)
      .maybeSingle();

    if (plan?.tier_granted && plan.tier_granted !== 'free') {
      await supabase
        .from('profiles')
        .update({ membership_tier: plan.tier_granted })
        .eq('id', tx.user_id);
    }
  }

  return NextResponse.json({
    reconciled: true,
    receiptNo,
    orderCode: tx.order_code,
    creditsGranted: tx.credits_granted,
  });
}
`
);

// ============================================================================
// 5. CAP NHAT JOURNAL (THAM DO DU LUAN TRUC TIEP + PHAN TRANG GIUA CUOI TRANG)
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
  content_vi?: string | null;
  content_en?: string | null;
  published_at?: string | null;
}

export interface JournalPollItem {
  id: string;
  post_id: string;
  question_vi: string;
  question_en: string;
  options: string[];
  voteCounts: number[];
  myVoteIndex: number | null;
}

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

  // Composer modal state
  const [composerOpen, setComposerOpen] = useState(false);
  const [titleVi, setTitleVi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState('AI');
  const [summaryVi, setSummaryVi] = useState('');
  const [contentVi, setContentVi] = useState('');
  const [isDemoPublic, setIsDemoPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const categories = useMemo(() => {
    const base = ['AI', 'STEM', 'NCKH', 'Đổi mới sáng tạo'];
    const set = new Set<string>(base);
    posts.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [posts]);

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

  const handleVotePoll = async (poll: JournalPollItem, optionIndex: number) => {
    if (isGuest) return;
    const res = await fetch('/api/journal/polls/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pollId: poll.id, optionIndex }),
    });
    if (!res.ok) return;

    setPolls((prev) =>
      prev.map((item) => {
        if (item.id !== poll.id) return item;
        const counts = [...item.voteCounts];
        if (item.myVoteIndex !== null && counts[item.myVoteIndex] > 0) {
          counts[item.myVoteIndex] -= 1;
        }
        counts[optionIndex] = (counts[optionIndex] ?? 0) + 1;
        return { ...item, voteCounts: counts, myVoteIndex: optionIndex };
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
          contentVi,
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
      setContentVi('');
      setComposerOpen(false);
      setNotice(t('journal8.publishedOk'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact single-row filter bar */}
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
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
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

      {/* Wide 2-column reading workspace */}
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
                      {post.category}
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
                  {activePost.category}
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
                      ? activePost.content_vi || activePost.summary_vi
                      : activePost.content_en || activePost.summary_en
                  }
                />
              </div>

              {/* LIVE POLL WIDGET (JOURNAL_POLLS) */}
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
                      {activePoll.voteCounts.reduce((a, b) => a + b, 0)}{' '}
                      {t('journal8.pollTotalVotes')}
                    </span>
                  </div>

                  <p className="al-body font-medium text-[#F1ECE1]">
                    {locale === 'vi' ? activePoll.question_vi : activePoll.question_en}
                  </p>

                  <div className="space-y-2">
                    {activePoll.options.map((opt, idx) => {
                      const total = activePoll.voteCounts.reduce((a, b) => a + b, 0);
                      const count = activePoll.voteCounts[idx] ?? 0;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      const picked = activePoll.myVoteIndex === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isGuest}
                          onClick={() => handleVotePoll(activePoll, idx)}
                          className={
                            picked
                              ? 'w-full rounded-lg border border-[#E6C24A] bg-[#E6C24A]/15 p-2.5 text-left transition'
                              : 'w-full rounded-lg border border-[#24324A] bg-[#131D2E] p-2.5 text-left transition hover:border-[#E6C24A]/70 disabled:cursor-not-allowed'
                          }
                        >
                          <div className="flex items-center justify-between gap-2 al-label text-[#F1ECE1]">
                            <span>{opt}</span>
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

      {/* Article Composer Modal */}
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
                onChange={(e) => setCategory(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              >
                <option value="AI">AI</option>
                <option value="STEM">STEM</option>
                <option value="NCKH">NCKH</option>
                <option value="Đổi mới sáng tạo">Đổi mới sáng tạo</option>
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
                value={contentVi}
                onChange={(e) => setContentVi(e.target.value)}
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
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        'import {',
        '  JournalShellClient,',
        '  type JournalPollItem,',
        '  type JournalPostItem,',
        "} from '@/components/zones/JournalShellClient';",
        '',
        'async function JournalContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  let postQuery = supabase',
        "    .from('journal_posts')",
        "    .select('id, slug, category, title_vi, title_en, summary_vi, summary_en, content_vi, content_en, published_at')",
        "    .eq('is_published', true)",
        "    .order('published_at', { ascending: false });",
        '',
        '  if (session.isGuest) {',
        "    postQuery = postQuery.eq('is_demo_public', true);",
        '  }',
        '',
        '  const [postRes, pollRes, voteRes] = await Promise.all([',
        '    postQuery,',
        '    supabase',
        "      .from('journal_polls')",
        "      .select('id, post_id, question_vi, question_en, options')",
        "      .eq('is_active', true),",
        "    supabase.from('journal_poll_votes').select('poll_id, user_id, option_index'),",
        '  ]);',
        '',
        '  const votes = voteRes.data ?? [];',
        '  const polls: JournalPollItem[] = (pollRes.data ?? []).map((p) => {',
        '    const opts = Array.isArray(p.options) ? (p.options as string[]) : [];',
        '    const counts = opts.map(() => 0);',
        '    let myVoteIndex: number | null = null;',
        '    for (const v of votes) {',
        '      if (v.poll_id !== p.id) continue;',
        '      const idx = Number(v.option_index);',
        '      if (idx >= 0 && idx < counts.length) counts[idx] += 1;',
        '      if (session.profile && v.user_id === session.profile.id) {',
        '        myVoteIndex = idx;',
        '      }',
        '    }',
        '    return {',
        '      id: p.id,',
        '      post_id: p.post_id,',
        '      question_vi: p.question_vi,',
        '      question_en: p.question_en,',
        '      options: opts,',
        '      voteCounts: counts,',
        '      myVoteIndex,',
        '    };',
        '  });',
        '',
        "  const canPublish = session.role === 'teacher' || session.role === 'admin';",
        '',
        '  return (',
        '    <JournalShellClient',
        '      posts={(postRes.data ?? []) as JournalPostItem[]}',
        '      polls={polls}',
        '      isGuest={session.isGuest}',
        '      canPublish={canPublish}',
        '    />',
        '  );',
        '}',
        '',
        'export default function JournalPage() {',
        '  return (',
        '    <Suspense fallback={<JournalShellClient posts={[]} polls={[]} isGuest={true} />}>',
        '      <JournalContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 6. CAP NHAT AGORA (BINH LUAN FORUM_REPLIES + PHAN QUYEN GOI THANH VIEN)
// ============================================================================
writeUtf8(
    'src/components/zones/AgoraShellClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageSquare, MessageSquarePlus, Send, ShieldAlert, ShieldCheck, X } from 'lucide-react';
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
  body: string;
  moderation_status: string;
  created_at?: string | null;
}

export interface ForumThreadItem {
  id: string;
  category_id: string | null;
  author_label: string;
  title: string;
  body: string;
  moderation_status: string;
  moderation_reason?: string | null;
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
  const [body, setBody] = useState('');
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
    if (!canPostInSelected) {
      setFeedback({ ok: false, msg: t('agora8.tierBlocked') });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/agora/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId: categoryId || null, title, body }),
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
      setBody('');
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
        body: JSON.stringify({ threadId, body: draft }),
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
      {/* Compact top control strip */}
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

      {/* Category pills with min_tier badge */}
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

      {/* Thread grid with replies */}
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
                    <MathLatexView content={th.body} compact />
                  </div>

                  {th.moderation_reason && (
                    <div className="al-label flex items-center gap-1.5 text-amber-300">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>{th.moderation_reason}</span>
                    </div>
                  )}
                </div>

                {/* Replies section */}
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
                          <MathLatexView content={r.body} compact />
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

      {/* New Thread Composer Modal */}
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
              value={body}
              onChange={(e) => setBody(e.target.value)}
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
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        'import {',
        '  AgoraShellClient,',
        '  type ForumCategoryItem,',
        '  type ForumReplyItem,',
        '  type ForumThreadItem,',
        "} from '@/components/zones/AgoraShellClient';",
        '',
        'async function AgoraContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  let catQuery = supabase',
        "    .from('forum_categories')",
        "    .select('id, slug, title_vi, title_en, min_tier_to_post')",
        "    .order('sort_order', { ascending: true });",
        '',
        '  let threadQuery = supabase',
        "    .from('forum_threads')",
        "    .select('id, category_id, author_label, title, body, moderation_status, moderation_reason, created_at')",
        "    .order('created_at', { ascending: false })",
        '    .limit(40);',
        '',
        '  if (session.isGuest) {',
        "    catQuery = catQuery.eq('is_demo_public', true);",
        "    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);",
        '  }',
        '',
        '  const [catRes, threadRes, replyRes] = await Promise.all([',
        '    catQuery,',
        '    threadQuery,',
        '    supabase',
        "      .from('forum_replies')",
        "      .select('id, thread_id, author_label, body, moderation_status, created_at')",
        "      .eq('moderation_status', 'approved')",
        "      .order('created_at', { ascending: true })",
        '      .limit(100),',
        '  ]);',
        '',
        '  return (',
        '    <AgoraShellClient',
        '      categories={(catRes.data ?? []) as ForumCategoryItem[]}',
        '      threads={(threadRes.data ?? []) as ForumThreadItem[]}',
        '      replies={(replyRes.data ?? []) as ForumReplyItem[]}',
        '      isGuest={session.isGuest}',
        "      userTier={session.profile?.membership_tier ?? 'free'}",
        '      userRole={session.role}',
        '    />',
        '  );',
        '}',
        '',
        'export default function AgoraPage() {',
        '  return (',
        '    <Suspense fallback={<AgoraShellClient categories={[]} threads={[]} replies={[]} isGuest={true} />}>',
        '      <AgoraContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 7. TRANG GOI DICH VU, SO CAI CREDITS & LICH SU HOA DON (/BILLING)
// ============================================================================
writeUtf8(
    'src/components/billing/BillingPortalClient.tsx',
    `'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Coins, CreditCard, Receipt, ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type {
  CreditsLedgerEntry,
  PaymentTransactionItem,
  ServicePlanItem,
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
        body: JSON.stringify({ planCode }),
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
    if (!tx.order_code) return;
    setConfirmBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/payments/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: tx.order_code,
          transferAmount: tx.amount_vnd,
          content: \`TT DICH VU \${tx.order_code}\`,
          providerRef: \`ADMIN-TEST-\${tx.order_code}\`,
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
          item.id === tx.id
            ? { ...item, status: 'paid', receipt_no: json.receiptNo ?? item.receipt_no }
            : item
        )
      );
      const granted = Number(json.creditsGranted ?? tx.credits_granted);
      const nextBal = balance + granted;
      setBalance(nextBal);
      setLedger((prev) => [
        {
          id: \`live-\${prev.length + 1}\`,
          user_id: tx.user_id ?? '',
          delta: granted,
          balance_after: nextBal,
          reason: \`purchase:\${tx.plan_code}:\${json.receiptNo ?? ''}\`,
          reference_tx_id: tx.id,
          created_at: 'just now',
        },
        ...prev,
      ]);
      setActiveOrder(null);
      setNotice(\`Đã đối soát tự động biên lai \${json.receiptNo} (+ \${granted} Credits).\`);
    } finally {
      setConfirmBusy(false);
    }
  };

  const orderQrUrl =
    activeOrder && accountNo && activeOrder.order_code
      ? \`https://img.vietqr.io/image/\${encodeURIComponent(bankId)}-\${encodeURIComponent(accountNo)}-compact2.png?amount=\${activeOrder.amount_vnd}&addInfo=\${encodeURIComponent(activeOrder.order_code)}&accountName=\${encodeURIComponent(accountName)}\`
      : '';

  return (
    <div className="space-y-4">
      {/* Header strip */}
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

      {/* 3 Transparent Service Plans */}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.code}
            className="flex flex-col justify-between rounded-xl border border-[#2E4161] bg-[#131D2E] p-5 space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="al-label uppercase tracking-wider text-[#38A3C7]">
                  {plan.tier_granted} · +{plan.credits_granted} Credits
                </span>
                <CreditCard className="h-4 w-4 text-[#E6C24A]" />
              </div>
              <h2 className="al-body font-bold text-[#F1ECE1]">
                {locale === 'vi' ? plan.name_vi : plan.name_en}
              </h2>
              <p className="al-label text-[#C7D4E6]">
                {locale === 'vi' ? plan.description_vi : plan.description_en}
              </p>
              <div className="pt-2 text-2xl font-bold text-[#E6C24A]">
                {plan.price_vnd.toLocaleString('vi-VN')}đ
              </div>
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
        ))}
      </div>

      {/* Active VietQR Service Order Box */}
      {activeOrder && (
        <section className="grid items-center gap-5 rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] p-5 md:grid-cols-[200px_1fr]">
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-center">
            {orderQrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={orderQrUrl}
                alt={activeOrder.order_code ?? 'VietQR'}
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
              <span className="font-mono font-bold text-[#F1ECE1]">{activeOrder.order_code}</span>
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

      {/* Legal separation notice */}
      <div className="al-label flex items-center gap-2 rounded-lg border border-[#2E4161] bg-[#0B1320] px-4 py-2.5 text-[#C7D4E6]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#E6C24A]" />
        <span>{t('billing8.separateCoffeeNote')}</span>
      </div>

      {/* Receipts & Append-only Credits Ledger */}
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
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="al-label text-[#F1ECE1]">
                      <td className="py-2 pr-3 font-mono">{tx.receipt_no || tx.order_code}</td>
                      <td className="py-2 pr-3">{tx.plan_code}</td>
                      <td className="py-2 pr-3 font-semibold text-[#E6C24A]">
                        {tx.amount_vnd.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-2 pr-3">{tx.tax_vnd.toLocaleString('vi-VN')}đ</td>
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
                  ))}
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
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        "import { BillingPortalClient } from '@/components/billing/BillingPortalClient';",
        'import {',
        '  computeAppendOnlyBalance,',
        '  type CreditsLedgerEntry,',
        '  type PaymentTransactionItem,',
        '  type ServicePlanItem,',
        "} from '@/modules/billing';",
        '',
        'async function BillingContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  const { data: planRows } = await supabase',
        "    .from('service_plans')",
        "    .select('id, code, name_vi, name_en, description_vi, description_en, tier_granted, credits_granted, price_vnd, billing_cycle')",
        "    .eq('is_active', true)",
        "    .order('sort_order', { ascending: true });",
        '',
        '  let transactions: PaymentTransactionItem[] = [];',
        '  let ledger: CreditsLedgerEntry[] = [];',
        '',
        '  if (!session.isGuest && session.profile) {',
        '    const [txRes, ledRes] = await Promise.all([',
        '      supabase',
        "        .from('payment_transactions')",
        "        .select('id, user_id, plan_code, order_code, amount_vnd, vat_rate, tax_vnd, net_revenue_vnd, credits_granted, status, provider, provider_ref, receipt_no, paid_at, created_at')",
        "        .eq('user_id', session.profile.id)",
        "        .order('created_at', { ascending: false })",
        '        .limit(30),',
        '      supabase',
        "        .from('user_credits_ledger')",
        "        .select('id, user_id, delta, balance_after, reason, reference_tx_id, created_at')",
        "        .eq('user_id', session.profile.id)",
        "        .order('created_at', { ascending: false })",
        '        .limit(30),',
        '    ]);',
        '    transactions = (txRes.data ?? []) as PaymentTransactionItem[];',
        '    ledger = (ledRes.data ?? []) as CreditsLedgerEntry[];',
        '  }',
        '',
        '  const balance = computeAppendOnlyBalance(ledger.map((r) => Number(r.delta ?? 0)));',
        '',
        '  return (',
        '    <BillingPortalClient',
        '      isGuest={session.isGuest}',
        "      isAdmin={session.role === 'admin'}",
        "      currentTier={session.profile?.membership_tier ?? 'free'}",
        '      creditsBalance={balance}',
        '      plans={(planRows ?? []) as ServicePlanItem[]}',
        '      transactions={transactions}',
        '      ledger={ledger}',
        '    />',
        '  );',
        '}',
        '',
        'export default function BillingPage() {',
        '  return (',
        '    <Suspense fallback={<div className="py-6" />}>',
        '      <BillingContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 8. THEM LIEN KET /BILLING VAO MYTHOSTOPBAR
// ============================================================================
const topBarPath = path.resolve('src/components/ui/MythosTopBar.tsx');
if (fs.existsSync(topBarPath)) {
    let tbSrc = fs.readFileSync(topBarPath, 'utf8');
    if (!tbSrc.includes('href="/billing"')) {
        tbSrc = tbSrc.replace(
            `<Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">\n            {t('ui.navAgora')}\n          </Link>`,
            `<Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">\n            {t('ui.navAgora')}\n          </Link>\n          <Link href="/billing" className="al-label text-[#F1ECE1] hover:text-[#F3D35E]">\n            {t('ui.navBilling')}\n          </Link>`
        );
        fs.writeFileSync(topBarPath, tbSrc, 'utf8');
        console.log('[UPDATE] src/components/ui/MythosTopBar.tsx (+ /billing)');
    }
}

// ============================================================================
// 9. CAP NHAT OLYMPUS THEM TAB DOANH THU KE KHAI THUE + XUAT CSV + MOD LOGS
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
  exportTaxCsv,
  summarizeTaxRevenue,
  type PaymentTransactionItem,
} from '@/modules/billing';

export interface OlympusPendingThread {
  id: string;
  author_label: string;
  title: string;
  body: string;
  moderation_status: string;
  moderation_reason: string | null;
}

export interface OlympusModLogRow {
  id: string;
  target_type: string;
  action: string;
  reason: string | null;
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
    if (!tx.order_code) return;
    setNotice(null);
    const res = await fetch('/api/payments/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderCode: tx.order_code,
        transferAmount: tx.amount_vnd,
        content: tx.order_code,
        providerRef: \`OLYMPUS-\${tx.order_code}\`,
      }),
    });
    const json = (await res.json()) as { reconciled?: boolean; receiptNo?: string };
    if (res.ok && json.reconciled) {
      setTransactions((prev) =>
        prev.map((row) =>
          row.id === tx.id
            ? { ...row, status: 'paid', receipt_no: json.receiptNo ?? row.receipt_no }
            : row
        )
      );
      setNotice(\`Đã đối soát \${tx.order_code} → Biên lai \${json.receiptNo}.\`);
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
      {/* Compact KPI Header Strip */}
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

      {/* 4 Tabs */}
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

      {/* TAB 1: AGORA MODERATION */}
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
                <MathLatexView content={th.body} compact />
                {th.moderation_reason && (
                  <p className="al-label text-amber-300">{th.moderation_reason}</p>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 2: REVENUE & TAX DECLARATION */}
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
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                    <th className="py-2 pr-3">{t('billing8.colReceipt')}</th>
                    <th className="py-2 pr-3">{t('billing8.colPlan')}</th>
                    <th className="py-2 pr-3">{t('billing8.colAmount')}</th>
                    <th className="py-2 pr-3">{t('billing8.colTax')}</th>
                    <th className="py-2 pr-3">{t('billing8.colStatus')}</th>
                    <th className="py-2">{t('olympus8.colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="al-label text-[#F1ECE1]">
                      <td className="py-2 pr-3 font-mono">{tx.receipt_no || tx.order_code}</td>
                      <td className="py-2 pr-3">{tx.plan_code}</td>
                      <td className="py-2 pr-3 font-semibold text-[#E6C24A]">
                        {tx.amount_vnd.toLocaleString('vi-VN')}đ
                      </td>
                      <td className="py-2 pr-3">{tx.tax_vnd.toLocaleString('vi-VN')}đ</td>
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
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: MEMBERS & RBAC */}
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
                        handleRoleChange(
                          p.id,
                          e.target.value as 'student' | 'teacher' | 'admin'
                        )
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

      {/* TAB 4: MODERATION LOGS */}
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
                <span className="text-[#C7D4E6]">{log.reason ?? '-'}</span>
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
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        "import { canAccessZone } from '@/lib/auth/rbac';",
        "import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';",
        'import {',
        '  OlympusDashboardClient,',
        '  type OlympusModLogRow,',
        '  type OlympusPendingThread,',
        '  type OlympusProfileRow,',
        "} from '@/components/olympus/OlympusDashboardClient';",
        "import type { PaymentTransactionItem } from '@/modules/billing';",
        '',
        'async function OlympusContent() {',
        '  const session = await getServerSession();',
        "  if (!canAccessZone(session.role, 'olympus')) {",
        '    return <AccessDeniedCard />;',
        '  }',
        '',
        '  const supabase = await createClient();',
        '  const [uRes, fRes, cRes, profList, txList, modLogList] = await Promise.all([',
        "    supabase.from('profiles').select('id', { count: 'exact', head: true }),",
        '    supabase',
        "      .from('forum_threads')",
        "      .select('id, author_label, title, body, moderation_status, moderation_reason')",
        "      .eq('moderation_status', 'pending')",
        "      .order('created_at', { ascending: false })",
        '      .limit(30),',
        "    supabase.from('user_consents').select('id', { count: 'exact', head: true }),",
        '    supabase',
        "      .from('profiles')",
        "      .select('id, display_name, role, membership_tier, is_under_16')",
        '      .limit(50),',
        '    supabase',
        "      .from('payment_transactions')",
        "      .select('id, user_id, plan_code, order_code, amount_vnd, vat_rate, tax_vnd, net_revenue_vnd, credits_granted, status, provider, provider_ref, receipt_no, paid_at, created_at')",
        "      .order('created_at', { ascending: false })",
        '      .limit(50),',
        '    supabase',
        "      .from('moderation_logs')",
        "      .select('id, target_type, action, reason, created_at')",
        "      .order('created_at', { ascending: false })",
        '      .limit(40),',
        '  ]);',
        '',
        '  return (',
        '    <OlympusDashboardClient',
        '      counts={{',
        '        users: uRes.count ?? 0,',
        '        pendingThreads: (fRes.data ?? []).length,',
        '        payments: (txList.data ?? []).length,',
        '        consents: cRes.count ?? 0,',
        '      }}',
        '      pendingThreads={(fRes.data ?? []) as OlympusPendingThread[]}',
        '      modLogs={(modLogList.data ?? []) as OlympusModLogRow[]}',
        '      profiles={(profList.data ?? []) as OlympusProfileRow[]}',
        '      transactions={(txList.data ?? []) as PaymentTransactionItem[]}',
        '    />',
        '  );',
        '}',
        '',
        'export default function OlympusPage() {',
        '  return (',
        '    <Suspense fallback={<div className="py-6" />}>',
        '      <OlympusContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 10. BO KIEM THU VITEST CHO BUOC 8 CHUAN (8 CA: BILLING, TAX, WEBHOOK, TIER)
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
  summarizeTaxRevenue,
  type PaymentTransactionItem,
} from '@/modules/billing';

describe('Aurelia Lyceum — Step 8 (Chuẩn): Billing, Tax Ledger, Webhook & Agora Tier RBAC', () => {
  it('enforces Agora room minimum tier for students while allowing teachers/admins', () => {
    expect(canTierPostInRoom('free', 'free', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'plus', 'student')).toBe(false);
    expect(canTierPostInRoom('plus', 'plus', 'student')).toBe(true);
    expect(canTierPostInRoom('pro', 'plus', 'student')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'teacher')).toBe(true);
    expect(canTierPostInRoom('free', 'pro', 'admin')).toBe(true);
  });

  it('calculates 7% digital service tax breakdown accurately', () => {
    const res = calculateTaxBreakdown(100000, 7);
    expect(res.grossVnd).toBe(100000);
    expect(res.taxVnd).toBe(7000);
    expect(res.netVnd).toBe(93000);
  });

  it('builds deterministic service order codes distinct from voluntary coffee memo', () => {
    const code = buildServiceOrderCode('educator_pro', 'a1b2c3');
    expect(code.startsWith('ALSVC')).toBe(true);
    expect(code).not.toContain('Ung ho');
    expect(buildReceiptNumber(code, '2026-12-13T00:00:00Z')).toMatch(/^AL-202612-/);
  });

  it('prevents double-crediting on duplicate webhooks (idempotency)', () => {
    const paidTx = { status: 'paid' as const, amount_vnd: 129000, order_code: 'ALSVCPLUS123456' };
    const dup = evaluateWebhookReconciliation(paidTx, 129000, 'ALSVCPLUS123456');
    expect(dup.shouldCredit).toBe(false);
    expect(dup.reason).toBe('already_paid_idempotent');
  });

  it('rejects underpaid or mismatched webhook transfers', () => {
    const pendingTx = { status: 'pending' as const, amount_vnd: 129000, order_code: 'ALSVCPLUS123456' };
    expect(evaluateWebhookReconciliation(pendingTx, 100000, 'ALSVCPLUS123456').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'WRONG_MEMO').shouldCredit).toBe(false);
    expect(evaluateWebhookReconciliation(pendingTx, 129000, 'CK ALSVCPLUS123456').shouldCredit).toBe(true);
  });

  it('computes append-only credits ledger balance accurately', () => {
    expect(computeAppendOnlyBalance([100, 300, -50, -25])).toBe(325);
  });

  it('summarizes paid revenue, tax provision, and monthly buckets excluding pending rows', () => {
    const txs: PaymentTransactionItem[] = [
      {
        id: '1',
        user_id: 'u1',
        plan_code: 'scholar_plus',
        order_code: 'ALSVC1',
        amount_vnd: 100000,
        vat_rate: 7,
        tax_vnd: 7000,
        net_revenue_vnd: 93000,
        credits_granted: 300,
        status: 'paid',
        provider: 'vietqr_sepay',
        provider_ref: 'REF1',
        receipt_no: 'AL-202612-000001',
        paid_at: '2026-12-13T01:00:00Z',
        created_at: '2026-12-13T00:00:00Z',
      },
      {
        id: '2',
        user_id: 'u2',
        plan_code: 'credits_100',
        order_code: 'ALSVC2',
        amount_vnd: 49000,
        vat_rate: 7,
        tax_vnd: 3430,
        net_revenue_vnd: 45570,
        credits_granted: 100,
        status: 'pending',
        provider: 'vietqr_sepay',
        provider_ref: null,
        receipt_no: null,
        paid_at: null,
        created_at: '2026-12-13T00:10:00Z',
      },
    ];
    const summary = summarizeTaxRevenue(txs);
    expect(summary.paidCount).toBe(1);
    expect(summary.pendingCount).toBe(1);
    expect(summary.grossPaidVnd).toBe(100000);
    expect(summary.totalTaxVnd).toBe(7000);
    expect(summary.netRevenueVnd).toBe(93000);
    expect(summary.byMonth).toHaveLength(1);
    expect(summary.byMonth[0].month).toBe('2026-12');
  });

  it('exports valid CSV rows for paid transactions only', () => {
    const csv = exportTaxCsv([
      {
        id: '1',
        user_id: 'u1',
        plan_code: 'educator_pro',
        order_code: 'ALSVCPRO99',
        amount_vnd: 299000,
        vat_rate: 7,
        tax_vnd: 20930,
        net_revenue_vnd: 278070,
        credits_granted: 1000,
        status: 'paid',
        provider: 'vietqr_sepay',
        provider_ref: 'REF99',
        receipt_no: 'AL-202612-PRO99',
        paid_at: '2026-12-13T02:00:00Z',
        created_at: '2026-12-13T01:55:00Z',
      },
    ]);
    const lines = csv.split('\\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('receipt_no');
    expect(lines[1]).toContain('AL-202612-PRO99');
  });
});
`
);

console.log('\n=== HOAN TAT BUOC 8 CHUAN (POLLS + REPLIES + BILLING/CREDITS/WEBHOOK + TAX CSV) ===');