-- ============================================================================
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
    'Vận dụng công thức góc nghiêng vĩ độ $\tan \theta = \sin \phi \cdot \tan H$ để thiết kế mô hình thực hành ngoài trời.',
    'Applying the latitude angle law $\tan \theta = \sin \phi \cdot \tan H$ to build an outdoor sundial.',
    'Tại TP.HCM (vĩ độ $\phi \approx 10.8^\circ$), học sinh dùng công thức $\tan \theta = \sin \phi \cdot \tan(15^\circ \cdot t)$ để vạch chia chính xác từng giờ trên mặt phẳng nằm ngang.',
    'At latitude $\phi \approx 10.8^\circ$, students use $\tan \theta = \sin \phi \cdot \tan(15^\circ \cdot t)$ to mark hour lines accurately on a horizontal dial.',
    true,
    true,
    now() - interval '3 hours'
  ),
  (
    'nckh-psychometrics-pd-index',
    'research',
    'NCKH: Chuẩn hóa ngân hàng câu hỏi Toán bằng chỉ số p và d',
    'Research Note: Calibrating Math Item Banks via p and d Indices',
    'Phân tích dữ liệu khảo thí thực tế để loại bỏ phương án nhiễu yếu và giữ độ phân cách $d \ge 0.30$.',
    'Using empirical item response metrics to prune weak distractors and maintain discrimination $d \ge 0.30$.',
    'Một câu hỏi trắc nghiệm chuẩn hóa có độ khó lý tưởng $p \in [0.35; 0.75]$ và độ phân cách $d = p_{\text{top}} - p_{\text{bottom}} \ge 0.30$.',
    'A well-calibrated multiple-choice item exhibits difficulty $p \in [0.35, 0.75]$ and discrimination $d = p_{\text{top}} - p_{\text{bottom}} \ge 0.30$.',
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
  'Khi giảng bài Tích phân $\int_a^b f(x)\,dx$, mình thường kể câu chuyện Archimedes tính diện tích parabol bằng chuỗi hình học tỷ số $\dfrac{1}{4}$. Học sinh dễ hình dung giới hạn hơn hẳn!',
  'approved',
  true,
  true
FROM public.forum_categories fc
WHERE NOT EXISTS (
  SELECT 1 FROM public.forum_threads ft WHERE ft.title LIKE 'So sánh phương pháp vét cạn%'
)
ORDER BY fc.sort_order ASC
LIMIT 1;
