"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";

interface RangeSliderFieldProps {
  label: string;
  description?: string;
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max: number;
  step: number;
  unitLabel: string;
  formatValue?: (value: number) => string;
}

const sliderClassName =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-700 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:ease-spring [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:scale-95 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-blue-700 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-sm";

function roundToStep(value: number, step: number): number {
  const factor = step < 1 ? Math.round(1 / step) : 1;
  return Math.round(value * factor) / factor;
}

export function RangeSliderField({
  label,
  description,
  value,
  onChange,
  min = 0,
  max,
  step,
  unitLabel,
  formatValue,
}: RangeSliderFieldProps) {
  const inputId = useId();
  const clamped = Math.min(max, Math.max(min, value));
  const fillPercent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-zinc-800"
          >
            {label}
          </label>
          {description ? (
            <p className="mt-0.5 text-[11px] text-zinc-500">{description}</p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-zinc-900">
          {formatValue ? formatValue(clamped) : `${clamped}${unitLabel}`}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label={`Diminuir ${label}`}
          disabled={clamped <= min}
          onClick={() => onChange(Math.max(min, roundToStep(clamped - step, step)))}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-[background-color,transform] duration-150 ease-spring hover:bg-zinc-50 hover:text-zinc-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>

        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clamped}
          onChange={(event) => onChange(Number(event.target.value))}
          style={{
            background: `linear-gradient(to right, #1d4ed8 0%, #1d4ed8 ${fillPercent}%, #e4e4e7 ${fillPercent}%, #e4e4e7 100%)`,
          }}
          className={sliderClassName}
        />

        <button
          type="button"
          aria-label={`Aumentar ${label}`}
          disabled={clamped >= max}
          onClick={() => onChange(Math.min(max, roundToStep(clamped + step, step)))}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-[background-color,transform] duration-150 ease-spring hover:bg-zinc-50 hover:text-zinc-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}