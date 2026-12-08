import { describe, it, expect } from "vitest";
import { csvCelula, despesaVencida, limiteAlertaDespesas, rotuloVencimento, vencimentoMes, totaisRelatorio, type DespesaOperacional } from "./finOperacionais";
import type { FinVenda } from "./financeiro";

const d = (p: Partial<DespesaOperacional> = {}): DespesaOperacional => ({ id: "1", descricao: "Transporte", valor: 100, vencimento: "2026-11-26", data_pagamento: null, ...p });
describe("despesas operacionais", () => {
  it("desconta Nota Fiscal de 6% junto com despesas fixas e operacionais", () => {
    const venda: FinVenda = { id: "antiga", data: "2025-01-01", nome_pax: "A", quantidade: 1, contato: null, hotel: null, tour: "T", valor: 0, valor_cobrado: 1000, guia_responsavel: null, comissao: 100, despesas: 50, modo_pagamento: "Pix", origem: "manual", id_externo: null, observacoes: null, campos_editados: [] };
    const t = totaisRelatorio([venda], 200, [d()]);
    expect(t.notaFiscal).toBe(60); expect(t.liquido).toBe(490);
  });
  it("importa vencimento para o novo mês sem inventar datas ausentes", () => {
    expect(vencimentoMes("2026-01-31", "2026-02")).toBe("2026-02-28");
    expect(vencimentoMes("2026-11-10", "2026-12")).toBe("2026-12-10");
    expect(vencimentoMes(null, "2026-12")).toBe(null);
  });
  it("alerta antes de 7 dias, excluindo exatamente 7 dias e incluindo vencidas", () => {
    const limite = limiteAlertaDespesas("2026-11-26");
    expect(limite).toBe("2026-12-03");
    expect("2026-12-02" < limite).toBe(true);
    expect("2026-12-03" < limite).toBe(false);
    expect("2026-11-25" < limite).toBe(true);
  });
  it("desconta despesas fixas e não recorrentes mesmo sem vendas", () => {
    const t = totaisRelatorio([], 200, [d(), d({ valor: 50, data_pagamento: "2026-11-25" })]);
    expect(t.naoRecorrentes).toBe(150); expect(t.fixas).toBe(200); expect(t.liquido).toBe(-350);
  });
  it("avisa no dia de vencimento sem antecipar o alerta", () => {
    expect(despesaVencida(d(), "2026-11-26")).toBe(true);
    expect(despesaVencida(d(), "2026-11-25")).toBe(false);
  });
  it("não alerta despesas pagas", () => expect(despesaVencida(d({ data_pagamento: "2026-11-26" }), "2026-11-26")).toBe(false));
  it("rotula só despesas não pagas, distinguindo o dia do vencimento", () => {
    expect(rotuloVencimento(d(), "2026-11-26")).toBe("Vence hoje");
    expect(rotuloVencimento(d(), "2026-11-27")).toBe("Vencida");
    expect(rotuloVencimento(d({ vencimento: "2026-12-10" }), "2026-11-26")).toBe(null);
    expect(rotuloVencimento(d({ data_pagamento: "2026-11-25" }), "2026-11-26")).toBe(null);
  });
  it("preserva o acerto de comissão do guia sem despesas da empresa", () => expect(totaisRelatorio([], 200, [d()], true).liquido).toBe(0));
  it("exporta nomes sem permitir fórmulas ou quebrar colunas", () => {
    expect(csvCelula("=1+1")).toBe('"\'=1+1"'); expect(csvCelula('Táxi; "Rio"')).toBe('"Táxi; ""Rio"""');
  });
});