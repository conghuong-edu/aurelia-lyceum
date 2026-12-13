-- ============================================================================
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

ALTER TABLE public.journal_posts DROP CONSTRAINT IF EXISTS journal_posts_category_check;
ALTER TABLE public.journal_posts
  ADD CONSTRAINT journal_posts_category_check CHECK (char_length(btrim(category)) >= 2);

INSERT INTO public.journal_posts (slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, is_published, is_demo_public, published_at)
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
    'Kết hợp công thức góc nghiêng vĩ độ $\tan \theta = \sin \phi \cdot \tan H$ để thiết kế mô hình thực hành ngoài trời.',
    'Combining the latitude angle law $\tan \theta = \sin \phi \cdot \tan H$ to build a working outdoor sundial.',
    'Tại TP.HCM (vĩ độ $\phi \approx 10.8^\circ$), học sinh dùng công thức $\tan \theta = \sin \phi \cdot \tan(15^\circ \cdot t)$ để vạch chia chính xác từng giờ trên mặt phẳng nằm ngang.',
    'At latitude $\phi \approx 10.8^\circ$, students use $\tan \theta = \sin \phi \cdot \tan(15^\circ \cdot t)$ to mark hour lines accurately on a horizontal dial.',
    true,
    true,
    now() - interval '2 hours'
  ),
  (
    'nckh-psychometrics-pd-index',
    'NCKH',
    'Nghiên cứu khoa học: Chuẩn hóa ngân hàng câu hỏi bằng chỉ số p và d',
    'Research Note: Calibrating Math Item Banks via p and d Indices',
    'Phân tích dữ liệu khảo thí thực tế để loại bỏ phương án nhiễu yếu và giữ độ phân cách $d \ge 0.30$.',
    'Using empirical item response metrics to prune weak distractors and maintain discrimination $d \ge 0.30$.',
    'Một câu hỏi trắc nghiệm chuẩn hóa có độ khó lý tưởng $p \in [0.35; 0.75]$ và độ phân cách $d = p_{\text{top}} - p_{\text{bottom}} \ge 0.30$.',
    'A well-calibrated multiple-choice item exhibits difficulty $p \in [0.35, 0.75]$ and discrimination $d = p_{\text{top}} - p_{\text{bottom}} \ge 0.30$.',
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
