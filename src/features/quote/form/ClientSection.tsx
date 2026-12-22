"use client";

import { useFormContext } from "react-hook-form";
import { Field, inputClassName } from "@/components/ui/Field";
import type { QuoteInput } from "../quote.schema";

export function ClientSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  return (
    <section className="flex flex-col gap-4 border-b border-zinc-200 pb-6">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Cliente
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          label="Nome ou razão social"
          htmlFor="client-name"
          error={errors.client?.name?.message}
          className="sm:col-span-2"
        >
          <input
            id="client-name"
            type="text"
            placeholder="Cliente Exemplo"
            className={inputClassName}
            {...register("client.name")}
          />
        </Field>

        <Field
          label="CPF ou CNPJ"
          htmlFor="client-document"
          error={errors.client?.document?.message}
        >
          <input
            id="client-document"
            type="text"
            placeholder="000.000.000-00"
            className={`${inputClassName} tabular-nums`}
            {...register("client.document")}
          />
        </Field>

        <Field
          label="Telefone"
          htmlFor="client-phone"
          error={errors.client?.phone?.message}
        >
          <input
            id="client-phone"
            type="tel"
            placeholder="(00) 00000-0001"
            className={`${inputClassName} tabular-nums`}
            {...register("client.phone")}
          />
        </Field>

        <Field
          label="E-mail"
          htmlFor="client-email"
          error={errors.client?.email?.message}
          className="sm:col-span-2"
        >
          <input
            id="client-email"
            type="email"
            placeholder="cliente@exemplo.com"
            className={inputClassName}
            {...register("client.email")}
          />
        </Field>

        <Field
          label="Endereço"
          htmlFor="client-address"
          error={errors.client?.address?.message}
          className="sm:col-span-2"
        >
          <input
            id="client-address"
            type="text"
            placeholder="Avenida Exemplo, 200 - Cidade, UF"
            className={inputClassName}
            {...register("client.address")}
          />
        </Field>
      </div>
    </section>
  );
}