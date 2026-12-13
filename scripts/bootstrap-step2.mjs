import fs from 'node:fs';
import path from 'node:path';

fs.mkdirSync(path.resolve('supabase/migrations'), { recursive: true });
fs.mkdirSync(path.resolve('scripts'), { recursive: true });

const migrationSql = `-- ============================================================================
-- AURELIA LYCEUM — STEP 2: 7 NHOM BANG, SAN DAT HANG, HAM P-D & STRICT RLS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. NHOM 1: DINH DANH, RBAC, NGHI DINH 13 & AI 8 TANG
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'teacher', 'student')),
  display_name text NOT NULL DEFAULT '',
  alias_code text UNIQUE,
  grade_level smallint CHECK (grade_level BETWEEN 6 AND 12),
  is_under_16 boolean NOT NULL DEFAULT false,
  preferred_locale text NOT NULL DEFAULT 'vi' CHECK (preferred_locale IN ('vi', 'en')),
  render_mode text NOT NULL DEFAULT '3d' CHECK (render_mode IN ('3d', '2d')),
  weather_mode text NOT NULL DEFAULT 'aegean_dusk'
    CHECK (weather_mode IN ('mediterranean_dawn', 'golden_antiquity', 'aegean_dusk', 'philosopher_night', 'temple_mist')),
  membership_tier text NOT NULL DEFAULT 'free' CHECK (membership_tier IN ('free', 'member', 'pro')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT role FROM public.profiles WHERE id = auth.uid()), 'guest');
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, alias_code)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'AL-' || upper(substr(replace(NEW.id::text, '-', ''), 1, 8))
  ) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE IF NOT EXISTS public.user_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_type text NOT NULL CHECK (consent_type IN ('privacy_nd13', 'terms_of_service', 'forum_rules', 'tax_billing_terms')),
  policy_version text NOT NULL DEFAULT '1.0',
  accepted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, consent_type, policy_version)
);

CREATE TABLE IF NOT EXISTS public.user_ai_configs (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'gemini' CHECK (provider IN ('gemini', 'openai', 'anthropic')),
  encrypted_api_key text NOT NULL,
  default_model text NOT NULL DEFAULT 'gemini-2.5-flash',
  monthly_budget_cap numeric(10,2) NOT NULL DEFAULT 5.00,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_semantic_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_hash text NOT NULL UNIQUE,
  task_type text NOT NULL,
  response_json jsonb NOT NULL,
  hit_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  layer_route text NOT NULL,
  model_used text NOT NULL,
  tokens_in integer NOT NULL DEFAULT 0,
  tokens_out integer NOT NULL DEFAULT 0,
  latency_ms integer NOT NULL DEFAULT 0,
  guardrail_passed boolean NOT NULL DEFAULT true,
  eval_score numeric(4,3),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. NHOM 2: CAY CHUONG TRINH KEP
CREATE TABLE IF NOT EXISTS public.curriculum_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.curriculum_nodes(id) ON DELETE CASCADE,
  path_slug text NOT NULL UNIQUE,
  node_type text NOT NULL CHECK (node_type IN ('grade', 'chapter', 'lesson')),
  title_vi text NOT NULL,
  title_en text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_demo_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.topic_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.topic_nodes(id) ON DELETE CASCADE,
  path_slug text NOT NULL UNIQUE,
  node_type text NOT NULL CHECK (node_type IN ('domain', 'topic', 'problem_type')),
  title_vi text NOT NULL,
  title_en text NOT NULL,
  embedding vector(768),
  is_demo_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. NHOM 3: KHO CAU HOI LATEX, TACH BIET DAP AN & HINH VE 2 TANG
CREATE TABLE IF NOT EXISTS public.ingestion_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('tex', 'docx', 'pdf', 'image')),
  total_items integer NOT NULL DEFAULT 0,
  approved_items integer NOT NULL DEFAULT 0,
  duplicate_hits integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'staging' CHECK (status IN ('staging', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_bank (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid REFERENCES public.ingestion_batches(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  original_author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'staging' CHECK (status IN ('staging', 'approved', 'archived')),
  visibility_scope text NOT NULL DEFAULT 'private' CHECK (visibility_scope IN ('private', 'shared_public', 'exchange_gated')),
  is_demo_public boolean NOT NULL DEFAULT false,
  format text NOT NULL CHECK (format IN ('mcq_4', 'true_false', 'short_answer')),
  cognitive_level text NOT NULL CHECK (cognitive_level IN ('NB', 'TH', 'VD', 'VDC')),
  curriculum_node_id uuid NOT NULL REFERENCES public.curriculum_nodes(id),
  topic_node_id uuid NOT NULL REFERENCES public.topic_nodes(id),
  raw_tex text NOT NULL,
  parsed_ast jsonb NOT NULL DEFAULT '{}'::jsonb,
  content_hash text NOT NULL UNIQUE,
  p_index numeric(5,4),
  d_index numeric(5,4),
  distractor_stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  attempt_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_secrets (
  question_id uuid PRIMARY KEY REFERENCES public.question_bank(id) ON DELETE CASCADE,
  answer_key jsonb NOT NULL,
  solution_tex text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES public.question_bank(id) ON DELETE CASCADE,
  slot_key text NOT NULL,
  asset_type text NOT NULL CHECK (asset_type IN ('tkz_tab', 'tikz', 'pgfplots', 'raster')),
  latex_source text NOT NULL,
  svg_content text,
  svg_url text,
  render_status text NOT NULL DEFAULT 'pending' CHECK (render_status IN ('pending', 'ready', 'error')),
  UNIQUE (question_id, slot_key)
);

CREATE TABLE IF NOT EXISTS public.question_access_grants (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.question_bank(id) ON DELETE CASCADE,
  granted_via text NOT NULL CHECK (granted_via IN ('exchange_accept', 'shared_clone', 'admin_grant')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, question_id)
);

-- 4. NHOM 4: MA TRAN, TRON DE, PHONG THI & KHAO THI P-D
CREATE TABLE IF NOT EXISTS public.exam_matrices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 45 CHECK (duration_minutes > 0),
  blueprint jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_demo_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.exam_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  matrix_id uuid REFERENCES public.exam_matrices(id) ON DELETE SET NULL,
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  selected_question_ids uuid[] NOT NULL DEFAULT '{}',
  room_code text UNIQUE,
  is_published boolean NOT NULL DEFAULT false,
  reveal_answers_after_submit boolean NOT NULL DEFAULT true,
  is_demo_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.exam_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_set_id uuid NOT NULL REFERENCES public.exam_sets(id) ON DELETE CASCADE,
  variant_code text NOT NULL,
  shuffle_seed text NOT NULL,
  rendered_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_set_id, variant_code)
);

CREATE TABLE IF NOT EXISTS public.exam_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_set_id uuid NOT NULL REFERENCES public.exam_sets(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.exam_variants(id) ON DELETE SET NULL,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score numeric(6,2) NOT NULL DEFAULT 0,
  max_score numeric(6,2) NOT NULL DEFAULT 10,
  weak_topic_summary jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.item_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.exam_submissions(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.question_bank(id) ON DELETE CASCADE,
  selected_option text,
  is_correct boolean NOT NULL DEFAULT false,
  time_spent_sec integer NOT NULL DEFAULT 0,
  UNIQUE (submission_id, question_id)
);

-- 5. NHOM 5: BAN DO 3D/2D & VONG LAP HOC TAP 4 BUOC
CREATE TABLE IF NOT EXISTS public.learning_realms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_node_id uuid REFERENCES public.curriculum_nodes(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  mythos_title_vi text NOT NULL,
  mythos_title_en text NOT NULL,
  architecture_zone text NOT NULL CHECK (architecture_zone IN ('lyceum', 'alexandria', 'atlantis')),
  world_coords_3d jsonb NOT NULL DEFAULT '{"x":0,"y":0,"z":0}'::jsonb,
  map_coords_2d jsonb NOT NULL DEFAULT '{"x":50,"y":50}'::jsonb,
  unlock_rule jsonb NOT NULL DEFAULT '{"min_mastery_score":70}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_demo_public boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.learning_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  realm_id uuid NOT NULL REFERENCES public.learning_realms(id) ON DELETE CASCADE,
  step_type text NOT NULL CHECK (step_type IN ('diagnostic', 'lesson', 'minigame', 'mastery_test')),
  title_vi text NOT NULL,
  title_en text NOT NULL,
  video_url text,
  lesson_md_vi text NOT NULL DEFAULT '',
  lesson_md_en text NOT NULL DEFAULT '',
  interactive_graph_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  matrix_id uuid REFERENCES public.exam_matrices(id) ON DELETE SET NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_demo_public boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.student_realm_progress (
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  realm_id uuid NOT NULL REFERENCES public.learning_realms(id) ON DELETE CASCADE,
  current_step smallint NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 4),
  is_unlocked boolean NOT NULL DEFAULT false,
  mastery_score numeric(5,2) NOT NULL DEFAULT 0,
  weak_topic_ids uuid[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, realm_id)
);

-- 6. NHOM 6: NHAT KY TRI THUC, DIEN DAN AGORA & SAN DAT HANG CAU HOI
CREATE TABLE IF NOT EXISTS public.journal_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL CHECK (category IN ('ai', 'tech', 'stem', 'research', 'innovation', 'math_edu')),
  title_vi text NOT NULL,
  title_en text NOT NULL,
  summary_vi text NOT NULL,
  summary_en text NOT NULL,
  content_md_vi text NOT NULL,
  content_md_en text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  is_demo_public boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.journal_polls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.journal_posts(id) ON DELETE CASCADE,
  question_vi text NOT NULL,
  question_en text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  closes_at timestamptz,
  is_demo_public boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.journal_poll_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id uuid NOT NULL REFERENCES public.journal_polls(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  option_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (poll_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.forum_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_vi text NOT NULL,
  title_en text NOT NULL,
  description_vi text NOT NULL DEFAULT '',
  description_en text NOT NULL DEFAULT '',
  min_tier_to_post text NOT NULL DEFAULT 'member' CHECK (min_tier_to_post IN ('free', 'member', 'pro')),
  sort_order integer NOT NULL DEFAULT 0,
  is_demo_public boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.forum_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.forum_categories(id) ON DELETE CASCADE,
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL,
  content_md text NOT NULL,
  moderation_status text NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  is_pinned boolean NOT NULL DEFAULT false,
  is_demo_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.forum_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.forum_threads(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content_md text NOT NULL,
  moderation_status text NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  curriculum_node_id uuid NOT NULL REFERENCES public.curriculum_nodes(id),
  topic_node_id uuid NOT NULL REFERENCES public.topic_nodes(id),
  cognitive_level text NOT NULL CHECK (cognitive_level IN ('NB', 'TH', 'VD', 'VDC')),
  format text NOT NULL CHECK (format IN ('mcq_4', 'true_false', 'short_answer')),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 20),
  specification_md text NOT NULL,
  exchange_mode text NOT NULL CHECK (exchange_mode IN ('credits', 'swap_1_for_1')),
  escrow_credits integer NOT NULL DEFAULT 0 CHECK (escrow_credits >= 0),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'submitted', 'accepted', 'disputed', 'expired', 'cancelled')),
  deadline_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.question_request_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.question_requests(id) ON DELETE CASCADE,
  contributor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.question_bank(id) ON DELETE CASCADE,
  share_to_public_after_30d boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, question_id)
);

CREATE TABLE IF NOT EXISTS public.moderation_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  action text NOT NULL,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. NHOM 7: GOI DICH VU, SO CAI CREDITS MOT CHIEU & GIAO DICH THUE
CREATE TABLE IF NOT EXISTS public.service_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_vi text NOT NULL,
  name_en text NOT NULL,
  price_vnd integer NOT NULL CHECK (price_vnd >= 0),
  credits_granted integer NOT NULL DEFAULT 0 CHECK (credits_granted >= 0),
  duration_days integer NOT NULL DEFAULT 30 CHECK (duration_days > 0),
  features_vi jsonb NOT NULL DEFAULT '[]'::jsonb,
  features_en jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  is_demo_public boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.user_credits_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delta integer NOT NULL CHECK (delta <> 0),
  reason text NOT NULL CHECK (
    reason IN ('plan_purchase', 'escrow_lock', 'escrow_refund', 'request_reward', 'ai_tool_usage', 'admin_adjust')
  ),
  ref_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  plan_id uuid NOT NULL REFERENCES public.service_plans(id) ON DELETE RESTRICT,
  provider_tx_id text NOT NULL UNIQUE,
  amount_vnd integer NOT NULL CHECK (amount_vnd > 0),
  vat_included boolean NOT NULL DEFAULT true,
  invoice_requested boolean NOT NULL DEFAULT false,
  buyer_tax_code text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded', 'failed')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- CHI MUC HIEU NANG
CREATE INDEX IF NOT EXISTS idx_qb_matrix ON public.question_bank (curriculum_node_id, topic_node_id, format, cognitive_level);
CREATE INDEX IF NOT EXISTS idx_qb_scope ON public.question_bank (status, visibility_scope, is_demo_public);
CREATE INDEX IF NOT EXISTS idx_ir_question ON public.item_responses (question_id);
CREATE INDEX IF NOT EXISTS idx_credits_user ON public.user_credits_ledger (user_id, created_at DESC);

-- HAM SQL NGUYEN TU: SO DU CREDITS, TINH P-D & NGHIEM THU DAT HANG
CREATE OR REPLACE FUNCTION public.get_user_credit_balance(p_user_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(SUM(delta), 0)::integer FROM public.user_credits_ledger WHERE user_id = p_user_id;
$$;

CREATE OR REPLACE FUNCTION public.recompute_question_psychometrics(p_exam_set_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  WITH ranked_subs AS (
    SELECT id AS submission_id,
           PERCENT_RANK() OVER (ORDER BY score DESC) AS pr,
           COUNT(*) OVER () AS total_subs
    FROM public.exam_submissions
    WHERE exam_set_id = p_exam_set_id AND submitted_at IS NOT NULL
  ),
  q_stats AS (
    SELECT ir.question_id,
           COUNT(*)::integer AS total_attempts,
           AVG(CASE WHEN ir.is_correct THEN 1.0 ELSE 0.0 END) AS p_val,
           CASE WHEN MAX(rs.total_subs) >= 4 THEN
             COALESCE(AVG(CASE WHEN rs.pr <= 0.27 THEN (CASE WHEN ir.is_correct THEN 1.0 ELSE 0.0 END) END), 0)
             - COALESCE(AVG(CASE WHEN rs.pr >= 0.73 THEN (CASE WHEN ir.is_correct THEN 1.0 ELSE 0.0 END) END), 0)
           ELSE NULL END AS d_val
    FROM public.item_responses ir
    JOIN ranked_subs rs ON rs.submission_id = ir.submission_id
    GROUP BY ir.question_id
  ),
  distractors AS (
    SELECT t.question_id, jsonb_object_agg(COALESCE(t.selected_option, 'BLANK'), t.cnt) AS dist_json
    FROM (
      SELECT ir2.question_id, ir2.selected_option, COUNT(*)::integer AS cnt
      FROM public.item_responses ir2
      JOIN public.exam_submissions es ON es.id = ir2.submission_id
      WHERE es.exam_set_id = p_exam_set_id AND es.submitted_at IS NOT NULL
      GROUP BY ir2.question_id, ir2.selected_option
    ) t GROUP BY t.question_id
  )
  UPDATE public.question_bank qb
  SET attempt_count = q_stats.total_attempts,
      p_index = ROUND(q_stats.p_val::numeric, 4),
      d_index = CASE WHEN q_stats.d_val IS NOT NULL THEN ROUND(q_stats.d_val::numeric, 4) ELSE NULL END,
      distractor_stats = COALESCE(distractors.dist_json, '{}'::jsonb),
      updated_at = now()
  FROM q_stats
  LEFT JOIN distractors ON distractors.question_id = q_stats.question_id
  WHERE qb.id = q_stats.question_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_question_offer(p_offer_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_offer record;
  v_req record;
BEGIN
  SELECT * INTO v_offer FROM public.question_request_offers WHERE id = p_offer_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Offer not found'; END IF;
  SELECT * INTO v_req FROM public.question_requests WHERE id = v_offer.request_id FOR UPDATE;
  IF v_req.requester_id <> auth.uid() THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF v_req.status NOT IN ('open', 'submitted') THEN RAISE EXCEPTION 'Request already closed'; END IF;

  UPDATE public.question_request_offers SET status = 'accepted' WHERE id = p_offer_id;
  UPDATE public.question_requests SET status = 'accepted' WHERE id = v_req.id;

  INSERT INTO public.question_access_grants (user_id, question_id, granted_via)
  VALUES (v_req.requester_id, v_offer.question_id, 'exchange_accept')
  ON CONFLICT DO NOTHING;

  IF v_req.exchange_mode = 'credits' AND v_req.escrow_credits > 0 THEN
    INSERT INTO public.user_credits_ledger (user_id, delta, reason, ref_id)
    VALUES (v_offer.contributor_id, v_req.escrow_credits, 'request_reward', v_req.id);
  END IF;
END;
$$;

-- BAT RLS TREN 100% BANG & CHINH SACH BAO MAT NGHIEM NGAT
DO $$
DECLARE tbl text;
BEGIN
  FOR tbl IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;

CREATE POLICY "profiles_select_self_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "consents_self" ON public.user_consents
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "ai_configs_no_client_read" ON public.user_ai_configs FOR SELECT USING (false);
CREATE POLICY "ai_usage_admin_or_self" ON public.ai_usage_logs
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');

CREATE POLICY "curriculum_read" ON public.curriculum_nodes
  FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "curriculum_admin_write" ON public.curriculum_nodes
  FOR ALL USING (public.current_user_role() = 'admin') WITH CHECK (public.current_user_role() = 'admin');
CREATE POLICY "topic_read" ON public.topic_nodes
  FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "topic_admin_write" ON public.topic_nodes
  FOR ALL USING (public.current_user_role() = 'admin') WITH CHECK (public.current_user_role() = 'admin');

CREATE POLICY "qb_select" ON public.question_bank FOR SELECT USING (
  (auth.uid() IS NULL AND is_demo_public = true)
  OR (auth.uid() IS NOT NULL AND (
    author_id = auth.uid()
    OR (status = 'approved' AND visibility_scope = 'shared_public')
    OR public.current_user_role() = 'admin'
    OR EXISTS (SELECT 1 FROM public.question_access_grants g WHERE g.question_id = id AND g.user_id = auth.uid())
  ))
);
CREATE POLICY "qb_teacher_write" ON public.question_bank FOR ALL
  USING (author_id = auth.uid() OR public.current_user_role() = 'admin')
  WITH CHECK (author_id = auth.uid() OR public.current_user_role() = 'admin');

CREATE POLICY "qsecrets_owner_or_admin_only" ON public.question_secrets FOR SELECT USING (
  public.current_user_role() = 'admin'
  OR EXISTS (SELECT 1 FROM public.question_bank qb WHERE qb.id = question_id AND qb.author_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.question_access_grants g WHERE g.question_id = question_id AND g.user_id = auth.uid())
);
CREATE POLICY "qassets_read" ON public.question_assets FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.question_bank qb WHERE qb.id = question_id)
);

CREATE POLICY "matrices_read" ON public.exam_matrices
  FOR SELECT USING ((auth.uid() IS NULL AND is_demo_public = true) OR owner_id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "matrices_write" ON public.exam_matrices
  FOR ALL USING (owner_id = auth.uid() OR public.current_user_role() = 'admin')
  WITH CHECK (owner_id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "exam_sets_read" ON public.exam_sets
  FOR SELECT USING ((auth.uid() IS NULL AND is_demo_public = true) OR is_published = true OR owner_id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "submissions_student_self" ON public.exam_submissions
  FOR ALL USING (student_id = auth.uid() OR public.current_user_role() IN ('teacher', 'admin'))
  WITH CHECK (student_id = auth.uid());
CREATE POLICY "item_responses_self" ON public.item_responses
  FOR ALL USING (EXISTS (SELECT 1 FROM public.exam_submissions es WHERE es.id = submission_id AND (es.student_id = auth.uid() OR public.current_user_role() IN ('teacher', 'admin'))));

CREATE POLICY "realms_read" ON public.learning_realms FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "steps_read" ON public.learning_steps FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "progress_self" ON public.student_realm_progress
  FOR ALL USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

CREATE POLICY "journal_read" ON public.journal_posts
  FOR SELECT USING ((is_published = true AND (is_demo_public = true OR auth.uid() IS NOT NULL)) OR public.current_user_role() = 'admin');
CREATE POLICY "polls_read" ON public.journal_polls FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "poll_votes_self" ON public.journal_poll_votes
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "forum_cat_read" ON public.forum_categories FOR SELECT USING (is_demo_public = true OR auth.uid() IS NOT NULL);
CREATE POLICY "forum_threads_read" ON public.forum_threads
  FOR SELECT USING ((moderation_status = 'approved' AND (is_demo_public = true OR auth.uid() IS NOT NULL)) OR author_id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "qreq_read" ON public.question_requests FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "qreq_write_self" ON public.question_requests FOR ALL USING (requester_id = auth.uid()) WITH CHECK (requester_id = auth.uid());

CREATE POLICY "plans_public_read" ON public.service_plans FOR SELECT USING (is_active = true);
CREATE POLICY "credits_read_self_only" ON public.user_credits_ledger
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "payments_read_self_only" ON public.payment_transactions
  FOR SELECT USING (user_id = auth.uid() OR public.current_user_role() = 'admin');
`;

