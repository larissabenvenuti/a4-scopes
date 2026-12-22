import { calculateTotals } from "@/features/quote/calculate";
import { createExampleQuote } from "@/features/quote/defaults";
import { quoteSchema, type Quote } from "@/features/quote/quote.schema";
import { formatBRL, formatDate } from "@/lib/format";

type CalcInput = Pick<Quote, "items" | "discount" | "taxes">;

const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, " ");

describe("calculateTotals", () => {
  it("calcula corretamente o caso de referência (2x R$ 1.500 + 1x R$ 800, -10%, +5% = R$ 3.591,00)", () => {
    const input: CalcInput = {
      items: [
        { itemId: "1", description: "Serviço de exemplo 1", quantity: 2, unitPriceCents: 150_000 },
        { itemId: "2", description: "Serviço de exemplo 2", quantity: 1, unitPriceCents: 80_000 },
      ],
      discount: { mode: "percent", percent: 10, amountCents: 0 },
      taxes: [{ taxId: "t1", label: "ISS", percent: 5 }],
    };

    const result = calculateTotals(input);

    expect(result.itemTotalsCents).toEqual([300_000, 80_000]);
    expect(result.subtotalCents).toBe(380_000);
    expect(result.discountCents).toBe(38_000);
    expect(result.taxableCents).toBe(342_000);
    expect(result.taxes).toEqual([{ label: "ISS", amountCents: 17_100 }]);
    expect(result.totalCents).toBe(359_100);
    expect(normalizeSpaces(formatBRL(result.totalCents))).toBe("R$ 3.591,00");
  });

  it("limita o desconto fixo ao subtotal para nunca gerar total negativo", () => {
    const input: CalcInput = {
      items: [{ itemId: "1", description: "Serviço de exemplo", quantity: 1, unitPriceCents: 50_000 }],
      discount: { mode: "fixed", percent: 0, amountCents: 99_000 },
      taxes: [{ taxId: "t1", label: "ISS", percent: 5 }],
    };

    const result = calculateTotals(input);

    expect(result.subtotalCents).toBe(50_000);
    expect(result.discountCents).toBe(50_000);
    expect(result.taxableCents).toBe(0);
    expect(result.taxes).toEqual([{ label: "ISS", amountCents: 0 }]);
    expect(result.totalCents).toBe(0);
  });

  it("trata campos vazios (NaN), Infinity e valores negativos sem quebrar o cálculo", () => {
    const input: CalcInput = {
      items: [
        { itemId: "1", description: "Item vazio", quantity: Number.NaN, unitPriceCents: Number.NaN },
        { itemId: "2", description: "Item negativo", quantity: -2, unitPriceCents: 10_000 },
        { itemId: "3", description: "Item válido", quantity: 1, unitPriceCents: 25_000 },
      ],
      discount: { mode: "percent", percent: Number.NaN, amountCents: Number.POSITIVE_INFINITY },
      taxes: [{ taxId: "t1", label: "Taxa", percent: Number.NaN }],
    };

    const result = calculateTotals(input);

    expect(result.itemTotalsCents).toEqual([0, 0, 25_000]);
    expect(result.subtotalCents).toBe(25_000);
    expect(result.discountCents).toBe(0);
    expect(result.totalCents).toBe(25_000);
  });

  it("arredonda corretamente quantidades fracionadas e percentuais quebrados mantendo inteiros em centavos", () => {
    const input: CalcInput = {
      items: [
        { itemId: "1", description: "Serviço de exemplo", quantity: 1.5, unitPriceCents: 13_333 },
      ],
      discount: { mode: "percent", percent: 33.33, amountCents: 0 },
      taxes: [
        { taxId: "t1", label: "ISS", percent: 2.5 },
        { taxId: "t2", label: "Taxa de exemplo", percent: 4.99 },
      ],
    };

    const result = calculateTotals(input);

    expect(result.subtotalCents).toBe(20_000);
    expect(result.discountCents).toBe(6_666);
    expect(result.taxableCents).toBe(13_334);
    expect(result.taxes).toEqual([
      { label: "ISS", amountCents: 333 },
      { label: "Taxa de exemplo", amountCents: 665 },
    ]);
    expect(result.totalCents).toBe(14_332);
    expect(Number.isInteger(result.totalCents)).toBe(true);
  });
});

describe("formatters", () => {
  it("formata moeda BRL corretamente a partir de centavos", () => {
    expect(normalizeSpaces(formatBRL(0))).toBe("R$ 0,00");
    expect(normalizeSpaces(formatBRL(123_456))).toBe("R$ 1.234,56");
  });

  it("formata data ISO sem deslocamento de fuso UTC", () => {
    expect(formatDate("2026-12-22")).toBe("22/12/2026");
    expect(formatDate("")).toBe("");
  });
});

describe("quoteSchema", () => {
  it("valida o orçamento de exemplo padrão", () => {
    const example = createExampleQuote(new Date(2026, 11, 22));
    const parsed = quoteSchema.safeParse(example);
    expect(parsed.success).toBe(true);
  });

  it("rejeita validade anterior à data de emissão", () => {
    const example = createExampleQuote(new Date(2026, 11, 22));
    const parsed = quoteSchema.safeParse({
      ...example,
      issueDate: "2026-12-22",
      validUntil: "2026-12-20",
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0].path).toEqual(["validUntil"]);
    }
  });
});