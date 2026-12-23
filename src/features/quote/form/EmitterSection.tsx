"use client";

import { useFormContext } from "react-hook-form";
import { Field, inputClassName } from "@/components/ui/Field";
import type { QuoteInput } from "../quote.schema";
import { LogoUpload } from "./LogoUpload";

export function EmitterSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<QuoteInput>();

  return (
    <section className="flex flex-col gap-4 border-b border-zinc-200 pb-6">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Seus dados (emissor)
      </h2>

      <LogoUpload />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          label="Nome ou razão social"
          htmlFor="emitter-name"
          error={errors.emitter?.name?.message}
          className="sm:col-span-2"
        >
          <input
            id="emitter-name"
            type="text"
            placeholder="Empresa Exemplo"
            className={inputClassName}
            {...register("emitter.name")}
          />
        </Field>

        <Field
          label="CPF ou CNPJ"
          htmlFor="emitter-document"
          error={errors.emitter?.document?.message}
        >
          <input
            id="emitter-document"
            type="text"
            placeholder="00.000.000/0001-00"
            className={`${inputClassName} tabular-nums`}
            {...register("emitter.document")}
          />
        </Field>

        <Field
          label="Telefone"
          htmlFor="emitter-phone"
          error={errors.emitter?.phone?.message}
        >
          <input
            id="emitter-phone"
            type="tel"
            placeholder="(00) 00000-0000"
            className={`${inputClassName} tabular-nums`}
            {...register("emitter.phone")}
          />
        </Field>

        <Field
          label="E-mail"
          htmlFor="emitter-email"
          error={errors.emitter?.email?.message}
          className="sm:col-span-2"
        >
          <input
            id="emitter-email"
            type="email"
            placeholder="contato@exemplo.com"
            className={inputClassName}
            {...register("emitter.email")}
          />
        </Field>

        <Field
          label="Endereço"
          htmlFor="emitter-address"
          error={errors.emitter?.address?.message}
          className="sm:col-span-2"
        >
          <input
            id="emitter-address"
            type="text"
            placeholder="Rua Exemplo, 100 - Cidade, UF"
            className={inputClassName}
            {...register("emitter.address")}
          />
        </Field>
      </div>
    </section>
  );
}