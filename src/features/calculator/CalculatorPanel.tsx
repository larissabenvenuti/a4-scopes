"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Tabs, type TabOption } from "@/components/ui/Tabs";
import { formatBRL } from "@/lib/format";
import { calculateHourlyRate } from "./calculateHourlyRate";
import {
  COST_CATEGORIES,
  NET_GOAL_PRESETS_CENTS,
  createZeroedCalculatorInput,
  type CostCategoryKey,
  type CostFieldKey,
  type TaxRegime,
} from "./calculator.types";
import { CostCategoryAccordion } from "./components/costCategoryAccordion";
import { CurrencySliderField } from "./components/currencySliderField";
import { RangeSliderField } from "./components/rangeSliderField";
import { ResultSummaryCard } from "./components/resultSummaryCard";

interface CalculatorPanelProps {
  onApplyItem: (payload: {
    description: string;
    hours: number;
    unitPriceCents: number;
  }) => void;
}

const taxRegimeOptions: readonly TabOption<TaxRegime>[] = [
  { value: "cpf", label: "Autônomo (CPF)" },
  { value: "cnpj", label: "Empresa (CNPJ)" },
];

const hoursFormatter = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
});

function StepBadge({ step }: { step: string }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-[11px] font-semibold tabular-nums text-zinc-600">
      {step}
    </span>
  );
}

