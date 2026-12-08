CREATE OR REPLACE FUNCTION public.is_fin_admin(_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role::text IN ('admin','fin_admin'))
$$;
REVOKE EXECUTE ON FUNCTION public.is_fin_admin(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_fin_admin(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.my_roles() RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(array_agg(role::text), '{}') FROM public.user_roles WHERE user_id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.my_roles() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_roles() TO authenticated;

DROP POLICY "admins fin_despesas" ON public.fin_despesas;
CREATE POLICY "fin admins fin_despesas" ON public.fin_despesas FOR ALL TO authenticated USING (public.is_fin_admin(auth.uid())) WITH CHECK (public.is_fin_admin(auth.uid()));
DROP POLICY "admins fin_despesas_fixas" ON public.fin_despesas_fixas;
CREATE POLICY "fin admins fin_despesas_fixas" ON public.fin_despesas_fixas FOR ALL TO authenticated USING (public.is_fin_admin(auth.uid())) WITH CHECK (public.is_fin_admin(auth.uid()));
DROP POLICY "admins fin_vendas" ON public.fin_vendas;
CREATE POLICY "fin admins fin_vendas" ON public.fin_vendas FOR ALL TO authenticated USING (public.is_fin_admin(auth.uid())) WITH CHECK (public.is_fin_admin(auth.uid()));
DROP POLICY "Admins manage operational expenses" ON public.fin_despesas_operacionais;
CREATE POLICY "fin admins operational expenses" ON public.fin_despesas_operacionais FOR ALL TO authenticated USING (public.is_fin_admin(auth.uid())) WITH CHECK (public.is_fin_admin(auth.uid()));

DO $$ BEGIN
  EXECUTE replace(pg_get_functiondef('public.fin_sync_site_sales()'::regprocedure), 'public.has_role(auth.uid(),''admin''::text)', 'public.is_fin_admin(auth.uid())');
END $$;

CREATE TABLE public.fin_clientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  tax_id text,
  email text,
  endereco text,
  contato text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fin_clientes TO authenticated;
GRANT ALL ON public.fin_clientes TO service_role;
ALTER TABLE public.fin_clientes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fin admins fin_clientes" ON public.fin_clientes FOR ALL TO authenticated USING (public.is_fin_admin(auth.uid())) WITH CHECK (public.is_fin_admin(auth.uid()));
CREATE TRIGGER fin_clientes_updated BEFORE UPDATE ON public.fin_clientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.fin_vendas ADD COLUMN cliente_id uuid REFERENCES public.fin_clientes(id) ON DELETE SET NULL;