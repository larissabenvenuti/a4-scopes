export type TaxRegime = "cpf" | "cnpj";

export type CostCategoryKey =
  | "structure"
  | "toolsAndGrowth"
  | "marketingAndSupport";

export type CostFieldKey =
  | "workspaceCents"
  | "utilitiesCents"
  | "internetCents"
  | "maintenanceCents"
  | "softwareCents"
  | "equipmentCents"
  | "educationCents"
  | "accountingCents"
  | "annualFeesCents"
  | "adsCents"
  | "websiteCents"
  | "outsourcingCents";

export interface CalculatorCosts {
  workspaceCents: number;
  utilitiesCents: number;
  internetCents: number;
  maintenanceCents: number;
  softwareCents: number;
  equipmentCents: number;
  educationCents: number;
  accountingCents: number;
  annualFeesCents: number;
  adsCents: number;
  websiteCents: number;
  outsourcingCents: number;
}

export interface CalculatorInput {
  desiredNetMonthlyCents: number;
  billableHoursPerWeek: number;
  nonBillablePercent: number;
  vacationWeeksPerYear: number;
  taxRegime: TaxRegime;
  taxPercent: number;
  costs: CalculatorCosts;
}

export interface CostFieldConfig {
  key: CostFieldKey;
  label: string;
  description: string;
  maxCents: number;
  stepCents: number;
  isAnnual?: boolean;
}

export interface CostCategoryConfig {
  key: CostCategoryKey;
  label: string;
  description: string;
  fields: readonly CostFieldConfig[];
}

export interface BreakdownSegment {
  key: "net" | "structure" | "tools" | "marketing" | "tax";
  label: string;
  colorClass: string;
  monthlyCents: number;
  perHourCents: number;
  percent: number;
  rawPercent: number;
}

export interface CalculatorResult {
  structureMonthlyCents: number;
  toolsMonthlyCents: number;
  marketingMonthlyCents: number;
  annualFeesMonthlyCents: number;
  totalCostsMonthlyCents: number;
  baseMonthlyCents: number;
  taxMonthlyCents: number;
  requiredMonthlyRevenueCents: number;
  workedWeeksPerYear: number;
  effectiveMonthlyHours: number;
  vacationMonthlyReserveCents: number;
  hourlyRateCents: number;
  dailyRateCents: number;
  breakdown: BreakdownSegment[];
  isReady: boolean;
}

export const NET_GOAL_PRESETS_CENTS = [
  300_000,
  500_000,
  800_000,
  1_200_000,
] as const;

export const COST_CATEGORIES: readonly CostCategoryConfig[] = [
  {
    key: "structure",
    label: "Estrutura e trabalho",
    description: "Espaço físico, contas fixas e manutenção",
    fields: [
      {
        key: "workspaceCents",
        label: "Espaço ou coworking",
        description: "Aluguel de sala, escritório ou mensalidade",
        maxCents: 400_000,
        stepCents: 5_000,
      },
      {
        key: "utilitiesCents",
        label: "Energia e água",
        description: "Parcela proporcional do trabalho",
        maxCents: 100_000,
        stepCents: 1_000,
      },
      {
        key: "internetCents",
        label: "Internet e telefone",
        description: "Banda larga e plano de celular",
        maxCents: 60_000,
        stepCents: 1_000,
      },
      {
        key: "maintenanceCents",
        label: "Limpeza e manutenção",
        description: "Conservação do espaço e insumos",
        maxCents: 100_000,
        stepCents: 1_000,
      },
    ],
  },
  {
    key: "toolsAndGrowth",
    label: "Ferramentas e profissão",
    description: "Softwares, equipamentos, estudo e contabilidade",
    fields: [
      {
        key: "softwareCents",
        label: "Softwares e assinaturas",
        description: "Ferramentas de trabalho, nuvem e apps",
        maxCents: 150_000,
        stepCents: 1_000,
      },
      {
        key: "equipmentCents",
        label: "Equipamentos (reserva mensal)",
        description: "Rateio para troca e manutenção",
        maxCents: 150_000,
        stepCents: 2_500,
      },
      {
        key: "educationCents",
        label: "Cursos e atualização",
        description: "Livros, treinamentos e certificações",
        maxCents: 150_000,
        stepCents: 2_500,
      },
      {
        key: "accountingCents",
        label: "Contador e assessoria",
        description: "Mensalidade contábil ou jurídica",
        maxCents: 150_000,
        stepCents: 2_500,
      },
      {
        key: "annualFeesCents",
        label: "Anuidades e taxas (valor anual)",
        description: "Conselho, licenças ou registro — dividido por 12",
        maxCents: 600_000,
        stepCents: 5_000,
        isAnnual: true,
      },
    ],
  },
  {
    key: "marketingAndSupport",
    label: "Divulgação e apoio",
    description: "Captação de clientes, presença digital e terceiros",
    fields: [
      {
        key: "adsCents",
        label: "Anúncios e divulgação",
        description: "Tráfego pago e impulsionamentos",
        maxCents: 300_000,
        stepCents: 2_500,
      },
      {
        key: "websiteCents",
        label: "Site, domínio e hospedagem",
        description: "Manutenção de portfólio e e-mail profissional",
        maxCents: 100_000,
        stepCents: 1_000,
      },
      {
        key: "outsourcingCents",
        label: "Apoio terceirizado",
        description: "Freelas, atendimento ou assistente",
        maxCents: 500_000,
        stepCents: 5_000,
      },
    ],
  },
];

export function createZeroedCalculatorInput(): CalculatorInput {
  return {
    desiredNetMonthlyCents: 0,
    billableHoursPerWeek: 0,
    nonBillablePercent: 0,
    vacationWeeksPerYear: 0,
    taxRegime: "cpf",
    taxPercent: 0,
    costs: {
      workspaceCents: 0,
      utilitiesCents: 0,
      internetCents: 0,
      maintenanceCents: 0,
      softwareCents: 0,
      equipmentCents: 0,
      educationCents: 0,
      accountingCents: 0,
      annualFeesCents: 0,
      adsCents: 0,
      websiteCents: 0,
      outsourcingCents: 0,
    },
  };
}