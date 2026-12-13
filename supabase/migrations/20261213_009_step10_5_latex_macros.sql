-- Step 10.5: Aurelia LaTeX Studio dynamic macro table + RLS
CREATE TABLE IF NOT EXISTS public.latex_custom_macros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  macro_name TEXT NOT NULL UNIQUE,
  expansion TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Theme.tex',
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.latex_custom_macros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "latex_macros_read_active" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_read_active"
  ON public.latex_custom_macros
  FOR SELECT
  USING (is_active = TRUE OR EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_insert" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_insert"
  ON public.latex_custom_macros
  FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_update" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_update"
  ON public.latex_custom_macros
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_delete" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_delete"
  ON public.latex_custom_macros
  FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