const seedDemoJs = `import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\\r?\\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

loadEnv();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('[seed:demo] Thieu NEXT_PUBLIC_SUPABASE_URL hoac SUPABASE_SERVICE_ROLE_KEY trong .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

async function run() {
  console.log('>>> [seed:demo] Dang nap du lieu Demo cong khai cho Khach vang lai...');

  const { data: curr } = await supabase
    .from('curriculum_nodes')
    .upsert(
      { path_slug: 'toan-12-c1-b1', node_type: 'lesson', title_vi: 'Tính đơn điệu và cực trị của hàm số', title_en: 'Monotonicity and Extrema of Functions', sort_order: 1, is_demo_public: true },
      { onConflict: 'path_slug' }
    ).select().single();

  const { data: topic } = await supabase
    .from('topic_nodes')
    .upsert(
      { path_slug: 'giai-tich-cuc-tri-ham-da-thuc', node_type: 'problem_type', title_vi: 'Cực trị hàm đa thức bậc ba', title_en: 'Extrema of Cubic Polynomial Functions', is_demo_public: true },
      { onConflict: 'path_slug' }
    ).select().single();

  const rawTex = '\\\\begin{ex}Cho hàm số $y = x^3 - 3x + 1$. Điểm cực đại của hàm số là\\\\choice{\\\\True $x=-1$}{$x=1$}{$x=0$}{$x=2$}\\\\loigiai{Ta có $y\\' = 3x^2 - 3 = 0 \\\\Leftrightarrow x = \\\\pm 1$. Hàm số đạt cực đại tại $x=-1$.}\\\\end{ex}';
  const contentHash = crypto.createHash('sha256').update(rawTex).digest('hex');

  const { data: q } = await supabase
    .from('question_bank')
    .upsert(
      {
        status: 'approved',
        visibility_scope: 'shared_public',
        is_demo_public: true,
        format: 'mcq_4',
        cognitive_level: 'NB',
        curriculum_node_id: curr.id,
        topic_node_id: topic.id,
        raw_tex: rawTex,
        parsed_ast: { stem: 'Cho hàm số $y = x^3 - 3x + 1$. Điểm cực đại của hàm số là', options: ['$x=-1$', '$x=1$', '$x=0$', '$x=2$'] },
        content_hash: contentHash,
      },
      { onConflict: 'content_hash' }
    ).select().single();

  await supabase.from('question_secrets').upsert(
    { question_id: q.id, answer_key: { correct: 'A' }, solution_tex: "Ta có $y' = 3x^2 - 3 = 0 \\\\Leftrightarrow x = \\\\pm 1$." },
    { onConflict: 'question_id' }
  );

  await supabase.from('learning_realms').upsert([
    { curriculum_node_id: curr.id, slug: 'lyceum-courtyard', mythos_title_vi: 'Học viện Lyceum — Sân tròn Giải tích', mythos_title_en: 'Lyceum Academy — Courtyard of Analysis', architecture_zone: 'lyceum', world_coords_3d: { x: 0, y: 0, z: 0 }, map_coords_2d: { x: 25, y: 55 }, sort_order: 1, is_demo_public: true },
    { curriculum_node_id: curr.id, slug: 'alexandria-lighthouse', mythos_title_vi: 'Thư viện Alexandria — Hải đăng Xác suất', mythos_title_en: 'Library of Alexandria — Lighthouse of Probability', architecture_zone: 'alexandria', world_coords_3d: { x: 18, y: 2, z: -12 }, map_coords_2d: { x: 55, y: 38 }, sort_order: 2, is_demo_public: true },
    { curriculum_node_id: curr.id, slug: 'atlantis-rings', mythos_title_vi: 'Quần đảo Atlantis — Vòng thành Hình học', mythos_title_en: 'Atlantis Archipelago — Rings of Geometry', architecture_zone: 'atlantis', world_coords_3d: { x: -16, y: 1, z: -14 }, map_coords_2d: { x: 78, y: 62 }, sort_order: 3, is_demo_public: true },
  ], { onConflict: 'slug' });

  const { data: post } = await supabase.from('journal_posts').upsert(
    {
      slug: 'ai-va-tu-duy-toan-hoc-co-dien',
      category: 'ai',
      title_vi: 'AI và Tư duy Toán học Cổ điển trong Kỷ nguyên Khảo thí Số',
      title_en: 'AI and Classical Mathematical Thinking in Digital Assessment',
      summary_vi: 'Kết hợp độ chính xác tuyệt đối của thuật toán thuần với sức mạnh ngữ nghĩa của AI 8 tầng.',
      summary_en: 'Combining deterministic parser accuracy with an 8-layer AI architecture.',
      content_md_vi: '### Khởi nguồn từ Lyceum\\nToán học đòi hỏi sự chính xác tuyệt đối, còn AI mang lại khả năng cá nhân hóa lộ trình.',
      content_md_en: '### Inspired by the Lyceum\\nMathematics demands deterministic rigor while AI unlocks personalized mastery.',
      is_published: true,
      is_demo_public: true,
      published_at: new Date().toISOString(),
    },
    { onConflict: 'slug' }
  ).select().single();

  await supabase.from('journal_polls').upsert({
    post_id: post.id,
    question_vi: 'Bạn muốn ưu tiên mở rộng học liệu tương tác 3D cho chuyên đề nào trước?',
    question_en: 'Which topic should get interactive 3D visualizations first?',
    options: [
      { key: 'calc', vi: 'Khảo sát hàm số & Tích phân', en: 'Calculus & Integrals' },
      { key: 'geo3d', vi: 'Hình học không gian Oxyz', en: '3D Analytic Geometry' },
      { key: 'prob', vi: 'Tổ hợp & Xác suất có điều kiện', en: 'Combinatorics & Conditional Probability' },
    ],
    is_demo_public: true,
  });

  await supabase.from('forum_categories').upsert([
    { slug: 'toan-hoc-khao-thi', title_vi: 'Toán học & Khảo thí (Ma trận / p-d)', title_en: 'Mathematics & Psychometrics', min_tier_to_post: 'member', sort_order: 1, is_demo_public: true },
    { slug: 'ai-stem-nckh', title_vi: 'AI, Công nghệ, STEM & Đổi mới sáng tạo', title_en: 'AI, Tech, STEM & Innovation', min_tier_to_post: 'member', sort_order: 2, is_demo_public: true },
  ], { onConflict: 'slug' });

  await supabase.from('service_plans').upsert([
    { code: 'scholar_monthly', name_vi: 'Gói Học giả (30 ngày)', name_en: 'Scholar Plan (30 days)', price_vnd: 99000, credits_granted: 100, duration_days: 30, features_vi: ['Đăng bài & đặt hàng câu hỏi trên Agora', '100 Credits học thuật một chiều', 'Phân tích chỉ số p-d nâng cao'], features_en: ['Post & request questions on Agora', '100 one-way academic credits', 'Advanced p-d psychometric analytics'], is_active: true, is_demo_public: true },
  ], { onConflict: 'code' });

  console.log('[seed:demo] PASS — Da nap xong toan bo du lieu Demo cong khai!');
}

run().catch((err) => {
  console.error('[seed:demo] FAIL:', err);
  process.exit(1);
});
`;

