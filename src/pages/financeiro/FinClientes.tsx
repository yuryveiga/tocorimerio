import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";

export default function FinClientes() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") || "";
  const { data, isLoading } = useQuery({
    queryKey: ["fin_clientes"],
    queryFn: async () => {
      const [{ data: c, error }, { data: v }] = await Promise.all([
        supabase.from("fin_clientes").select("*").order("nome"),
        supabase.from("fin_vendas").select("cliente_id"),
      ]);
      if (error) throw error;
      const n: Record<string, number> = {};
      (v || []).forEach(x => { if (x.cliente_id) n[x.cliente_id] = (n[x.cliente_id] || 0) + 1; });
      return (c || []).map(x => ({ ...x, vendas: n[x.id] || 0 }));
    },
  });
  const t = q.toLowerCase();
  const lista = (data || []).filter(c => !t || [c.nome, c.email, c.tax_id, c.contato, c.endereco].some(x => x?.toLowerCase().includes(t)));
  return <div className="space-y-5">
    <h1 className="text-2xl font-bold">Clientes</h1>
    <p className="text-sm text-muted-foreground">Os clientes são cadastrados automaticamente ao salvar uma venda.</p>
    <Input placeholder="Buscar por nome, email, Tax ID ou contato" value={q} onChange={e => setSp(e.target.value ? { q: e.target.value } : {}, { replace: true })} className="h-12" />
    {isLoading ? <p className="text-muted-foreground">Carregando...</p> : !lista.length ? <p className="text-muted-foreground">Nenhum cliente encontrado.</p> :
      <ul className="divide-y divide-border rounded-lg border border-border">
        {lista.map(c => <li key={c.id} className="p-4 space-y-1 break-words">
          <div className="flex justify-between gap-2"><span className="font-semibold">{c.nome}</span><span className="text-xs text-muted-foreground shrink-0">{c.vendas} venda(s)</span></div>
          <div className="text-sm text-muted-foreground grid sm:grid-cols-2 gap-x-4">
            {c.tax_id && <span>Tax ID: {c.tax_id}</span>}
            {c.email && <span>Email: {c.email}</span>}
            {c.contato && <span>Contato: {c.contato}</span>}
            {c.endereco && <span className="sm:col-span-2">Endereço: {c.endereco}</span>}
          </div>
        </li>)}
      </ul>}
  </div>;
}
