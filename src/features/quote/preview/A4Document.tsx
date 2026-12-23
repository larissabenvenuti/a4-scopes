"use client";

import { memo, useMemo, type Ref } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { formatDate } from "@/lib/format";
import { calculateTotals } from "../calculate";
import type { QuoteInput } from "../quote.schema";
import { useLogoDataUrl } from "../hooks/useLogoDataUrl";
import { ItemsTable } from "./ItemsTable";
import { TotalsBlock } from "./TotalsBlock";

interface A4DocumentProps {
  ref?: Ref<HTMLDivElement>;
}

export const A4Document = memo(function A4Document({ ref }: A4DocumentProps) {
  const { control } = useFormContext<QuoteInput>();
  const watched = useWatch({ control });

  const normalizedItems = useMemo(
    () =>
      (watched.items ?? []).map((item) => ({
        itemId: item?.itemId ?? "",
        description: item?.description ?? "",
        details: item?.details ?? "",
        quantity: item?.quantity ?? 0,
        unitPriceCents: item?.unitPriceCents ?? 0,
      })),
    [watched.items]
  );

  const normalizedTaxes = useMemo(
    () =>
      (watched.taxes ?? []).map((tax) => ({
        taxId: tax?.taxId ?? "",
        label: tax?.label ?? "",
        percent: tax?.percent ?? 0,
      })),
    [watched.taxes]
  );

  const discountMode = watched.discount?.mode ?? "percent";
  const discountPercent = watched.discount?.percent ?? 0;
  const discountAmountCents = watched.discount?.amountCents ?? 0;

  const totals = useMemo(
    () =>
      calculateTotals({
        items: normalizedItems,
        discount: {
          mode: discountMode,
          percent: discountPercent,
          amountCents: discountAmountCents,
        },
        taxes: normalizedTaxes,
      }),
    [
      normalizedItems,
      discountMode,
      discountPercent,
      discountAmountCents,
      normalizedTaxes,
    ]
  );

  const emitter = watched.emitter;
  const client = watched.client;
  const logoDataUrl = useLogoDataUrl(emitter?.logoId ?? null);

  return (
    <article
      ref={ref}
      className="print-sheet flex min-h-[1123px] w-[794px] flex-col bg-white text-zinc-900 print:min-h-0 print:w-full"
    >
      <div className="h-1.5 w-full bg-blue-700" />

      <div className="flex flex-1 flex-col p-[53px] print:p-0 print:pt-5">
        <header className="keep-together flex items-start justify-between gap-8 border-b border-zinc-200 pb-6">
          <div className="min-w-0 space-y-1">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt={`Logotipo de ${emitter?.name?.trim() || "emissor"}`}
                className="mb-3 max-h-14 max-w-[180px] object-contain object-left"
              />
            ) : null}
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 break-words">
              {emitter?.name?.trim() || "Empresa Exemplo"}
            </h1>
            {emitter?.document?.trim() ? (
              <p className="text-xs tabular-nums text-zinc-500">
                {emitter.document}
              </p>
            ) : null}
            <div className="pt-1 text-xs leading-relaxed text-zinc-600">
              {emitter?.email?.trim() ? <p>{emitter.email}</p> : null}
              {emitter?.phone?.trim() ? (
                <p className="tabular-nums">{emitter.phone}</p>
              ) : null}
              {emitter?.address?.trim() ? <p>{emitter.address}</p> : null}
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">
              Proposta Comercial
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-900">
              {watched.number?.trim() || "—"}
            </p>
            <dl className="mt-3 space-y-1 text-xs text-zinc-600">
              <div className="flex justify-end gap-2">
                <dt className="text-zinc-400">Emissão:</dt>
                <dd className="tabular-nums font-medium text-zinc-800">
                  {formatDate(watched.issueDate ?? "") || "—"}
                </dd>
              </div>
              <div className="flex justify-end gap-2">
                <dt className="text-zinc-400">Validade:</dt>
                <dd className="tabular-nums font-medium text-zinc-800">
                  {formatDate(watched.validUntil ?? "") || "—"}
                </dd>
              </div>
            </dl>
          </div>
        </header>

        <section className="keep-together mt-6 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Preparado para
          </p>
          <p className="mt-1 text-base font-semibold text-zinc-900 break-words">
            {client?.name?.trim() || "Cliente não informado"}
          </p>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-zinc-600">
            {client?.document?.trim() ? (
              <span className="tabular-nums">{client.document}</span>
            ) : null}
            {client?.email?.trim() ? <span>{client.email}</span> : null}
            {client?.phone?.trim() ? (
              <span className="tabular-nums">{client.phone}</span>
            ) : null}
          </div>
          {client?.address?.trim() ? (
            <p className="mt-0.5 text-xs text-zinc-600">{client.address}</p>
          ) : null}
        </section>

        <ItemsTable
          items={normalizedItems}
          itemTotalsCents={totals.itemTotalsCents}
        />

        <TotalsBlock
          totals={totals}
          discountMode={discountMode}
          discountPercent={discountPercent}
          taxPercents={normalizedTaxes.map((tax) => tax.percent)}
        />

        {watched.paymentTerms?.trim() || watched.notes?.trim() ? (
          <section className="keep-together mt-auto pt-10">
            <div className="grid grid-cols-1 gap-6 border-t border-zinc-200 pt-6 sm:grid-cols-2 print:grid-cols-2">
              {watched.paymentTerms?.trim() ? (
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Condições de pagamento
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-zinc-700">
                    {watched.paymentTerms}
                  </p>
                </div>
              ) : null}
              {watched.notes?.trim() ? (
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Observações
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-zinc-700">
                    {watched.notes}
                  </p>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
});