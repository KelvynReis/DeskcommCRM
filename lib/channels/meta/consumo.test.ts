import { expect, it } from "vitest";
import { somarConsumo } from "./consumo";

const numero = "5511999998888";
const paga = { phone_number: numero, pricing_type: "REGULAR", volume: 3, cost: 0.24 };
const gratuita = { ...paga, pricing_type: "FREE_CUSTOMER_SERVICE", volume: 15, cost: 0 };
function relatorio(cost?: number) {
  return {
    currency: "BRL",
    pricing_analytics: { data: [{ data_points: [gratuita, { ...paga, cost }] }] },
  };
}
it("soma os valores já agregados, sem multiplicar pelo volume", () => {
  expect(somarConsumo(relatorio(0.24), numero)).toEqual({
    total: 18,
    pagas: 3,
    custo: 0.24,
    moeda: "BRL",
  });
});
it("preserva o volume sem inventar tarifa para conta de parceiro", () => {
  expect(somarConsumo(relatorio(), numero).custo).toBe(null);
});
it("recusa dados de outro número", () => {
  expect(() => somarConsumo(relatorio(0.24), "5511888887777")).toThrow();
});
it("recusa relatório ausente", () => {
  expect(() => somarConsumo({}, numero)).toThrow();
});