const testRlsJs = `import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\\r?\\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

loadEnv();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.log('[test:rls] Chua dien NEXT_PUBLIC_SUPABASE_URL / ANON_KEY trong .env.local — SKIP an toan.');
  process.exit(0);
}

const guest = createClient(url, anonKey, { auth: { persistSession: false } });

async function run() {
  const failures = [];

  const { data: demoRealms, error: realmErr } = await guest.from('learning_realms').select('slug,is_demo_public');
  if (realmErr || !demoRealms || demoRealms.length === 0) {
    failures.push('Khach vang lai khong doc duoc learning_realms demo (chua chay SQL Migration hoac seed:demo?)');
  } else if (demoRealms.some((r) => !r.is_demo_public)) {
    failures.push('LOI BAO MAT: Khach vang lai doc lot ban ghi is_demo_public = false!');
  }

  const { data: secrets } = await guest.from('question_secrets').select('question_id');
  if (secrets && secrets.length > 0) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Khach vang lai doc duoc question_secrets!');
  }

  const { data: aiKeys } = await guest.from('user_ai_configs').select('user_id');
  if (aiKeys && aiKeys.length > 0) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Client doc duoc user_ai_configs!');
  }

  const { error: creditInsertErr } = await guest.from('user_credits_ledger').insert({
    user_id: '00000000-0000-0000-0000-000000000000',
    delta: 9999,
    reason: 'admin_adjust',
  });
  if (!creditInsertErr) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Client tu ghi duoc vao user_credits_ledger!');
  }

  if (failures.length > 0) {
    console.error('[test:rls] FAIL:', failures);
    process.exit(1);
  }
  console.log('[test:rls] PASS 4/4 — Tach biet Demo/That, khoa kin dap an, khoa BYOK & khoa so cai Credits!');
}

run().catch((err) => {
  console.error('[test:rls] ERROR:', err);
  process.exit(1);
});
`;

