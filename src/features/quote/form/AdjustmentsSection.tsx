"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Collapsible } from "@/components/motion/Collapsible";
import { Button } from "@/components/ui/Button";
import {
  Field,
  inputClassName,
  textareaClassName,
} from "@/components/ui/Field";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { Tabs, type TabOption } from "@/components/ui/Tabs";
import { createId } from "../defaults";
import type { QuoteInput } from "../quote.schema";

type DiscountMode = "percent" | "fixed";

const discountModeOptions: readonly TabOption<DiscountMode>[] = [
  { value: "percent", label: "Percentual (%)" },
  { value: "fixed", label: "Valor fixo (R$)" },
];

export function AdjustmentsSection() {
  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  const discountMode =
    useWatch({ control, name: "discount.mode" }) ?? "percent";
  const discountPercent = useWatch({ control, name: "discount.percent" }) ?? 0;
  const discountAmountCents =
    useWatch({ control, name: "discount.amountCents" }) ?? 0;

  const hasDiscountValue =
    (Number.isFinite(discountPercent) && discountPercent > 0) ||
    (Number.isFinite(discountAmountCents) && discountAmountCents > 0);

  const [discountExpanded, setDiscountExpanded] = useState(
    () => hasDiscountValue,
  );
  const isDiscountOpen = discountExpanded || hasDiscountValue;

  const {
    fields: taxFields,
    append: appendTax,
    remove: removeTax,
  } = useFieldArray({
    control,
    name: "taxes",
  });

  const handleRemoveDiscount = () => {
    setValue("discount.percent", 0, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("discount.amountCents", 0, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("discount.mode", "percent", { shouldDirty: true });
    setDiscountExpanded(false);
  };

  return (
    <section className="flex flex-col gap-5 pb-8">
      <div className="flex flex-col gap-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Desconto e impostos
        </h2>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-700">Desconto</span>
            {isDiscountOpen ? (
              <Button
                variant="danger"
                size="sm"
                aria-label="Remover desconto"
                onClick={handleRemoveDiscount}
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                Remover
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDiscountExpanded(true)}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                Adicionar desconto
              </Button>
            )}
          </div>

          {!isDiscountOpen ? (
            <p className="text-xs text-zinc-500">Nenhum desconto aplicado.</p>
          ) : null}

          <Collapsible open={isDiscountOpen}>
            <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-700">
                  Tipo de desconto
                </span>
                <Tabs
                  options={discountModeOptions}
                  value={discountMode}
                  onChange={(mode) =>
                    setValue("discount.mode", mode, { shouldDirty: true })
                  }
                  ariaLabel="Tipo de desconto"
                />
              </div>

              {discountMode === "percent" ? (
                <Field
                  label="Percentual de desconto (%)"
                  htmlFor="discount-percent"
                  error={errors.discount?.percent?.message}
                >
                  <input
                    id="discount-percent"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    inputMode="decimal"
                    tabIndex={isDiscountOpen ? undefined : -1}
                    className={`${inputClassName} tabular-nums text-right`}
                    {...register("discount.percent", { valueAsNumber: true })}
                  />
                </Field>
              ) : (
                <Field
                  label="Valor do desconto"
                  htmlFor="discount-amount"
                  error={errors.discount?.amountCents?.message}
                >
                  <MoneyInput
                    id="discount-amount"
                    name="discount.amountCents"
                    control={control}
                    disabled={!isDiscountOpen}
                  />
                </Field>
              )}
            </div>
          </Collapsible>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-700">
              Impostos e taxas
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                appendTax({ taxId: createId("tax"), label: "", percent: 0 })
              }
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Adicionar imposto
            </Button>
          </div>

          {taxFields.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum imposto adicionado.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {taxFields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-[1fr_92px_32px] items-start gap-2"
                >
                  <Field
                    label={`Imposto ${index + 1}`}
                    htmlFor={`tax-label-${index}`}
                    error={errors.taxes?.[index]?.label?.message}
                  >
                    <input
                      id={`tax-label-${index}`}
                      type="text"
                      placeholder="Ex.: ISS"
                      className={inputClassName}
                      {...register(`taxes.${index}.label`)}
                    />
                  </Field>

                  <Field
                    label="Alíquota (%)"
                    htmlFor={`tax-percent-${index}`}
                    error={errors.taxes?.[index]?.percent?.message}
                  >
                    <input
                      id={`tax-percent-${index}`}
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      inputMode="decimal"
                      className={`${inputClassName} tabular-nums text-right`}
                      {...register(`taxes.${index}.percent`, {
                        valueAsNumber: true,
                      })}
                    />
                  </Field>

                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Remover imposto ${index + 1}`}
                    onClick={() => removeTax(index)}
                    className="mt-[22px] h-[38px] w-8 px-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Condições e observações
        </h2>

        <Field
          label="Condições de pagamento"
          htmlFor="payment-terms"
          error={errors.paymentTerms?.message}
        >
          <textarea
            id="payment-terms"
            placeholder="Ex.: 50% na aprovação e 50% na entrega."
            className={textareaClassName}
            {...register("paymentTerms")}
          />
        </Field>

        <Field
          label="Observações"
          htmlFor="quote-notes"
          error={errors.notes?.message}
        >
          <textarea
            id="quote-notes"
            placeholder="Prazos, entregáveis ou notas adicionais."
            className={textareaClassName}
            {...register("notes")}
          />
        </Field>
      </div>
    </section>
  );
}
