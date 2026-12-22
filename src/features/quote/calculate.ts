import type { Quote } from "./quote.schema";

export interface Totals {
  itemTotalsCents: number[];
  subtotalCents: number;
  discountCents: number;
  taxableCents: number;
  taxes: { label: string; amountCents: number }[];
  totalCents: number;
}

const safe = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function calculateTotals(
  q: Pick<Quote, "items" | "discount" | "taxes">
): Totals {
  const itemTotalsCents = q.items.map((item) =>
    Math.round(safe(item.quantity) * safe(item.unitPriceCents))
  );
  const subtotalCents = sum(itemTotalsCents);

  const rawDiscount =
    q.discount.mode === "percent"
      ? Math.round((subtotalCents * safe(q.discount.percent)) / 100)
      : safe(q.discount.amountCents);

  const discountCents = Math.min(rawDiscount, subtotalCents);
  const taxableCents = subtotalCents - discountCents;

  const taxes = q.taxes.map((tax) => ({
    label: tax.label,
    amountCents: Math.round((taxableCents * safe(tax.percent)) / 100),
  }));

  const totalCents = taxableCents + sum(taxes.map((tax) => tax.amountCents));

  return {
    itemTotalsCents,
    subtotalCents,
    discountCents,
    taxableCents,
    taxes,
    totalCents,
  };
}