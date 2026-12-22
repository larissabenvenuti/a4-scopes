"use client";

import { useFormContext } from "react-hook-form";
import { Field, inputClassName } from "@/components/ui/Field";
import type { QuoteInput } from "../quote.schema";

export function ProposalMetaSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  return (
    <section className="flex flex-col gap-4 border-b border-zinc-200 pb-6">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Dados da proposta
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field
          label="Número"
          htmlFor="quote-number"
          error={errors.number?.message}
        >
          <input
            id="quote-number"
            type="text"
            placeholder="PROP-0001"
            className={`${inputClassName} tabular-nums`}
            {...register("number")}
          />
        </Field>

        <Field
          label="Emissão"
          htmlFor="quote-issue-date"
          error={errors.issueDate?.message}
        >
          <input
            id="quote-issue-date"
            type="date"
            className={`${inputClassName} tabular-nums`}
            {...register("issueDate")}
          />
        </Field>

        <Field
          label="Validade"
          htmlFor="quote-valid-until"
          error={errors.validUntil?.message}
        >
          <input
            id="quote-valid-until"
            type="date"
            className={`${inputClassName} tabular-nums`}
            {...register("validUntil")}
          />
        </Field>
      </div>
    </section>
  );
}