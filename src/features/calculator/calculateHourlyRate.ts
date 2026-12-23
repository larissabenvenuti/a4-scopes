import type {
  BreakdownSegment,
  CalculatorInput,
  CalculatorResult,
} from "./calculator.types";

const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;

function safeCents(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function toRatio(part: number, total: number): number {
  if (total <= 0 || part <= 0) return 0;
  return (part / total) * 100;
}

export function calculateHourlyRate(input: CalculatorInput): CalculatorResult {
  const desiredNetMonthlyCents = safeCents(input.desiredNetMonthlyCents);
  const billableHoursPerWeek = clamp(input.billableHoursPerWeek, 0, 100);
  const nonBillablePercent = clamp(input.nonBillablePercent, 0, 80);
  const vacationWeeksPerYear = clamp(input.vacationWeeksPerYear, 0, 51);
  const taxPercent = clamp(input.taxPercent, 0, 99);

  const structureMonthlyCents =
    safeCents(input.costs.workspaceCents) +
    safeCents(input.costs.utilitiesCents) +
    safeCents(input.costs.internetCents) +
    safeCents(input.costs.maintenanceCents);

  const annualFeesMonthlyCents = Math.round(
    safeCents(input.costs.annualFeesCents) / MONTHS_PER_YEAR
  );

  const toolsMonthlyCents =
    safeCents(input.costs.softwareCents) +
    safeCents(input.costs.equipmentCents) +
    safeCents(input.costs.educationCents) +
    safeCents(input.costs.accountingCents) +
    annualFeesMonthlyCents;

  const marketingMonthlyCents =
    safeCents(input.costs.adsCents) +
    safeCents(input.costs.websiteCents) +
    safeCents(input.costs.outsourcingCents);

  const totalCostsMonthlyCents =
    structureMonthlyCents + toolsMonthlyCents + marketingMonthlyCents;

  const baseMonthlyCents = desiredNetMonthlyCents + totalCostsMonthlyCents;

  const requiredMonthlyRevenueCents =
    baseMonthlyCents > 0
      ? Math.round((baseMonthlyCents * 100) / (100 - taxPercent))
      : 0;

  const taxMonthlyCents = requiredMonthlyRevenueCents - baseMonthlyCents;
  const workedWeeksPerYear = WEEKS_PER_YEAR - vacationWeeksPerYear;

  const effectiveMonthlyHours =
    (billableHoursPerWeek * workedWeeksPerYear * (100 - nonBillablePercent)) /
    (100 * MONTHS_PER_YEAR);

  const vacationMonthlyReserveCents =
    vacationWeeksPerYear > 0 && requiredMonthlyRevenueCents > 0
      ? Math.round(
          (requiredMonthlyRevenueCents * vacationWeeksPerYear) /
            workedWeeksPerYear
        )
      : 0;

  const hasCapacity = effectiveMonthlyHours > 0;
  const hourlyRateCents = hasCapacity
    ? Math.round(requiredMonthlyRevenueCents / effectiveMonthlyHours)
    : 0;
  const dailyRateCents = hourlyRateCents * 8;

  const perHour = (monthlyCents: number) =>
    hasCapacity ? Math.round(monthlyCents / effectiveMonthlyHours) : 0;

  const buildSegment = (
    key: BreakdownSegment["key"],
    label: string,
    colorClass: string,
    monthlyCents: number
  ): BreakdownSegment => {
    const rawPercent = toRatio(monthlyCents, requiredMonthlyRevenueCents);
    return {
      key,
      label,
      colorClass,
      monthlyCents,
      perHourCents: perHour(monthlyCents),
      percent: Math.round(rawPercent),
      rawPercent,
    };
  };

  const breakdown: BreakdownSegment[] = [
    buildSegment("net", "Renda líquida", "bg-blue-700", desiredNetMonthlyCents),
    buildSegment(
      "structure",
      "Estrutura",
      "bg-zinc-800",
      structureMonthlyCents
    ),
    buildSegment(
      "tools",
      "Ferramentas e profissão",
      "bg-zinc-500",
      toolsMonthlyCents
    ),
    buildSegment(
      "marketing",
      "Divulgação e apoio",
      "bg-sky-500",
      marketingMonthlyCents
    ),
    buildSegment("tax", "Impostos", "bg-zinc-300", taxMonthlyCents),
  ];

  return {
    structureMonthlyCents,
    toolsMonthlyCents,
    marketingMonthlyCents,
    annualFeesMonthlyCents,
    totalCostsMonthlyCents,
    baseMonthlyCents,
    taxMonthlyCents,
    requiredMonthlyRevenueCents,
    workedWeeksPerYear,
    effectiveMonthlyHours,
    vacationMonthlyReserveCents,
    hourlyRateCents,
    dailyRateCents,
    breakdown,
    isReady: hasCapacity && requiredMonthlyRevenueCents > 0,
  };
}