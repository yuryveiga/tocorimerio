import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

type Tipo = "hoteis" | "guias";
const CFG: Record<Tipo, { table: string; titulo: string; campos: [string, string][] }> = {
  hoteis: { table: "fin_hoteis", titulo: "Hotéis", campos: [["nome", "Nome do hotel"], ["endereco", "Endereço"]] },
  guias: { table: "fin_guias", titulo: "Guias", campos: [["nome", "Nome"], ["contato", "Contato"], ["pix", "Pix"]] },
};

function Lista({ tipo }: { tipo: Tipo }) {
  const c = CFG[tipo]; const qc = useQueryClient();
  const vazio = Object.fromEntries(c.campos.map(([k]) => [k, ""])) as Record<string, string>;
  const [f, setF] = useState(vazio); const [edit, setEdit] = useState<string | null>(null);
  const { data = [] } = useQuery({ queryKey: [c.table], queryFn: async () => {
    const { data, error } = await (supabase.from(c.table as any) as any).select("*").order("nome"); if (error) throw error; return data as any[];
  } });
  const salvar = async () => {
    if (!f.nome.trim()) return;
    const t = supabase.from(c.table as any) as any;
    const { error } = edit ? await t.update(f).eq("id", edit) : await t.insert(f);
    if (error) return alert(error.message);
    setF(vazio); setEdit(null); qc.invalidateQueries({ queryKey: [c.table] });
  };
  const remover = async (id: string) => {
    if (!confirm("Remover?")) return;
    await (supabase.from(c.table as any) as any).delete().eq("id", id); qc.invalidateQueries({ queryKey: [c.table] });
  };
  return <div className="space-y-3">
    <div className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(160px,1fr))_auto]">
      {c.campos.map(([k, l]) => <Input key={k} placeholder={l} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />)}
      <Button onClick={salvar}>{edit ? "Salvar" : "Adicionar"}</Button>
    </div>
    {!data.length ? <p className="text-muted-foreground text-sm">Nenhum cadastro.</p> :
      <ul className="divide-y divide-border rounded-lg border border-border">
        {data.map(r => <li key={r.id} className="p-3 flex justify-between gap-2 break-words">
          <div className="min-w-0"><div className="font-semibold">{r.nome}</div>
            <div className="text-sm text-muted-foreground">{c.campos.slice(1).map(([k, l]) => <div key={k}>{l}: <span className={r[k] ? "break-all text-foreground" : ""}>{r[k] || "—"}</span></div>)}</div></div>
          <div className="flex gap-1 shrink-0">
            <Button size="icon" variant="ghost" onClick={() => { setEdit(r.id); setF(Object.fromEntries(c.campos.map(([k]) => [k, r[k] || ""]))); }}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => remover(r.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        </li>)}
      </ul>}
  </div>;
}

export default function FinFornecedores() {
  const [tipo, setTipo] = useState<Tipo>("hoteis");
  return <div className="space-y-5">
    <h1 className="text-2xl font-bold">Fornecedores</h1>
    <div className="flex gap-2">{(Object.keys(CFG) as Tipo[]).map(t =>
      <Button key={t} variant={tipo === t ? "default" : "outline"} onClick={() => setTipo(t)}>{CFG[t].titulo}</Button>)}</div>
    <Lista key={tipo} tipo={tipo} />
  </div>;
}
