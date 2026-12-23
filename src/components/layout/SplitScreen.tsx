"use client";

import { useState, type ReactNode } from "react";
import { Tabs, type TabOption } from "@/components/ui/Tabs";
import { MobileTabs, type MobileTabValue } from "./MobileTabs";

export type RightTabValue = "proposta" | "calculadora";

const desktopTabOptions: readonly TabOption<RightTabValue>[] = [
  { value: "proposta", label: "Documento" },
  { value: "calculadora", label: "Calculadora" },
];

interface SplitScreenProps {
  form: ReactNode;
  preview: ReactNode;
  calculator: ReactNode;
  mobileShowForm?: boolean;
  onMobileShowFormChange?: (showForm: boolean) => void;
  rightTab?: RightTabValue;
  onRightTabChange?: (tab: RightTabValue) => void;
}

export function SplitScreen({
  form,
  preview,
  calculator,
  mobileShowForm: controlledMobileShowForm,
  onMobileShowFormChange,
  rightTab: controlledRightTab,
  onRightTabChange,
}: SplitScreenProps) {
  const [internalMobileShowForm, setInternalMobileShowForm] = useState(true);
  const [internalRightTab, setInternalRightTab] =
    useState<RightTabValue>("proposta");

  const mobileShowForm = controlledMobileShowForm ?? internalMobileShowForm;
  const rightTab = controlledRightTab ?? internalRightTab;

  const setMobileShowForm = (next: boolean) => {
    setInternalMobileShowForm(next);
    onMobileShowFormChange?.(next);
  };

  const setRightTab = (next: RightTabValue) => {
    setInternalRightTab(next);
    onRightTabChange?.(next);
  };

  const mobileTab: MobileTabValue = mobileShowForm ? "dados" : rightTab;

  const handleMobileTabChange = (next: MobileTabValue) => {
    if (next === "dados") {
      setMobileShowForm(true);
      return;
    }
    setMobileShowForm(false);
    setRightTab(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MobileTabs value={mobileTab} onChange={handleMobileTabChange} />

      <div className="min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(400px,460px)_1fr] xl:grid-cols-[minmax(440px,500px)_1fr]">
        <section
          aria-label="Formulário da proposta"
          className={`${
            mobileShowForm ? "block" : "hidden"
          } h-full overflow-y-auto overscroll-contain bg-white lg:block lg:border-r lg:border-zinc-200`}
        >
          {form}
        </section>

        <section
          aria-label="Visualização e calculadora"
          className={`${
            mobileShowForm ? "hidden" : "flex"
          } h-full min-h-0 flex-col bg-zinc-100 lg:flex`}
        >
          <div className="hidden items-center justify-between border-b border-zinc-200 bg-white px-6 py-2 lg:flex">
            <Tabs
              options={desktopTabOptions}
              value={rightTab}
              onChange={setRightTab}
              ariaLabel="Alternar entre documento e calculadora"
            />
          </div>

          <div
            className={`${
              rightTab === "proposta" ? "flex" : "hidden"
            } min-h-0 flex-1 flex-col`}
          >
            {preview}
          </div>

          <div
            className={`${
              rightTab === "calculadora" ? "flex" : "hidden"
            } min-h-0 flex-1 flex-col`}
          >
            {calculator}
          </div>
        </section>
      </div>
    </div>
  );
}