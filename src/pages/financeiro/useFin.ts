import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { FinVenda } from "@/lib/financeiro";

export function useVendas(ini: string, fim: string) {
  return useQuery({
    queryKey: ["fin-vendas", ini, fim],
    queryFn: async () => {
      const { data, error } = await supabase.from("fin_vendas").select("*").gte("data", ini).lte("data", fim).order("data", { ascending: false });
      if (error) throw error;
      return (data || []) as unknown as FinVenda[];
    },
  });
}
export function useSugestoes() {
  return useQuery({
    queryKey: ["fin-sugestoes"],
    queryFn: async () => {
      const [t, g] = await Promise.all([
        supabase.from("tours").select("title").order("title"),
        supabase.from("guides").select("name").order("name"),
      ]);
      return { tours: (t.data || []).map(x => x.title), guias: (g.data || []).map(x => x.name) };
    },
    staleTime: 600000,
  });
}

// Hotel and guide options for the sale form come from the supplier registers (Fornecedores).
export function useFornecedores() {
  return useQuery({
    queryKey: ["fin-fornecedores"],
    queryFn: async () => {
      const [h, g] = await Promise.all([
        supabase.from("fin_hoteis").select("nome").order("nome"),
        supabase.from("fin_guias").select("nome").order("nome"),
      ]);
      const uniq = (rows: { nome: string }[] | null) => [...new Set((rows || []).map(x => String(x.nome || "").trim()).filter(Boolean))];
      return { hoteis: uniq(h.data), guias: uniq(g.data) };
    },
    staleTime: 600000,
  });
}
