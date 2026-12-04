import { FinDespesasFixas } from "./FinDespesasFixas";
import { hojeRio } from "@/lib/finOperacionais";

export default function FinFixas() {
  return <div className="space-y-6">
    <h1 className="text-2xl font-bold">Despesas Fixas</h1>
    <p className="text-sm text-muted-foreground">Cadastre, edite e dê baixa nas despesas recorrentes do mês. Os valores entram nos relatórios como despesas fixas.</p>
    <FinDespesasFixas mesInicial={hojeRio().slice(0, 7)} />
  </div>;
}
