-- ============================================================================
-- AURELIA LYCEUM — STEP 5: RLS QUYEN GHI SAN KIEM DUYET CHO GIAO VIEN / ADMIN
-- ============================================================================

DROP POLICY IF EXISTS "batches_teacher_all" ON public.ingestion_batches;
CREATE POLICY "batches_teacher_all" ON public.ingestion_batches
  FOR ALL USING (
    teacher_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    (teacher_id = auth.uid() AND public.current_user_role() IN ('teacher', 'admin'))
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "qsecrets_owner_write" ON public.question_secrets;
CREATE POLICY "qsecrets_owner_write" ON public.question_secrets
  FOR ALL USING (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "qassets_owner_write" ON public.question_assets;
CREATE POLICY "qassets_owner_write" ON public.question_assets
  FOR ALL USING (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  );
