"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Printer, Sparkles } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import { SplitScreen } from "@/components/layout/SplitScreen";
import { Toolbar } from "@/components/layout/Toolbar";
import { Button } from "@/components/ui/Button";
import { createExampleQuote } from "./defaults";
import { AdjustmentsSection } from "./form/AdjustmentsSection";
import { ClientSection } from "./form/ClientSection";
import { EmitterSection } from "./form/EmitterSection";
import { ItemsSection } from "./form/ItemsSection";
import { ProposalMetaSection } from "./form/ProposalMetaSection";
import { PreviewPane } from "./preview/PreviewPane";
import { quoteSchema, type Quote, type QuoteInput } from "./quote.schema";

const initialQuote: QuoteInput = {
  number: "PROP-0001",
  issueDate: "",
  validUntil: "",
  emitter: {
    name: "Empresa Exemplo",
    document: "00.000.000/0001-00",
    email: "contato@exemplo.com",
    phone: "(00) 00000-0000",
    address: "Rua Exemplo, 100 - Cidade, UF",
    logoId: null,
  },
  client: {
    name: "Cliente Exemplo",
    document: "",
    email: "cliente@exemplo.com",
    phone: "(00) 00000-0001",
    address: "Avenida Exemplo, 200 - Cidade, UF",
  },
  items: [
    {
      itemId: "example-item-1",
      description: "Serviço de exemplo 1",
      quantity: 2,
      unitPriceCents: 150_000,
    },
    {
      itemId: "example-item-2",
      description: "Serviço de exemplo 2",
      quantity: 1,
      unitPriceCents: 80_000,
    },
  ],
  discount: {
    mode: "percent",
    percent: 10,
    amountCents: 0,
  },
  taxes: [
    {
      taxId: "example-tax-1",
      label: "ISS",
      percent: 5,
    },
  ],
  paymentTerms: "50% na aprovação e 50% na entrega.",
  notes: "Observação de exemplo sobre prazo e condições.",
};

function ToolbarQuoteNumber() {
  const { control } = useFormContext<QuoteInput>();
  const number = useWatch({ control, name: "number" });
  return (
    <span className="truncate text-xs font-medium tabular-nums text-zinc-500">
      {number?.trim() || "Rascunho"}
    </span>
  );
}

function PromptsPlaceholder() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex max-w-sm flex-col items-center gap-3 rounded-xl border border-zinc-200 bg-white p-6 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
          <Sparkles className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h2 className="text-sm font-semibold text-zinc-900">
          Assistente de prompts
        </h2>
        <p className="text-xs leading-relaxed text-zinc-500">
          Geração de prompts a partir dos dados da proposta disponível em breve.
        </p>
      </div>
    </div>
  );
}

export function QuoteWorkspace() {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const methods = useForm<QuoteInput, unknown, Quote>({
    resolver: zodResolver(quoteSchema),
    defaultValues: initialQuote,
  });

  const { reset, handleSubmit } = methods;

  useEffect(() => {
    reset(createExampleQuote());
  }, [reset]);

  const handleValidateExport = handleSubmit(
    () => {
      setFeedback({
        type: "success",
        message: "Proposta válida e pronta para exportação.",
      });
    },
    () => {
      setFeedback({
        type: "error",
        message: "Revise os campos destacados antes de exportar.",
      });
    },
  );

  return (
    <FormProvider {...methods}>
      <div className="flex h-screen flex-col overflow-hidden bg-zinc-100">
        <Toolbar
          meta={<ToolbarQuoteNumber />}
          actions={
            <>
              {feedback ? (
                <span
                  role="status"
                  className={`hidden items-center gap-1.5 text-xs font-medium md:inline-flex ${
                    feedback.type === "success"
                      ? "text-emerald-700"
                      : "text-red-700"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  {feedback.message}
                </span>
              ) : null}
              <Button variant="primary" onClick={handleValidateExport}>
                <Printer className="h-4 w-4" strokeWidth={1.75} />
                Exportar PDF
              </Button>
            </>
          }
        />

        <SplitScreen
          form={
            <form
              noValidate
              onSubmit={(event) => event.preventDefault()}
              className="flex flex-col gap-6 p-4 sm:p-6"
            >
              <ProposalMetaSection />
              <EmitterSection />
              <ClientSection />
              <ItemsSection />
              <AdjustmentsSection />
            </form>
          }
          preview={<PreviewPane />}
          prompts={<PromptsPlaceholder />}
        />
      </div>
    </FormProvider>
  );
}
