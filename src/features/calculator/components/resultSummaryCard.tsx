"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, inputClassName } from "@/components/ui/Field";
import { formatBRL } from "@/lib/format";
import type { CalculatorResult } from "../calculator.types";

interface ResultSummaryCardProps {
  result: CalculatorResult;
  onApplyToQuote: (payload: {
    description: string;
    hours: number;
    unitPriceCents: number;
  }) => void;
}

const hoursFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

export function ResultSummaryCard({
  result,
  onApplyToQuote,
}: ResultSummaryCardProps) {
  const [serviceDescription, setServiceDescription] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("1");

  const parsedHours = Number(estimatedHours.replace(",", "."));
  const safeHours =
    Number.isFinite(parsedHours) && parsedHours > 0 ? parsedHours : 0;
  const projectEstimateCents = Math.round(result.hourlyRateCents * safeHours);

  const handleApply = () => {
    if (!result.isReady || safeHours <= 0) return;
    onApplyToQuote({
      description: serviceDescription.trim() || "Serviço calculado",
      hours: safeHours,
      unitPriceCents: result.hourlyRateCents,
    });
    setServiceDescription("");
    setEstimatedHours("1");
  };

  return (
    <aside
      aria-label="Resultado do cálculo"
      className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm"
    >
      <div className="h-1 w-full bg-blue-700" />

      <div className="flex flex-col gap-5 p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Valor/hora sugerido
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span
              data-testid="hourly-rate-value"
              className="text-3xl font-bold tracking-tight tabular-nums text-zinc-900"
            >
              {formatBRL(result.hourlyRateCents)}
            </span>
            <span className="text-xs font-medium text-zinc-400">/hora</span>
          </div>

          {!result.isReady ? (
            <p className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] leading-relaxed text-zinc-600">
              Informe sua meta líquida ou custos e defina as horas faturáveis
              por semana para calcular o valor base.
            </p>
          ) : null}
        </div>

        <dl className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
              Faturamento/mês
            </dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-900">
              {formatBRL(result.requiredMonthlyRevenueCents)}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
              Horas efetivas/mês
            </dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-900">
              {hoursFormatter.format(result.effectiveMonthlyHours)} h
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
              Diária ref. (8h)
            </dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-900">
              {formatBRL(result.dailyRateCents)}
            </dd>
          </div>

          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5">
            <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
              Reserva férias/mês
            </dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums text-zinc-900">
              {formatBRL(result.vacationMonthlyReserveCents)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Composição do valor
            </p>
            <span className="text-[11px] tabular-nums text-zinc-400">
              por hora · mês · %
            </span>
          </div>

          <div
            aria-hidden="true"
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100"
          >
            {result.requiredMonthlyRevenueCents > 0
              ? result.breakdown.map((segment) =>
                  segment.rawPercent > 0 ? (
                    <div
                      key={segment.key}
                      style={{ width: `${segment.rawPercent}%` }}
                      className={`${segment.colorClass} h-full transition-[width] duration-300 ease-fluid`}
                    />
                  ) : null
                )
              : null}
          </div>

          <ul className="space-y-2 text-xs">
            {result.breakdown.map((segment) => (
              <li
                key={segment.key}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rounded-full ${segment.colorClass}`}
                  />
                  <span className="truncate text-zinc-700">
                    {segment.label}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                  <span className="font-semibold text-zinc-900">
                    {formatBRL(segment.perHourCents)}
                  </span>
                  <span className="text-zinc-300">·</span>
                  <span className="text-[11px] text-zinc-500">
                    {segment.percent}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Inserir na proposta
          </p>

          <Field
            label="Descrição do serviço"
            htmlFor="calculator-service-description"
          >
            <input
              id="calculator-service-description"
              type="text"
              placeholder="Ex.: Valor/hora calculado para desenvolvimento web"
              value={serviceDescription}
              onChange={(event) => setServiceDescription(event.target.value)}
              className={inputClassName}
            />
          </Field>

          <div className="grid grid-cols-[110px_1fr] items-end gap-2.5">
            <Field label="Horas estimadas" htmlFor="calculator-service-hours">
              <input
                id="calculator-service-hours"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={estimatedHours}
                onChange={(event) => setEstimatedHours(event.target.value)}
                className={`${inputClassName} tabular-nums text-right`}
              />
            </Field>

            <div className="flex h-[38px] items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3">
              <span className="text-[11px] text-zinc-500">Total</span>
              <span className="text-xs font-semibold tabular-nums text-zinc-900">
                {formatBRL(projectEstimateCents)}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            disabled={!result.isReady || safeHours <= 0}
            onClick={handleApply}
            className="w-full"
          >
            Inserir no orçamento
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>

          <p className="text-[11px] leading-relaxed text-zinc-500">
            O valor/hora já considera os custos e impostos acima; evite repetir
            a mesma alíquota na seção de impostos da proposta.
          </p>
        </div>

        <p className="border-t border-zinc-100 pt-3 text-[11px] leading-relaxed text-zinc-400">
          Estimativa de referência com base nos valores informados. Alíquotas
          efetivas variam conforme regime e enquadramento; confirme com um
          contador.
        </p>
      </div>
    </aside>
  );
}