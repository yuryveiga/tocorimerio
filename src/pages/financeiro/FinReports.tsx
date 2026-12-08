import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarRange, Download, FileText, LoaderCircle, SlidersHorizontal, UsersRound, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { agrupar, fmtBRL, fmtData, liquidoVenda, mesRange, notaFiscalVenda, toCSV, totais, type FinVenda } from "@/lib/financeiro";
import { useVendas } from "./useFin";
import { FinCards } from "./FinCards";
import { csvCelula, totaisRelatorio, type DespesaOperacional } from "@/lib/finOperacionais";

type PdfTable = { lastAutoTable: { finalY: number } };

async function carregarLogo() {
  try {
    const resposta = await fetch("/logo.png");
    if (!resposta.ok) return null;
    const blob = await resposta.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export default function FinReports() {
  const d = new Date(); const r = mesRange(d.getFullYear(), d.getMonth() + 1);
  const [ini, setIni] = useState(r.ini); const [fim, setFim] = useState(r.fim); const [guia, setGuia] = useState("");
  const [gerandoPdf, setGerandoPdf] = useState(false);
  const { data = [], isLoading } = useVendas(ini, fim);
  const guias = [...new Set(data.map(v => v.guia_responsavel).filter(Boolean) as string[])].sort();
  const vendas = guia ? data.filter(v => v.guia_responsavel === guia) : data;
  const { data: fixasLinhas = [] } = useQuery({ queryKey: ["fin_despesas_fixas", "periodo", ini.slice(0, 7), fim.slice(0, 7)], queryFn: async () => {
    const { data, error } = await supabase.from("fin_despesas_fixas").select("mes,descricao,valor").gte("mes", ini.slice(0, 7)).lte("mes", fim.slice(0, 7)).order("mes");
    if (error) throw error; return data as { mes: string; descricao: string; valor: number }[];
  } });
  const fixas = guia ? 0 : Math.round(fixasLinhas.reduce((s, l) => s + Number(l.valor || 0), 0) * 100) / 100;
  const { data: operacionais = [], isLoading: loadingOp, error: erroOp } = useQuery({ queryKey: ["fin_operacionais", "periodo", ini.slice(0, 7), fim.slice(0, 7)], queryFn: async () => {
    const ultimo = fim.slice(0, 7).split("-").map(Number);
    const { data, error } = await supabase.from("fin_despesas_operacionais").select("id,descricao,valor,vencimento,data_pagamento").gte("vencimento", ini.slice(0, 7) + "-01").lte("vencimento", mesRange(ultimo[0], ultimo[1]).fim).order("vencimento");
    if (error) throw error; return data as DespesaOperacional[];
  } });
  const base = totais(vendas);
  const t = totaisRelatorio(vendas, fixas, operacionais, Boolean(guia)); const nome = `financeiro-${ini}_${fim}${guia ? "-" + guia : ""}`;
  const periodo = `${fmtData(ini)} a ${fmtData(fim)}`;
  const totalPax = vendas.reduce((soma, v) => soma + Number(v.quantidade || 0), 0);
  const ticketMedio = t.n ? t.bruto / t.n : 0;
  const semDados = !vendas.length && !fixasLinhas.length && !operacionais.length;
  const notasPorMes = agrupar(vendas, v => v.data.slice(0, 7)).sort((a, b) => a.chave.localeCompare(b.chave));
  const resumoPagamento = agrupar(vendas, v => v.modo_pagamento);
  const resumoGuias = agrupar(vendas, v => v.guia_responsavel || "Não informado");
  const composicao = [
    ["Receita bruta", t.bruto, "receita"],
    ["Comissões", -t.comissoes, "deducao"],
    ["Despesas das vendas", -t.despesas, "deducao"],
    ["Nota Fiscal (6%)", -t.notaFiscal, "deducao"],
    ...(!guia ? [["Despesas fixas", -fixas, "deducao"], ["Despesas não recorrentes", -t.naoRecorrentes, "deducao"]] : []),
  ] as [string, number, string][];

  const resultado = t.liquido < 0 ? "Prejuízo" : t.liquido > 0 ? "Lucro" : "Equilíbrio";
  const fechamento = [
    ["Líquido das vendas", base.liquido],
    ["Despesas fixas", -t.fixas],
    ["Despesas não recorrentes", -t.naoRecorrentes],
  ] as const;

  function csv() {
    const money = (n: number) => n.toFixed(2).replace(".", ",");
    const rows = (r: unknown[][]) => r.map(l => l.map(csvCelula).join(";")).join("\n");
    const despesas = guia ? "" : `\n\nDespesas fixas\n${rows([["Mês", "Descrição", "Valor"], ...fixasLinhas.map(l => [l.mes, l.descricao, money(Number(l.valor))]), ["Total despesas fixas", "", money(fixas)]])}\n\nDespesas não recorrentes\n${rows([["Descrição", "Vencimento", "Data de pagamento", "Valor"], ...operacionais.map(l => [l.descricao, fmtData(l.vencimento), l.data_pagamento ? fmtData(l.data_pagamento) : "Não pago", money(Number(l.valor))]), ["Total despesas não recorrentes", "", "", money(t.naoRecorrentes)]])}\n`;
    const blob = new Blob(["\ufeff" + toCSV(vendas) + `

Nota Fiscal (6%)
${rows([["Mês da venda", "Vendas", "Nota Fiscal"], ...notasPorMes.map(g => [g.chave, g.n, money(g.notaFiscal)]), ["Total Nota Fiscal", "", money(t.notaFiscal)]])}` + despesas + (guia ? "" : `\n\nResultado final\n${rows([["Descrição", "Valor"], ...fechamento.map(([rotulo, valor]) => [rotulo, money(valor)]), ["Líquido final", money(t.liquido)], [resultado, money(Math.abs(t.liquido))]])}`)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome + ".csv"; a.click();
  }

  async function pdf() {
    setGerandoPdf(true);
    try {
      const [{ jsPDF }, { default: autoTable }, logo] = await Promise.all([import("jspdf"), import("jspdf-autotable"), carregarLogo()]);
      const doc = new jsPDF({ orientation: "landscape" });
      const largura = doc.internal.pageSize.getWidth();
      const verde: [number, number, number] = [25, 68, 48];
      const cinza: [number, number, number] = [91, 105, 96];
      const margem = 14;
      const ultimaLinha = () => (doc as unknown as PdfTable).lastAutoTable.finalY;
      const estiloTabela = {
        theme: "grid" as const,
        margin: { left: margem, right: margem, bottom: 18 },
        styles: { fontSize: 7, cellPadding: 2, lineColor: [221, 228, 223] as [number, number, number], lineWidth: 0.1 },
        headStyles: { fillColor: verde, textColor: [255, 255, 255] as [number, number, number], fontStyle: "bold" as const },
        alternateRowStyles: { fillColor: [247, 249, 247] as [number, number, number] },
        footStyles: { fillColor: [232, 240, 234] as [number, number, number], textColor: verde, fontStyle: "bold" as const },
      };
      const tituloSecao = (titulo: string, y: number) => {
        let inicio = y;
        if (inicio > doc.internal.pageSize.getHeight() - 48) { doc.addPage(); inicio = 20; }
        doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(...verde); doc.text(titulo, margem, inicio);
        return inicio + 4;
      };

      doc.setFillColor(...verde); doc.rect(0, 0, largura, 34, "F");
      if (logo) doc.addImage(logo, "PNG", 14, 7, 20, 20);
      doc.setFont("helvetica", "bold"); doc.setFontSize(17); doc.setTextColor(255, 255, 255);
      doc.text("Relatório financeiro", logo ? 40 : 14, 15);
      doc.setFont("helvetica", "normal"); doc.setFontSize(9);
      doc.text("Tocorime Rio · Gestão e desempenho", logo ? 40 : 14, 22);
      doc.setFontSize(8); doc.text(`Período: ${periodo}${guia ? ` · Guia: ${guia}` : ""}`, largura - 14, 14, { align: "right" });
      doc.text(`Emitido em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date())}`, largura - 14, 21, { align: "right" });

      const indicadores = [["RECEITA BRUTA", fmtBRL(t.bruto)], ["COMISSÕES", fmtBRL(t.comissoes)], ["DESPESAS", fmtBRL(t.despesas + fixas + t.naoRecorrentes)], ["NOTA FISCAL (6%)", fmtBRL(t.notaFiscal)], ["LÍQUIDO FINAL", fmtBRL(t.liquido)], ["VENDAS / PAX", `${t.n} / ${totalPax}`]];
      const espaco = 4; const cardW = (largura - margem * 2 - espaco * 5) / 6;
      indicadores.forEach(([rotulo, valor], i) => {
        const x = margem + i * (cardW + espaco);
        doc.setFillColor(247, 249, 247); doc.roundedRect(x, 40, cardW, 22, 2, 2, "F");
        doc.setFont("helvetica", "normal"); doc.setFontSize(6.5); doc.setTextColor(...cinza); doc.text(rotulo, x + 3, 47);
        doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(...verde); doc.text(valor, x + 3, 56);
      });

      autoTable(doc, { ...estiloTabela, startY: tituloSecao("Vendas do período", 72),
        head: [["Data", "Cliente", "Qtd.", "Hotel", "Tour", "Guia", "Pagamento", "Cobrado", "Comissão", "Despesas", "NF 6%", "Líquido"]],
        body: vendas.slice().reverse().map((v: FinVenda) => [fmtData(v.data), v.nome_pax, v.quantidade, v.hotel || "—", v.tour, v.guia_responsavel || "—", v.modo_pagamento, fmtBRL(v.valor_cobrado), fmtBRL(v.comissao), fmtBRL(v.despesas), fmtBRL(notaFiscalVenda(v)), fmtBRL(liquidoVenda(v))]),
        foot: [["Totais", `${t.n} vendas`, totalPax, "", "", "", "", fmtBRL(t.bruto), fmtBRL(t.comissoes), fmtBRL(t.despesas), fmtBRL(t.notaFiscal), fmtBRL(base.liquido)]],
        columnStyles: { 0: { cellWidth: 18 }, 2: { halign: "center", cellWidth: 10 }, 7: { halign: "right" }, 8: { halign: "right" }, 9: { halign: "right" }, 10: { halign: "right" }, 11: { halign: "right" } },
      });

      autoTable(doc, { ...estiloTabela, startY: tituloSecao("Nota Fiscal · 6% do valor cobrado", ultimaLinha() + 10),
        head: [["Mês da venda", "Vendas", "Nota Fiscal"]],
        body: notasPorMes.map(g => [g.chave.split("-").reverse().join("/"), g.n, fmtBRL(g.notaFiscal)]),
        foot: [["Total Nota Fiscal", t.n, fmtBRL(t.notaFiscal)]], columnStyles: { 2: { halign: "right" } } });
      if (!guia) {
        autoTable(doc, { ...estiloTabela, startY: tituloSecao("Despesas fixas", ultimaLinha() + 10), head: [["Despesa", "Competência", "Valor"]],
          body: fixasLinhas.map(l => [l.descricao, l.mes.split("-").reverse().join("/"), fmtBRL(Number(l.valor))]), foot: [["Total despesas fixas", "", fmtBRL(fixas)]], columnStyles: { 2: { halign: "right" } } });
        autoTable(doc, { ...estiloTabela, startY: tituloSecao("Despesas não recorrentes", ultimaLinha() + 10), head: [["Despesa", "Vencimento", "Pagamento", "Valor"]],
          body: operacionais.map(l => [l.descricao, fmtData(l.vencimento), l.data_pagamento ? fmtData(l.data_pagamento) : "Não pago", fmtBRL(l.valor)]),
          foot: [["Total despesas não recorrentes", "", "", fmtBRL(t.naoRecorrentes)]], columnStyles: { 3: { halign: "right" } } });
      }
      const resumo = (titulo: string, primeiraColuna: string, k: (v: FinVenda) => string) => {
        autoTable(doc, { ...estiloTabela, startY: tituloSecao(titulo, ultimaLinha() + 10), head: [[primeiraColuna, "Vendas", "Bruto", "Comissões", "Despesas", "NF 6%", "Líquido"]],
          body: agrupar(vendas, k).map(g => [g.chave, g.n, fmtBRL(g.bruto), fmtBRL(g.comissoes), fmtBRL(g.despesas), fmtBRL(g.notaFiscal), fmtBRL(g.liquido)]), columnStyles: { 1: { halign: "center" }, 2: { halign: "right" }, 3: { halign: "right" },        4: { halign: "right" }, 5: { halign: "right" }, 6: { halign: "right" } } });
      };
      resumo("Resumo por guia", "Guia", v => v.guia_responsavel || "Não informado");
      resumo("Resumo por pagamento", "Forma de pagamento", v => v.modo_pagamento);

      if (!guia) {
        autoTable(doc, { ...estiloTabela, startY: tituloSecao("Resultado final · " + resultado, ultimaLinha() + 10),
          head: [["Descrição", "Valor"]], body: fechamento.map(([rotulo, valor]) => [rotulo, fmtBRL(valor)]),
          foot: [["Líquido final · " + resultado, fmtBRL(t.liquido)]], columnStyles: { 1: { halign: "right" } } });
        const y = ultimaLinha() + 5;
        doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...cinza);
        doc.text("O líquido das vendas já desconta comissões, despesas das vendas e Nota Fiscal (6%).", margem, y);
      }

      const paginas = doc.getNumberOfPages();
      for (let pagina = 1; pagina <= paginas; pagina++) {
        doc.setPage(pagina); doc.setDrawColor(...verde); doc.line(margem, doc.internal.pageSize.getHeight() - 12, largura - margem, doc.internal.pageSize.getHeight() - 12);
        doc.setFont("helvetica", "normal"); doc.setFontSize(7); doc.setTextColor(...cinza);
        doc.text("Tocorime Rio · Documento gerado automaticamente", margem, doc.internal.pageSize.getHeight() - 7);
        doc.text(`Página ${pagina} de ${paginas}`, largura - margem, doc.internal.pageSize.getHeight() - 7, { align: "right" });
      }
      doc.save(nome + ".pdf");
      toast.success("Relatório PDF gerado com sucesso.");
    } catch (erro) {
      console.error(erro); toast.error("Não foi possível gerar o PDF. Tente novamente.");
    } finally { setGerandoPdf(false); }
  }

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="h-1 bg-primary" />
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex items-center gap-4">
            <img src="/logo.png" alt="Tocorime Rio" className="h-14 w-14 shrink-0 rounded-xl object-contain" />
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Gestão financeira</p><h1 className="text-2xl font-bold md:text-3xl">Relatório financeiro</h1><p className="mt-1 text-sm text-muted-foreground">Resultados, despesas e desempenho em um só documento.</p></div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground"><CalendarRange className="h-4 w-4 text-primary" /><span>{periodo}</span></div>
        </div>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><SlidersHorizontal className="h-4 w-4 text-primary" /><div><h2 className="font-sans text-base font-semibold">Período e filtros</h2><p className="text-xs text-muted-foreground">Os totais e arquivos exportados seguem esta seleção.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2"><Label>Data inicial</Label><Input type="date" value={ini} onChange={e => setIni(e.target.value)} className="h-11" /></div>
          <div className="space-y-2"><Label>Data final</Label><Input type="date" value={fim} onChange={e => setFim(e.target.value)} className="h-11" /></div>
          <div className="space-y-2"><Label>Guia · acerto de comissões</Label><select value={guia} onChange={e => setGuia(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Todos os guias</option>{guias.map(g => <option key={g}>{g}</option>)}</select></div>
        </div>
      </section>

      {erroOp ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">Não foi possível carregar as despesas operacionais.</p> : isLoading || loadingOp ? <p className="rounded-xl border border-border bg-card p-6 text-muted-foreground">Carregando relatório...</p> : <>
        <section className="space-y-3">
          <div><h2 className="text-xl font-bold">Resumo executivo</h2><p className="text-sm text-muted-foreground">Visão consolidada do período selecionado.</p></div>
          <FinCards t={t} />
          <section aria-label="Nota Fiscal por mês" className="rounded-xl border-2 border-primary/40 bg-primary/5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">Nota Fiscal · 6%</h2><p className="text-sm text-muted-foreground">Sobre o valor cobrado de cada venda, pela data da venda.</p></div><strong className="text-2xl text-primary">{fmtBRL(t.notaFiscal)}</strong></div>
            <dl className="mt-4 divide-y divide-primary/20">{notasPorMes.map(g => <div key={g.chave} className="flex flex-wrap justify-between gap-2 py-2 text-sm"><dt>{g.chave.split("-").reverse().join("/")} · {g.n} vendas</dt><dd className="font-semibold">{fmtBRL(g.notaFiscal)}</dd></div>)}</dl>
          </section>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><span className="rounded-lg bg-muted p-2"><WalletCards className="h-5 w-5 text-primary" /></span><div><p className="text-xs text-muted-foreground">Ticket médio por venda</p><p className="text-lg font-semibold">{fmtBRL(ticketMedio)}</p></div></div>
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4"><span className="rounded-lg bg-muted p-2"><UsersRound className="h-5 w-5 text-primary" /></span><div><p className="text-xs text-muted-foreground">Total de passageiros</p><p className="text-lg font-semibold">{totalPax} pax</p></div></div>
          </div>
        </section>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/50 p-3 sm:flex-row">
          <Button className="h-11 flex-1" onClick={pdf} disabled={gerandoPdf || Boolean(erroOp) || loadingOp || semDados}>{gerandoPdf ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}{gerandoPdf ? "Gerando PDF..." : "Baixar relatório em PDF"}</Button>
          <Button className="h-11 flex-1" variant="outline" onClick={csv} disabled={Boolean(erroOp) || loadingOp || semDados}><Download className="mr-2 h-4 w-4" />Exportar dados em CSV</Button>
        </div>

        <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="font-sans text-base font-semibold">Composição do resultado</h2><p className="mb-4 text-xs text-muted-foreground">Da receita bruta ao líquido final.</p>
            <dl className="space-y-3">{composicao.map(([rotulo, valor, tipo]) => <div key={rotulo} className="flex items-center justify-between gap-4 text-sm"><dt className="text-muted-foreground">{rotulo}</dt><dd className={tipo === "deducao" && valor !== 0 ? "font-medium text-destructive" : "font-medium"}>{tipo === "deducao" && valor !== 0 ? "− " : ""}{fmtBRL(Math.abs(valor))}</dd></div>)}</dl>
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4"><span className="font-semibold">Líquido final</span><strong className="text-lg text-primary">{fmtBRL(t.liquido)}</strong></div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h2 className="font-sans text-base font-semibold">Receita por forma de pagamento</h2><p className="mb-4 text-xs text-muted-foreground">Participação de cada modalidade no período.</p>
            {resumoPagamento.length ? <div className="space-y-3">{resumoPagamento.map(g => <div key={g.chave}><div className="mb-1 flex justify-between gap-3 text-sm"><span>{g.chave}</span><strong>{fmtBRL(g.bruto)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${t.bruto ? Math.max(2, g.bruto / t.bruto * 100) : 0}%` }} /></div></div>)}</div> : <p className="text-sm text-muted-foreground">Nenhuma venda no período.</p>}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="border-b border-border p-5"><h2 className="font-sans text-base font-semibold">Vendas do período</h2><p className="text-xs text-muted-foreground">{t.n} vendas · {totalPax} passageiros</p></div>
          {vendas.length ? <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-sm"><thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Data</th><th className="px-4 py-3 font-medium">Cliente</th><th className="px-4 py-3 font-medium">Tour</th><th className="px-4 py-3 font-medium">Guia</th><th className="px-4 py-3 text-right font-medium">Cobrado</th><th className="px-4 py-3 text-right font-medium">Nota Fiscal (6%)</th><th className="px-4 py-3 text-right font-medium">Líquido</th></tr></thead><tbody className="divide-y divide-border">{vendas.slice().reverse().map(v => <tr key={v.id} className="hover:bg-muted/30"><td className="whitespace-nowrap px-4 py-3">{fmtData(v.data)}</td><td className="px-4 py-3"><p className="font-medium">{v.nome_pax}</p><p className="text-xs text-muted-foreground">{v.quantidade} pax · {v.modo_pagamento}</p></td><td className="max-w-64 px-4 py-3">{v.tour}</td><td className="px-4 py-3">{v.guia_responsavel || "—"}</td><td className="whitespace-nowrap px-4 py-3 text-right">{fmtBRL(v.valor_cobrado)}</td><td className="whitespace-nowrap px-4 py-3 text-right">{fmtBRL(notaFiscalVenda(v))}</td><td className="whitespace-nowrap px-4 py-3 text-right font-semibold">{fmtBRL(liquidoVenda(v))}</td></tr>)}</tbody><tfoot className="border-t border-border bg-muted/40 font-semibold"><tr><td colSpan={4} className="px-4 py-4">Total consolidado</td><td className="whitespace-nowrap px-4 py-4 text-right">{fmtBRL(t.bruto)}</td><td className="whitespace-nowrap px-4 py-4 text-right">{fmtBRL(t.notaFiscal)}</td><td className="whitespace-nowrap px-4 py-4 text-right text-primary">{fmtBRL(base.liquido)}</td></tr></tfoot></table></div> : <p className="p-6 text-sm text-muted-foreground">Nenhuma venda encontrada para os filtros selecionados.</p>}
        </section>

        {resumoGuias.length > 0 && <section className="rounded-2xl border border-border bg-card p-5 shadow-sm"><h2 className="font-sans text-base font-semibold">Desempenho por guia</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{resumoGuias.map(g => <div key={g.chave} className="rounded-xl bg-muted/50 p-4"><p className="font-semibold">{g.chave}</p><p className="mt-1 text-xs text-muted-foreground">{g.n} vendas · {fmtBRL(g.comissoes)} em comissões</p><p className="mt-2 text-sm font-semibold">{fmtBRL(g.bruto)}</p></div>)}</div></section>}
      </>}

      {!guia && <section className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="mb-4"><h2 className="font-sans text-base font-semibold">Despesas fixas</h2><p className="text-xs text-muted-foreground">Despesas recorrentes dos meses do período. Para cadastrar ou dar baixa, use o menu Despesas Fixas.</p></div>{fixasLinhas.length ? <ul className="divide-y divide-border">{fixasLinhas.map((l, i) => <li key={`${l.mes}-${i}`} className="flex flex-wrap justify-between gap-2 py-3"><div className="min-w-0"><p className="break-words font-medium">{l.descricao}</p><p className="text-sm text-muted-foreground">Mês: {l.mes}</p></div><strong>{fmtBRL(l.valor)}</strong></li>)}</ul> : <p className="text-sm text-muted-foreground">Nenhuma despesa fixa no período.</p>}<p className="mt-4 border-t border-border pt-4 text-right font-semibold">Total de despesas fixas: {fmtBRL(fixas)}</p></section>}
      {!guia && <section className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="mb-4"><h2 className="font-sans text-base font-semibold">Despesas não recorrentes</h2><p className="text-xs text-muted-foreground">Despesas operacionais com vencimento no período.</p></div>{operacionais.length ? <ul className="divide-y divide-border">{operacionais.map(d => <li key={d.id} className="flex flex-wrap justify-between gap-2 py-3"><div className="min-w-0"><p className="break-words font-medium">{d.descricao}</p><p className="text-sm text-muted-foreground">Vencimento: {fmtData(d.vencimento)} · {d.data_pagamento ? `Pago em ${fmtData(d.data_pagamento)}` : "Não pago"}</p></div><strong>{fmtBRL(d.valor)}</strong></li>)}</ul> : <p className="text-sm text-muted-foreground">Nenhuma despesa não recorrente no período.</p>}<p className="mt-4 border-t border-border pt-4 text-right font-semibold">Total de despesas não recorrentes: {fmtBRL(t.naoRecorrentes)}</p></section>}
      {!guia && !isLoading && !loadingOp && !erroOp && <section aria-label="Resultado final" className="border-t-2 border-border py-6">
        <h2 className="text-xl font-bold">Resultado final</h2>
        <p className="mt-1 text-sm text-muted-foreground">O líquido das vendas já desconta comissões, despesas das vendas e Nota Fiscal (6%).</p>
        <dl className="mt-5 space-y-3">{fechamento.map(([rotulo, valor]) => <div key={rotulo} className="flex justify-between gap-4 text-sm"><dt>{rotulo}</dt><dd className={valor < 0 ? "font-semibold text-destructive" : "font-semibold"}>{fmtBRL(valor)}</dd></div>)}</dl>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5"><div><p className="font-semibold">Líquido final</p><p className={t.liquido < 0 ? "text-sm font-semibold text-destructive" : "text-sm font-semibold text-primary"}>{resultado}</p></div><strong className={t.liquido < 0 ? "text-2xl text-destructive" : "text-2xl text-primary"}>{fmtBRL(t.liquido)}</strong></div>
      </section>}
      {guia && <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5"><p className="text-sm text-muted-foreground">Acerto de comissões</p><p className="mt-1 text-lg">Comissões a pagar para <strong>{guia}</strong></p><p className="mt-2 text-2xl font-bold text-primary">{fmtBRL(t.comissoes)}</p><p className="mt-2 text-xs text-muted-foreground">Despesas da empresa não são descontadas neste filtro.</p></div>}
    </div>
  );
}
