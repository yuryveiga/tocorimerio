import { describe, it, expect } from "vitest";
import { liquidoVenda, notaFiscalVenda, totais, toCSV, MODOS_PAGAMENTO, PIX_A_PARTIR, valorComTaxaCartao, dataTourVenda, type FinVenda } from "./financeiro";
import { isFootballReservation } from "./footballReservation";
const v = (p: Partial<FinVenda>) => ({ id: "1", data: "2026-11-02", hotel: null, nome_pax: "A", quantidade: 1, contato: null, tour: "T", valor: 0, valor_cobrado: 0, guia_responsavel: null, comissao: null, despesas: 0, modo_pagamento: "Pix", origem: "manual", id_externo: null, observacoes: null, campos_editados: [], ...p } as FinVenda);
describe("financeiro", () => {
  it("Nota Fiscal cobra 6% do valor cobrado, inclusive taxa do cartão", () => expect(notaFiscalVenda(v({ valor: 1000, valor_cobrado: 1050 }))).toBe(63));
  it("Nota Fiscal desconta do líquido da venda", () => expect(liquidoVenda(v({ valor: 1000, valor_cobrado: 1050, comissao: 100, despesas: 50 }))).toBe(837));
  it("Nota Fiscal inclui vendas antigas e soma taxas arredondadas por venda no mês", () => {
    const t = totais([v({ data: "2025-01-01", valor: 1000, valor_cobrado: 1000 }), v({ data: "2025-01-31", valor: 333.33, valor_cobrado: 333.33 })]);
    expect(t.notaFiscal).toBe(80); expect(t.liquido).toBe(1253.33);
  });
  it("adiciona 5% ao valor final quando a taxa do cartão está marcada", () => expect(valorComTaxaCartao(100, true)).toBe(105));
  it("tour no mesmo dia usa a data da venda", () => expect(dataTourVenda("2026-11-26", "2026-12-10", false)).toBe("2026-11-26"));
  it("agendar usa a data escolhida no calendário", () => expect(dataTourVenda("2026-11-26", "2026-12-10", true)).toBe("2026-12-10"));
  it("líquido = cobrado − comissão − despesas − Nota Fiscal", () => expect(liquidoVenda(v({ valor_cobrado: 500, comissao: 100, despesas: 50.5 }))).toBe(319.5));
  it("bruto do mês soma valor cobrado", () => {
    const t = totais([v({ valor_cobrado: 300, comissao: 50 }), v({ valor_cobrado: 200, despesas: 20 })]);
    expect(t.bruto).toBe(500); expect(t.liquido).toBe(400); expect(t.n).toBe(2);
  });
  it("futebol é ignorado na importação", () => expect(isFootballReservation({ provider: "matchday" })).toBe(true));
  it("CSV neutraliza fórmulas", () => expect(toCSV([v({ nome_pax: "=HACK" })])).toContain(`"'=HACK"`));
  it("formas de pagamento sem PayPal e sem Transferência", () => {
    expect(MODOS_PAGAMENTO).not.toContain("PayPal");
    expect(MODOS_PAGAMENTO).not.toContain("Transferência");
    expect(MODOS_PAGAMENTO).toEqual(["Pix", "Dinheiro", "Cartão de crédito", "Cartão de débito", "Stripe", "Outro"]);
  });
  it("Pix mostra a mensagem a partir de 18/01", () => expect(PIX_A_PARTIR).toBe("a partir de 18/01"));
});
