-- ============================================================================
-- AURELIA LYCEUM — STEP 8: JOURNAL, AGORA (ND 147), OLYMPUS & AI 8-LAYER LOGS
-- ============================================================================

-- 1. JOURNAL POSTS
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS content_md_vi text NOT NULL DEFAULT '';
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS content_md_en text NOT NULL DEFAULT '';
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS author_name text NOT NULL DEFAULT 'Aurelia Scholars';

ALTER TABLE public.journal_posts DROP CONSTRAINT IF EXISTS journal_posts_category_check;
ALTER TABLE public.journal_posts
  ADD CONSTRAINT journal_posts_category_check CHECK (char_length(btrim(category)) >= 2);

ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;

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

-- 2. FORUM THREADS (AGORA — NGHI DINH 147/2024/ND-CP)
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.forum_categories(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS author_label text NOT NULL DEFAULT 'Scholar';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS moderation_reason text;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS is_demo_public boolean NOT NULL DEFAULT false;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.forum_threads ALTER COLUMN author_id DROP NOT NULL;

ALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;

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

-- 3. AI USAGE LOGS (HE THONG AI 8 TANG)
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS intent text NOT NULL DEFAULT 'general';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'zero-cost-l3';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS layer_trace jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS estimated_cost_vnd numeric(10,2) NOT NULL DEFAULT 0;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ok';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_logs_read_own_or_admin" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_read_own_or_admin" ON public.ai_usage_logs
  FOR SELECT USING (
    user_id = auth.uid() OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "ai_logs_insert_auth" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_insert_auth" ON public.ai_usage_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. ADMIN ROLE MANAGEMENT POLICY ON PROFILES
DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 5. SEED DU LIEU MAU CHO JOURNAL & AGORA (TRI THUC TRUOC CONG NGUYEN)
UPDATE public.journal_posts
SET
  content_md_vi = COALESCE(NULLIF(content_md_vi, ''), 'Hành trình tri thức cổ đại bắt đầu từ câu hỏi về tỷ lệ, giới hạn và hình học không gian. Từ công thức $a^2 + b^2 = c^2$ của trường phái Pythagoras đến phương pháp vét cạn của Archimedes để xấp xỉ $\pi$, mỗi định lý đều là một cột mốc mở khóa tư duy Giải tích hiện đại.'),
  content_md_en = COALESCE(NULLIF(content_md_en, ''), 'Ancient scientific inquiry began with proportion, limits, and spatial geometry. From the Pythagorean relation $a^2 + b^2 = c^2$ to Archimedes'' method of exhaustion estimating $\pi$, each theorem laid the foundation for modern Calculus.')
WHERE content_md_vi = '' OR content_md_en = '';

INSERT INTO public.journal_posts (slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, is_published, is_demo_public, published_at)
VALUES
  (
    'archimedes-exhaustion-pre-bce',
    'history_of_math',
    'Archimedes & Phương pháp vét cạn (Thế kỷ III TCN)',
    'Archimedes & The Method of Exhaustion (3rd Century BCE)',
    'Cách nhà bác học xứ Syracuse dùng đa giác 96 cạnh kẹp giá trị số Pi trước khi giải tích ra đời 19 thế kỷ.',
    'How the sage of Syracuse bounded Pi using 96-sided polygons nineteen centuries before calculus.',
    'Vào khoảng năm 250 TCN, Archimedes tại Syracuse đã dùng đa giác đều nội tiếp và ngoại tiếp 96 cạnh để chứng minh bất đẳng thức nổi tiếng: $\dfrac{223}{71} < \pi < \dfrac{22}{7}$. Tư tưởng chia nhỏ hình phẳng thành vô số dải mảnh chính là tiền thân trực tiếp của tích phân xác định $\int_a^b f(x)\,dx$.',
    'Around 250 BCE in Syracuse, Archimedes inscribed and circumscribed 96-sided regular polygons to prove $\dfrac{223}{71} < \pi < \dfrac{22}{7}$. Slicing areas into infinitesimal strips directly foreshadowed the definite integral $\int_a^b f(x)\,dx$.',
    true,
    true,
    now() - interval '2 days'
  ),
  (
    'eratosthenes-alexandria-earth-radius',
    'alexandria_chronicle',
    'Eratosthenes đo chu vi Trái Đất bằng bóng nắng tại Alexandria',
    'Eratosthenes Measures Earth''s Circumference from Alexandria',
    'Chỉ bằng một chiếc gậy cắm vuông góc mặt đất và góc lệch 7,2 độ ở Syene, thủ thư Alexandria tính được chu vi địa cầu.',
    'Using only a gnomon shadow and a 7.2-degree solar angle from Syene, the chief librarian of Alexandria measured the Earth.',
    'Khoảng năm 240 TCN, Eratosthenes quan sát thấy vào trưa Hạ chí ở Syene mặt trời chiếu thẳng đáy giếng, trong khi tại Thư viện Alexandria tia nắng tạo góc $\theta = 7.2^\circ = \dfrac{1}{50}$ vòng tròn. Nhân khoảng cách 5000 stadia với 50, ông ước lượng chu vi Trái Đất với sai số kinh ngạc dưới 2%.',
    'Around 240 BCE, Eratosthenes observed the solstice sun shining straight down a well in Syene while casting a $\theta = 7.2^\circ = \dfrac{1}{50}$ circle shadow in Alexandria. Multiplying 5000 stadia by 50 yielded Earth''s circumference within remarkable accuracy.',
    true,
    true,
    now() - interval '1 day'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.forum_threads (category_id, author_label, title, body, moderation_status, is_demo_public)
SELECT
  fc.id,
  'Học giả Lyceum',
  'So sánh phương pháp vét cạn của Archimedes với tổng Riemann trong Tích phân',
  'Khi giảng bài Tích phân $\int_a^b f(x)\,dx$, mình thường kể câu chuyện Archimedes tính diện tích parabol bằng chuỗi hình học tỷ số $\dfrac{1}{4}$. Học sinh dễ hình dung giới hạn hơn hẳn!',
  'approved',
  true
FROM public.forum_categories fc
WHERE NOT EXISTS (
  SELECT 1 FROM public.forum_threads ft WHERE ft.title LIKE 'So sánh phương pháp vét cạn%'
)
LIMIT 1;
