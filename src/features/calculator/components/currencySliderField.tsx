"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";
import { formatBRL } from "@/lib/format";

interface CurrencySliderFieldProps {
  label: string;
  description?: string;
  valueCents: number;
  onChange: (nextCents: number) => void;
  maxCents: number;
  stepCents: number;
  presetsCents?: readonly number[];
  isAnnual?: boolean;
  hero?: boolean;
}

const decimalFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPlainCents(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  return decimalFormatter.format(safe / 100);
}

function parseDigitsToCents(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number(digits);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

const sliderClassName =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-700 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:ease-spring [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:scale-95 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-blue-700 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-sm";

export function CurrencySliderField({
  label,
  description,
  valueCents,
  onChange,
  maxCents,
  stepCents,
  presetsCents,
  isAnnual = false,
  hero = false,
}: CurrencySliderFieldProps) {
  const inputId = useId();
  const sliderValue = Math.min(valueCents, maxCents);
  const fillPercent = maxCents > 0 ? (sliderValue / maxCents) * 100 : 0;
  const monthlyEquivalent = isAnnual ? Math.round(valueCents / 12) : 0;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <label
            htmlFor={inputId}
            className={`block font-medium text-zinc-800 ${
              hero ? "text-sm" : "text-xs"
            }`}
          >
            {label}
          </label>
          {description ? (
            <p className="mt-0.5 text-[11px] text-zinc-500">
              {description}
              {isAnnual && valueCents > 0
                ? ` · ${formatBRL(monthlyEquivalent)}/mês`
                : ""}
            </p>
          ) : null}
        </div>

        <div
          className={`flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/15 ${
            hero ? "h-10 w-44" : "h-8 w-36"
          }`}
        >
          <span className="select-none border-r border-zinc-200 bg-zinc-50 px-2 text-[11px] font-medium text-zinc-500 leading-[38px]">
            R$
          </span>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={formatPlainCents(valueCents)}
            onChange={(event) => onChange(parseDigitsToCents(event.target.value))}
            className={`w-full bg-transparent px-2.5 text-right tabular-nums text-zinc-900 focus:outline-none ${
              hero ? "text-base font-semibold" : "text-xs font-medium"
            }`}
          />
          {isAnnual ? (
            <span className="select-none pr-2 text-[10px] font-medium text-zinc-400">
              /ano
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label={`Diminuir ${label}`}
          disabled={valueCents <= 0}
          onClick={() => onChange(Math.max(0, valueCents - stepCents))}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-[background-color,transform] duration-150 ease-spring hover:bg-zinc-50 hover:text-zinc-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>

        <input
          type="range"
          min={0}
          max={maxCents}
          step={stepCents}
          value={sliderValue}
          aria-label={`Ajustar ${label}`}
          onChange={(event) => onChange(Number(event.target.value))}
          style={{
            background: `linear-gradient(to right, #1d4ed8 0%, #1d4ed8 ${fillPercent}%, #e4e4e7 ${fillPercent}%, #e4e4e7 100%)`,
          }}
          className={sliderClassName}
        />

        <button
          type="button"
          aria-label={`Aumentar ${label}`}
          onClick={() => onChange(valueCents + stepCents)}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-[background-color,transform] duration-150 ease-spring hover:bg-zinc-50 hover:text-zinc-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {presetsCents && presetsCents.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {presetsCents.map((preset) => {
            const isActive = valueCents === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 ease-spring active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100"
                }`}
              >
                {formatBRL(preset)}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}