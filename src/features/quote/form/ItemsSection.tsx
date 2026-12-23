"use client";

import { useEffect, type RefObject } from "react";
import { Plus } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { createEmptyItem } from "../defaults";
import type { QuoteInput, QuoteItem } from "../quote.schema";
import { ItemRow } from "./ItemRow";

interface ItemsSectionProps {
  addItemRef?: RefObject<((item?: QuoteItem) => void) | null>;
}

export function ItemsSection({ addItemRef }: ItemsSectionProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  useEffect(() => {
    if (!addItemRef) return;
    addItemRef.current = (item) => append(item ?? createEmptyItem());
    return () => {
      addItemRef.current = null;
    };
  }, [addItemRef, append]);

  const arrayError =
    typeof errors.items?.message === "string"
      ? errors.items.message
      : errors.items?.root?.message;

  return (
    <section className="flex flex-col gap-4 border-b border-zinc-200 pb-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Serviços e itens{" "}
          <span className="ml-1 tabular-nums text-zinc-400">
            ({fields.length})
          </span>
        </h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => append(createEmptyItem())}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
          Adicionar serviço
        </Button>
      </div>

      {arrayError ? (
        <p role="alert" className="text-xs text-red-700">
          {arrayError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        {fields.map((field, index) => (
          <ItemRow
            key={field.id}
            index={index}
            canRemove={fields.length > 1}
            onRemove={remove}
          />
        ))}
      </div>
    </section>
  );
}