"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible } from "@/components/motion/Collapsible";
import { formatBRL } from "@/lib/format";
import type {
  CalculatorCosts,
  CostCategoryConfig,
  CostFieldKey,
} from "../calculator.types";
import { CurrencySliderField } from "./currencySliderField";

interface CostCategoryAccordionProps {
  category: CostCategoryConfig;
  costs: CalculatorCosts;
  subtotalCents: number;
  open: boolean;
  onToggle: () => void;
  onCostChange: (key: CostFieldKey, cents: number) => void;
}

export function CostCategoryAccordion({
  category,
  costs,
  subtotalCents,
  open,
  onToggle,
  onCostChange,
}: CostCategoryAccordionProps) {
  const activeCount = category.fields.filter(
    (field) => costs[field.key] > 0
  ).length;

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/50">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors duration-150 hover:bg-zinc-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-inset"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-900">
              {category.label}
            </span>
            {activeCount > 0 ? (
              <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-blue-700">
                {activeCount}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
            {category.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="text-xs font-semibold tabular-nums text-zinc-900">
            {formatBRL(subtotalCents)}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ease-fluid ${
              open ? "rotate-180" : "rotate-0"
            }`}
            strokeWidth={1.75}
          />
        </div>
      </button>

      <Collapsible open={open}>
        <div className="flex flex-col gap-4 border-t border-zinc-200/80 bg-white px-3.5 py-4 rounded-b-xl">
          {category.fields.map((field) => (
            <CurrencySliderField
              key={field.key}
              label={field.label}
              description={field.description}
              valueCents={costs[field.key]}
              onChange={(nextCents) => onCostChange(field.key, nextCents)}
              maxCents={field.maxCents}
              stepCents={field.stepCents}
              isAnnual={field.isAnnual}
            />
          ))}
        </div>
      </Collapsible>
    </div>
  );
}