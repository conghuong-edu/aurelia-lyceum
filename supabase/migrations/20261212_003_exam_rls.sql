-- ============================================================================
-- AURELIA LYCEUM — STEP 6: RLS QUYEN GHI EXAM_SETS & EXAM_VARIANTS
-- ============================================================================

DROP POLICY IF EXISTS "exam_sets_teacher_write" ON public.exam_sets;
CREATE POLICY "exam_sets_teacher_write" ON public.exam_sets
  FOR ALL USING (
    owner_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    (owner_id = auth.uid() AND public.current_user_role() IN ('teacher', 'admin'))
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "exam_variants_read" ON public.exam_variants;
CREATE POLICY "exam_variants_read" ON public.exam_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (
          es.is_published = true
          OR es.owner_id = auth.uid()
          OR public.current_user_role() = 'admin'
        )
    )
  );

DROP POLICY IF EXISTS "exam_variants_teacher_write" ON public.exam_variants;
CREATE POLICY "exam_variants_teacher_write" ON public.exam_variants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (es.owner_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (es.owner_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );
