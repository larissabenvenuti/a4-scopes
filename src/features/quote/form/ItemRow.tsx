"use client";

import { memo } from "react";
import { Trash2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Field, inputClassName } from "@/components/ui/Field";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { formatBRL } from "@/lib/format";
import type { QuoteInput } from "../quote.schema";

interface ItemRowProps {
  index: number;
  canRemove: boolean;
  onRemove: (index: number) => void;
}

export const ItemRow = memo(function ItemRow({
  index,
  canRemove,
  onRemove,
}: ItemRowProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  const item = useWatch({
    control,
    name: `items.${index}`,
  });

  const safeQuantity =
    typeof item?.quantity === "number" && Number.isFinite(item.quantity)
      ? Math.max(0, item.quantity)
      : 0;
  const safePrice =
    typeof item?.unitPriceCents === "number" &&
    Number.isFinite(item.unitPriceCents)
      ? Math.max(0, item.unitPriceCents)
      : 0;
  const lineTotalCents = Math.round(safeQuantity * safePrice);

  const itemErrors = errors.items?.[index];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium tabular-nums text-zinc-500">
          Serviço {index + 1}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tabular-nums text-zinc-900">
            {formatBRL(lineTotalCents)}
          </span>
          <Button
            variant="danger"
            size="sm"
            disabled={!canRemove}
            aria-label={`Remover serviço ${index + 1}`}
            onClick={() => onRemove(index)}
            className="h-7 w-7 px-0"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      <Field
        label="Descrição"
        htmlFor={`item-desc-${index}`}
        error={itemErrors?.description?.message}
      >
        <input
          id={`item-desc-${index}`}
          type="text"
          placeholder="Descrição do serviço"
          className={inputClassName}
          {...register(`items.${index}.description`)}
        />
      </Field>

      <div className="grid grid-cols-[100px_1fr] gap-3">
        <Field
          label="Quantidade"
          htmlFor={`item-qty-${index}`}
          error={itemErrors?.quantity?.message}
        >
          <input
            id={`item-qty-${index}`}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            className={`${inputClassName} tabular-nums text-right`}
            {...register(`items.${index}.quantity`, { valueAsNumber: true })}
          />
        </Field>

        <Field
          label="Valor unitário"
          htmlFor={`item-price-${index}`}
          error={itemErrors?.unitPriceCents?.message}
        >
          <MoneyInput
            id={`item-price-${index}`}
            name={`items.${index}.unitPriceCents`}
            control={control}
          />
        </Field>
      </div>
    </div>
  );
});