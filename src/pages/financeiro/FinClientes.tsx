import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fmtData } from "@/lib/financeiro";

type Cliente = {
  id: string; nome: string; tax_id: string | null; email: string | null;
  endereco: string | null; contato: string | null; created_at: string; vendas: number;
};

export default function FinClientes() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") || "";
  const [sel, setSel] = useState<Cliente | null>(null);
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
      return (c || []).map(x => ({ ...x, vendas: n[x.id] || 0 })) as Cliente[];
    },
  });
  const t = q.toLowerCase();
  const lista = (data || []).filter(c => !t || [c.nome, c.email, c.tax_id, c.contato, c.endereco].some(x => x?.toLowerCase().includes(t)));
  return <div className="space-y-5">
    <h1 className="text-2xl font-bold">Clientes</h1>
    <p className="text-sm text-muted-foreground">Os clientes são cadastrados automaticamente ao salvar uma venda. Clique em um cliente para ver os dados.</p>
    <Input placeholder="Buscar por nome, email, Tax ID ou contato" value={q} onChange={e => setSp(e.target.value ? { q: e.target.value } : {}, { replace: true })} className="h-12" />
    {isLoading ? <p className="text-muted-foreground">Carregando...</p> : !lista.length ? <p className="text-muted-foreground">Nenhum cliente encontrado.</p> :
      <ul className="divide-y divide-border rounded-lg border border-border">
        {lista.map(c => <li key={c.id}>
          <button type="button" onClick={() => setSel(c)} className="w-full p-4 text-left space-y-1 break-words hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <div className="flex justify-between gap-2"><span className="font-semibold">{c.nome}</span><span className="text-xs text-muted-foreground shrink-0">{c.vendas} venda(s)</span></div>
            <div className="text-sm text-muted-foreground grid sm:grid-cols-2 gap-x-4">
              {c.tax_id && <span>Tax ID: {c.tax_id}</span>}
              {c.email && <span>Email: {c.email}</span>}
              {c.contato && <span>Contato: {c.contato}</span>}
              {c.endereco && <span className="sm:col-span-2">Endereço: {c.endereco}</span>}
            </div>
          </button>
        </li>)}
      </ul>}
    <Dialog open={!!sel} onOpenChange={o => !o && setSel(null)}>
      <DialogContent className="max-h-[90vh] overflow-auto">
        {sel && <>
          <DialogHeader><DialogTitle>{sel.nome}</DialogTitle></DialogHeader>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            {([["Tax ID", sel.tax_id || "—"], ["Email", sel.email || "—"], ["Contato/WhatsApp", sel.contato || "—"],
               ["Vendas", `${sel.vendas}`], ["Cliente desde", fmtData(sel.created_at)]] as const)
              .map(([k, v]) => <div key={k}><dt className="text-muted-foreground text-xs">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}
            <div className="col-span-2"><dt className="text-muted-foreground text-xs">Endereço</dt><dd className="font-medium break-words">{sel.endereco || "—"}</dd></div>
          </dl>
        </>}
      </DialogContent>
    </Dialog>
  </div>;
}
