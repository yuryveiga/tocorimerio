CREATE TABLE public.fin_hoteis (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nome text NOT NULL, endereco text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.fin_guias (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nome text NOT NULL, contato text, pix text, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.fin_hoteis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fin_guias ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fin admin hoteis" ON public.fin_hoteis FOR ALL TO authenticated USING ((select public.is_fin_admin((select auth.uid())))) WITH CHECK ((select public.is_fin_admin((select auth.uid()))));
CREATE POLICY "fin admin guias" ON public.fin_guias FOR ALL TO authenticated USING ((select public.is_fin_admin((select auth.uid())))) WITH CHECK ((select public.is_fin_admin((select auth.uid()))));