import type { QuoteInput, QuoteItem } from "./quote.schema";

function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(base: Date, days: number): Date {
  const result = new Date(base);
  result.setDate(result.getDate() + days);
  return result;
}

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyItem(): QuoteItem {
  return {
    itemId: createId("item"),
    description: "",
    quantity: 1,
    unitPriceCents: 0,
  };
}

export function createExampleQuote(referenceDate = new Date()): QuoteInput {
  return {
    number: "PROP-0001",
    issueDate: toLocalIsoDate(referenceDate),
    validUntil: toLocalIsoDate(addDays(referenceDate, 15)),
    emitter: {
      name: "Empresa Exemplo",
      document: "00.000.000/0001-00",
      email: "contato@exemplo.com",
      phone: "(00) 00000-0000",
      address: "Rua Exemplo, 100 - Cidade, UF",
      logoId: null,
    },
    client: {
      name: "Cliente Exemplo",
      document: "",
      email: "cliente@exemplo.com",
      phone: "(00) 00000-0001",
      address: "Avenida Exemplo, 200 - Cidade, UF",
    },
    items: [
      {
        itemId: createId("item"),
        description: "Serviço de exemplo 1",
        quantity: 2,
        unitPriceCents: 150_000,
      },
      {
        itemId: createId("item"),
        description: "Serviço de exemplo 2",
        quantity: 1,
        unitPriceCents: 80_000,
      },
    ],
    discount: {
      mode: "percent",
      percent: 10,
      amountCents: 0,
    },
    taxes: [
      {
        taxId: createId("tax"),
        label: "ISS",
        percent: 5,
      },
    ],
    paymentTerms: "50% na aprovação e 50% na entrega.",
    notes: "Observação de exemplo sobre prazo e condições.",
  };
}