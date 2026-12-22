import { formatBRL } from "@/lib/format";
import type { Totals } from "../calculate";

interface TotalsBlockProps {
  totals: Totals;
  discountMode: "percent" | "fixed";
  discountPercent: number;
  taxPercents: number[];
}

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

function formatPercent(value: number): string {
  return `${percentFormatter.format(Number.isFinite(value) ? Math.max(0, value) : 0)}%`;
}

export function TotalsBlock({
  totals,
  discountMode,
  discountPercent,
  taxPercents,
}: TotalsBlockProps) {
  return (
    <div className="keep-together mt-8 flex justify-end">
      <dl className="w-full max-w-[300px] space-y-2 text-sm">
        <div className="flex items-center justify-between gap-4 text-zinc-600">
          <dt>Subtotal</dt>
          <dd className="tabular-nums text-zinc-900">
            {formatBRL(totals.subtotalCents)}
          </dd>
        </div>

        {totals.discountCents > 0 ? (
          <div className="flex items-center justify-between gap-4 text-zinc-600">
            <dt>
              Desconto
              {discountMode === "percent"
                ? ` (${formatPercent(discountPercent)})`
                : ""}
            </dt>
            <dd className="tabular-nums text-zinc-900">
              - {formatBRL(totals.discountCents)}
            </dd>
          </div>
        ) : null}

        {totals.taxes.map((tax, index) => (
          <div
            key={`${tax.label}-${index}`}
            className="flex items-center justify-between gap-4 text-zinc-600"
          >
            <dt>
              {tax.label.trim() || "Imposto"} ({formatPercent(taxPercents[index] ?? 0)})
            </dt>
            <dd className="tabular-nums text-zinc-900">
              {formatBRL(tax.amountCents)}
            </dd>
          </div>
        ))}

        <div className="flex items-center justify-between gap-4 border-t border-zinc-900 pt-3">
          <dt className="text-sm font-semibold text-zinc-900">Total</dt>
          <dd className="text-lg font-bold tabular-nums text-blue-700">
            {formatBRL(totals.totalCents)}
          </dd>
        </div>
      </dl>
    </div>
  );
}