export function CalculatorPanel({ onApplyItem }: CalculatorPanelProps) {
  const [input, setInput] = useState(createZeroedCalculatorInput);
  const [openCategories, setOpenCategories] = useState<
    Record<CostCategoryKey, boolean>
  >({
    structure: false,
    toolsAndGrowth: false,
    marketingAndSupport: false,
  });

  const result = useMemo(() => calculateHourlyRate(input), [input]);

  const isZeroed =
    input.desiredNetMonthlyCents === 0 &&
    input.billableHoursPerWeek === 0 &&
    input.nonBillablePercent === 0 &&
    input.vacationWeeksPerYear === 0 &&
    input.taxPercent === 0 &&
    result.totalCostsMonthlyCents === 0;

  const handleCostChange = (key: CostFieldKey, cents: number) => {
    setInput((current) => ({
      ...current,
      costs: {
        ...current.costs,
        [key]: cents,
      },
    }));
  };

  const toggleCategory = (key: CostCategoryKey) => {
    setOpenCategories((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const getCategorySubtotal = (key: CostCategoryKey): number => {
    if (key === "structure") return result.structureMonthlyCents;
    if (key === "toolsAndGrowth") return result.toolsMonthlyCents;
    return result.marketingMonthlyCents;
  };

  return (
    <div className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-700">
              Calculadora de preço/hora
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-zinc-900">
              Descubra quanto cobrar por hora
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Os campos iniciam zerados. Preencha sua meta, disponibilidade,
              impostos e custos mensais para calcular o valor base e inserir
              direto na proposta.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={isZeroed}
            onClick={() => setInput(createZeroedCalculatorInput())}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Zerar tudo
          </Button>
        </header>

        <div className="grid grid-cols-1 gap-6 @[780px]:grid-cols-[minmax(0,1fr)_320px] @[780px]:items-start @[900px]:grid-cols-[minmax(0,1fr)_350px]">
          <div className="flex flex-col gap-4">
            <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <StepBadge step="01" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Meta de renda líquida mensal
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Quanto você quer receber livre por mês, após custos e
                    impostos.
                  </p>
                </div>
              </div>

              <CurrencySliderField
                label="Valor líquido desejado"
                valueCents={input.desiredNetMonthlyCents}
                onChange={(desiredNetMonthlyCents) =>
                  setInput((current) => ({
                    ...current,
                    desiredNetMonthlyCents,
                  }))
                }
                maxCents={2_500_000}
                stepCents={25_000}
                presetsCents={NET_GOAL_PRESETS_CENTS}
                hero
              />
            </section>

            <section className="flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <StepBadge step="02" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Capacidade produtiva e pausas
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Considere apenas as horas que realmente viram faturamento.
                  </p>
                </div>
              </div>

              <RangeSliderField
                label="Horas faturáveis por semana"
                description="Tempo dedicado diretamente a projetos cobrados"
                value={input.billableHoursPerWeek}
                onChange={(billableHoursPerWeek) =>
                  setInput((current) => ({ ...current, billableHoursPerWeek }))
                }
                max={60}
                step={1}
                unitLabel=" h/sem"
              />

              <RangeSliderField
                label="Imprevistos e horas não faturáveis"
                description="Reuniões, prospecção, retrabalho ou cancelamentos"
                value={input.nonBillablePercent}
                onChange={(nonBillablePercent) =>
                  setInput((current) => ({ ...current, nonBillablePercent }))
                }
                max={50}
                step={5}
                unitLabel="%"
              />

              <RangeSliderField
                label="Semanas de férias por ano"
                description="Pausas distribuídas no cálculo do valor/hora"
                value={input.vacationWeeksPerYear}
                onChange={(vacationWeeksPerYear) =>
                  setInput((current) => ({ ...current, vacationWeeksPerYear }))
                }
                max={12}
                step={1}
                unitLabel=" sem"
                formatValue={(weeks) =>
                  weeks === 1 ? "1 semana" : `${weeks} semanas`
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-xs">
                <span className="text-zinc-600">
                  Média mensal de{" "}
                  <strong className="font-semibold tabular-nums text-zinc-900">
                    {hoursFormatter.format(result.effectiveMonthlyHours)} h
                  </strong>{" "}
                  faturáveis
                </span>
                {input.vacationWeeksPerYear > 0 ? (
                  <span className="tabular-nums text-zinc-500">
                    Reserva férias:{" "}
                    <strong className="font-semibold text-zinc-800">
                      {formatBRL(result.vacationMonthlyReserveCents)}/mês
                    </strong>
                  </span>
                ) : null}
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <StepBadge step="03" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    Impostos sobre o faturamento
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Informe a alíquota efetiva do seu regime (valor estimado por
                    você).
                  </p>
                </div>
              </div>

              <Tabs
                options={taxRegimeOptions}
                value={input.taxRegime}
                onChange={(taxRegime) =>
                  setInput((current) => ({ ...current, taxRegime }))
                }
                ariaLabel="Regime tributário de referência"
              />

              <RangeSliderField
                label="Alíquota efetiva"
                description={
                  input.taxRegime === "cpf"
                    ? "Ex.: soma estimada de IR e contribuição previdenciária"
                    : "Ex.: guia mensal do regime empresarial escolhido"
                }
                value={input.taxPercent}
                onChange={(taxPercent) =>
                  setInput((current) => ({ ...current, taxPercent }))
                }
                max={50}
                step={0.5}
                unitLabel="%"
                formatValue={(percent) =>
                  `${percent.toLocaleString("pt-BR", {
                    maximumFractionDigits: 1,
                  })}%`
                }
              />

              <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-xs">
                <span className="text-zinc-600">Impostos estimados por mês</span>
                <span className="font-semibold tabular-nums text-zinc-900">
                  {formatBRL(result.taxMonthlyCents)}
                </span>
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <StepBadge step="04" />
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Custos fixos mensais
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Expanda apenas as categorias que fazem parte da sua
                      operação.
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-zinc-900">
                  {formatBRL(result.totalCostsMonthlyCents)}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {COST_CATEGORIES.map((category) => (
                  <CostCategoryAccordion
                    key={category.key}
                    category={category}
                    costs={input.costs}
                    subtotalCents={getCategorySubtotal(category.key)}
                    open={openCategories[category.key]}
                    onToggle={() => toggleCategory(category.key)}
                    onCostChange={handleCostChange}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="@[780px]:sticky @[780px]:top-0">
            <ResultSummaryCard
              result={result}
              onApplyToQuote={onApplyItem}
            />
          </div>
        </div>
      </div>
    </div>
  );
}