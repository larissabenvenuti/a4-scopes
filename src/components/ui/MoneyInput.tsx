"use client";

import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

interface MoneyInputProps<T extends FieldValues> {
  id: string;
  name: FieldPath<T>;
  control: Control<T>;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const decimalFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCentsPlain(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  return decimalFormatter.format(safe / 100);
}

function parseDigitsToCents(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return 0;
  const parsed = Number(digits);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

export function MoneyInput<T extends FieldValues>({
  id,
  name,
  control,
  placeholder = "0,00",
  disabled = false,
  className = "",
}: MoneyInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const numericValue =
          typeof field.value === "number" && Number.isFinite(field.value)
            ? field.value
            : 0;

        return (
          <div
            className={`flex h-[38px] items-center overflow-hidden rounded-lg border border-zinc-300 bg-white focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/15 ${className}`}
          >
            <span className="select-none border-r border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-500 leading-[36px]">
              R$
            </span>
            <input
              id={id}
              name={field.name}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              disabled={disabled}
              placeholder={placeholder}
              value={formatCentsPlain(numericValue)}
              onBlur={field.onBlur}
              ref={field.ref}
              onChange={(event) => {
                field.onChange(parseDigitsToCents(event.target.value));
              }}
              className="w-full bg-transparent px-2.5 text-right text-sm tabular-nums text-zinc-900 placeholder:text-zinc-400 focus:outline-none disabled:text-zinc-500"
            />
          </div>
        );
      }}
    />
  );
}