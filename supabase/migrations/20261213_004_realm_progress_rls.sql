-- ============================================================================
-- AURELIA LYCEUM — STEP 7: BANG & RLS TIEN DO VONG LAP 4 BUOC (REALM PROGRESS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.student_realm_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  realm_id uuid NOT NULL REFERENCES public.learning_realms(id) ON DELETE CASCADE,
  mastery_score numeric(5,2) NOT NULL DEFAULT 0,
  completed_steps integer[] NOT NULL DEFAULT '{}',
  is_unlocked boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, realm_id)
);

ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS completed_steps integer[] NOT NULL DEFAULT '{}';
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS mastery_score numeric(5,2) NOT NULL DEFAULT 0;
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS is_unlocked boolean NOT NULL DEFAULT false;
ALTER TABLE public.student_realm_progress
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.student_realm_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "realm_progress_own_all" ON public.student_realm_progress;
CREATE POLICY "realm_progress_own_all" ON public.student_realm_progress
  FOR ALL USING (
    student_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    student_id = auth.uid() OR public.current_user_role() = 'admin'
  );
