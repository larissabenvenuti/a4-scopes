"use client";

import { Tabs, type TabOption } from "@/components/ui/Tabs";

export type MobileTabValue = "dados" | "proposta" | "calculadora";

const mobileTabOptions: readonly TabOption<MobileTabValue>[] = [
  { value: "dados", label: "Dados" },
  { value: "proposta", label: "Proposta" },
  { value: "calculadora", label: "Calculadora" },
];

interface MobileTabsProps {
  value: MobileTabValue;
  onChange: (value: MobileTabValue) => void;
}

export function MobileTabs({ value, onChange }: MobileTabsProps) {
  return (
    <div className="border-b border-zinc-200 bg-white px-4 py-2 lg:hidden">
      <Tabs
        options={mobileTabOptions}
        value={value}
        onChange={onChange}
        ariaLabel="Alternar visualização"
        fullWidth
      />
    </div>
  );
}