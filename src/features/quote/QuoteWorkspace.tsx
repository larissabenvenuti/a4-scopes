"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Plus,
  Printer,
  X,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm, useFormContext, useWatch } from "react-hook-form";
import { SplitScreen, type RightTabValue } from "@/components/layout/SplitScreen";
import { Toolbar } from "@/components/layout/Toolbar";
import {
  LiquidActionMenu,
  type LiquidActionItem,
} from "@/components/motion/LiquidActionMenu";
import { Button } from "@/components/ui/Button";
import { CalculatorPanel } from "@/features/calculator/CalculatorPanel";
import { createExampleQuote, createId } from "./defaults";
import { AdjustmentsSection } from "./form/AdjustmentsSection";
import { ClientSection } from "./form/ClientSection";
import { EmitterSection } from "./form/EmitterSection";
import { ItemsSection } from "./form/ItemsSection";
import { ProposalMetaSection } from "./form/ProposalMetaSection";
import { useQuotePrint } from "./hooks/useQuotePrint";
import { PreviewPane } from "./preview/PreviewPane";
import {
  quoteSchema,
  type Quote,
  type QuoteInput,
  type QuoteItem,
} from "./quote.schema";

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
      details: "",
      quantity: 2,
      unitPriceCents: 150_000,
    },
    {
      itemId: "example-item-2",
      description: "Serviço de exemplo 2",
      details: "",
      quantity: 1,
      unitPriceCents: 80_000,
    },
  ],
  discount: {
    mode: "percent",
    percent: 0,
    amountCents: 0,
  },
  taxes: [],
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

export function QuoteWorkspace() {
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [mobileShowForm, setMobileShowForm] = useState(true);
  const [rightTab, setRightTab] = useState<RightTabValue>("proposta");
  const addItemRef = useRef<((item?: QuoteItem) => void) | null>(null);
  const documentRef = useRef<HTMLDivElement>(null);

  const handlePrintError = useCallback(() => {
    setFeedback({
      type: "error",
      message: "Não foi possível abrir a impressão. Tente novamente.",
    });
  }, []);

  const { printQuote, isPreparing } = useQuotePrint({
    contentRef: documentRef,
    onError: handlePrintError,
  });

  const methods = useForm<QuoteInput, unknown, Quote>({
    resolver: zodResolver(quoteSchema),
    defaultValues: initialQuote,
  });

  const { reset, handleSubmit } = methods;

  useEffect(() => {
    reset(createExampleQuote());
  }, [reset]);

  const handleValidateExport = useCallback(() => {
    void handleSubmit(
      (data) => {
        setFeedback(null);
        printQuote(data.number, data.client.name);
      },
      () => {
        setMobileShowForm(true);
        setFeedback({
          type: "error",
          message: "Revise os campos destacados antes de exportar.",
        });
      }
    )();
  }, [handleSubmit, printQuote]);

  const handleAddItem = useCallback(() => {
    addItemRef.current?.();
    setMobileShowForm(true);
  }, []);

  const handleOpenCalculator = useCallback(() => {
    setMobileShowForm(false);
    setRightTab("calculadora");
  }, []);

  const handleApplyCalculatedItem = useCallback(
    (payload: {
      description: string;
      hours: number;
      unitPriceCents: number;
    }) => {
      addItemRef.current?.({
        itemId: createId("item"),
        description: payload.description,
        details: "",
        quantity: payload.hours,
        unitPriceCents: payload.unitPriceCents,
      });
      setMobileShowForm(false);
      setRightTab("proposta");
      setFeedback({
        type: "success",
        message: "Serviço inserido na proposta com o valor/hora calculado.",
      });
    },
    []
  );

  const quickActions = useMemo<LiquidActionItem[]>(
    () => [
      {
        id: "export",
        label: "Exportar PDF",
        icon: <Printer />,
        onSelect: handleValidateExport,
      },
      {
        id: "add-item",
        label: "Novo serviço",
        icon: <Plus />,
        onSelect: handleAddItem,
      },
      {
        id: "calculator",
        label: "Calculadora",
        icon: <Calculator />,
        onSelect: handleOpenCalculator,
      },
    ],
    [handleValidateExport, handleAddItem, handleOpenCalculator]
  );

  return (
    <FormProvider {...methods}>
      <div className="flex h-screen flex-col overflow-hidden bg-zinc-100">
        <Toolbar
          meta={<ToolbarQuoteNumber />}
          actions={
            <Button
              variant="primary"
              disabled={isPreparing}
              onClick={handleValidateExport}
            >
              <Printer className="h-4 w-4" strokeWidth={1.75} />
              {isPreparing ? "Preparando..." : "Exportar PDF"}
            </Button>
          }
        />

        {feedback ? (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-2 text-xs font-medium lg:px-6 ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                />
              ) : (
                <AlertCircle
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                />
              )}
              <span>{feedback.message}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Fechar aviso"
              onClick={() => setFeedback(null)}
              className="h-6 w-6 px-0 text-current hover:bg-black/5 hover:text-current"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </div>
        ) : null}

        <SplitScreen
          mobileShowForm={mobileShowForm}
          onMobileShowFormChange={setMobileShowForm}
          rightTab={rightTab}
          onRightTabChange={setRightTab}
          form={
            <form
              noValidate
              onSubmit={(event) => event.preventDefault()}
              className="flex flex-col gap-6 p-4 pb-24 sm:p-6 lg:pb-6"
            >
              <ProposalMetaSection />
              <EmitterSection />
              <ClientSection />
              <ItemsSection addItemRef={addItemRef} />
              <AdjustmentsSection />
            </form>
          }
          preview={<PreviewPane documentRef={documentRef} />}
          calculator={
            <CalculatorPanel onApplyItem={handleApplyCalculatedItem} />
          }
        />

        <LiquidActionMenu items={quickActions} className="lg:hidden" />
      </div>
    </FormProvider>
  );
}