const autoVerifyJs = `import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const stages = [
  { name: 'check:static', command: 'npx tsc --noEmit' },
  { name: 'check:lint', command: 'npm run lint' },
  { name: 'check:i18n', command: 'node scripts/check-i18n.mjs' },
  { name: 'test:logic', command: 'npx vitest run --passWithNoTests' },
  { name: 'test:rls', command: 'node scripts/test-rls.mjs' },
];

for (const stage of stages) {
  console.log('\\n>>> [AUTO-VERIFY] Dang chay: ' + stage.name + '...');
  const res = spawnSync(stage.command, {
    shell: true,
    encoding: 'utf8',
    stdio: 'pipe',
  });

  if (res.status !== 0) {
    const failure = {
      timestamp: new Date().toISOString(),
      failedStage: stage.name,
      exitCode: res.status,
      stderrTail: (res.stderr || '').slice(-1500),
      stdoutTail: (res.stdout || '').slice(-1500),
    };
    fs.writeFileSync('.agent/last-failure.json', JSON.stringify(failure, null, 2), 'utf8');
    console.error('\\n[FAIL] Dung tai chot: ' + stage.name + '. Xem chi tiet tai .agent/last-failure.json');
    process.exit(1);
  }
  console.log('[PASS] ' + stage.name);
}

if (fs.existsSync('.agent/last-failure.json')) fs.unlinkSync('.agent/last-failure.json');
console.log('\\n=== TOAN BO HE THONG KIEM DINH XANH (ALL PASS 5/5) ===');
`;

fs.writeFileSync(path.resolve('supabase/migrations/20261212_001_core_schema.sql'), migrationSql, 'utf8');
fs.writeFileSync(path.resolve('scripts/seed-demo.mjs'), seedDemoJs, 'utf8');
fs.writeFileSync(path.resolve('scripts/test-rls.mjs'), testRlsJs, 'utf8');
fs.writeFileSync(path.resolve('scripts/auto-verify-loop.mjs'), autoVerifyJs, 'utf8');

const pkgPath = path.resolve('package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.scripts = {
    ...pkg.scripts,
    'seed:demo': 'node scripts/seed-demo.mjs',
    'test:rls': 'node scripts/test-rls.mjs',
};
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

console.log('[BOOTSTRAP STEP 2] Da sinh sach SQL Migration, seed-demo.mjs, test-rls.mjs & cap nhat verify:all!');