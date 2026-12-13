-- ============================================================================
-- AURELIA LYCEUM — STEP 9: AI 8-LAYER ARCHITECTURE, BYOK, CACHE & OLYMPUS RLS
-- ============================================================================

-- 1. BANG QUAN TRI SYSTEM PROMPT (TANG 2)
CREATE TABLE IF NOT EXISTS public.ai_system_prompts (
  task_type text PRIMARY KEY,
  version integer NOT NULL DEFAULT 1,
  prompt_vi text NOT NULL,
  prompt_en text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_system_prompts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_prompts_read_auth" ON public.ai_system_prompts;
CREATE POLICY "ai_prompts_read_auth" ON public.ai_system_prompts
  FOR SELECT USING (is_active = true OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "ai_prompts_admin_write" ON public.ai_system_prompts;
CREATE POLICY "ai_prompts_admin_write" ON public.ai_system_prompts
  FOR ALL USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 2. RLS CHO USER_AI_CONFIGS (TANG 1 — BYOK MA HOA AES-256-GCM)
ALTER TABLE public.user_ai_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "byok_own_all" ON public.user_ai_configs;
CREATE POLICY "byok_own_all" ON public.user_ai_configs
  FOR ALL USING (user_id = auth.uid() OR public.current_user_role() = 'admin')
  WITH CHECK (user_id = auth.uid() OR public.current_user_role() = 'admin');

-- 3. RLS CHO AI_SEMANTIC_CACHE (TANG 7 — BO DEM NGU NGHIA)
ALTER TABLE public.ai_semantic_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_cache_read_auth" ON public.ai_semantic_cache;
CREATE POLICY "ai_cache_read_auth" ON public.ai_semantic_cache
  FOR SELECT USING (auth.uid() IS NOT NULL OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "ai_cache_write_auth" ON public.ai_semantic_cache;
CREATE POLICY "ai_cache_write_auth" ON public.ai_semantic_cache
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "ai_cache_update_auth" ON public.ai_semantic_cache;
CREATE POLICY "ai_cache_update_auth" ON public.ai_semantic_cache
  FOR UPDATE USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- 4. RLS CHO AI_USAGE_LOGS (TANG 8 — GIAM SAT HIEU NANG, CHI PHI & EVAL)
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_logs_read_own_or_admin" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_read_own_or_admin" ON public.ai_usage_logs
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "ai_logs_insert_auth" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_insert_auth" ON public.ai_usage_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 5. SEED SYSTEM PROMPTS MAC DINH CHO TANG 2
INSERT INTO public.ai_system_prompts (task_type, version, prompt_vi, prompt_en, is_active)
VALUES
  (
    'math_hint',
    1,
    'Vai trò: Học giả Toán học Aurelia Lyceum. Trả lời chuẩn xác, dùng công thức KaTeX ($...$), ưu tiên phương pháp gợi mở Socratic từng bước thay vì chép lời giải máy móc.',
    'Role: Aurelia Lyceum Math Scholar. Respond rigorously with KaTeX ($...$), prioritizing step-by-step Socratic guidance over handing out rote answers.',
    true
  ),
  (
    'latex_check',
    1,
    'Vai trò: Chuyên gia chuẩn hóa LaTeX ex_test.sty. Kiểm tra môi trường \begin{ex}...\end{ex}, khối đáp án và giữ nguyên vẹn mã hình vẽ TikZ/tkz-tab.',
    'Role: ex_test.sty LaTeX Specialist. Verify \begin{ex}...\end{ex} blocks, answer macros, and preserve TikZ/tkz-tab figures verbatim.',
    true
  ),
  (
    'mythos_lore',
    1,
    'Vai trò: Sử gia Khoa học Cổ đại tại Thư viện Alexandria. Kết nối điển tích toán học Hy Lạp cổ đại trước Công nguyên với tư duy Giải tích và Hình học hiện đại.',
    'Role: Historian of Ancient Science at Alexandria. Connect pre-BCE Greek mathematical discoveries to modern Calculus and Geometry.',
    true
  ),
  (
    'exam_design',
    1,
    'Vai trò: Chuyên gia Khảo thí Ma trận 2 chiều. Tư vấn phân bổ 4 mức độ nhận thức NB/TH/VD/VDC và diễn giải chỉ số độ khó p, độ phân cách d.',
    'Role: Dual-Taxonomy Assessment Specialist. Advise on NB/TH/VD/VDC cognitive balance and psychometric p-d item calibration.',
    true
  ),
  (
    'general',
    1,
    'Vai trò: Trợ lý Học thuật Aurelia Lyceum. Ngắn gọn, minh bạch, tuân thủ Nghị định 13/2023 và Nghị định 147/2024.',
    'Role: Aurelia Lyceum Academic Assistant. Concise, transparent, compliant with privacy and academic integrity policies.',
    true
  )
ON CONFLICT (task_type) DO NOTHING;
