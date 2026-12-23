import { calculateHourlyRate } from "@/features/calculator/calculateHourlyRate";
import { createZeroedCalculatorInput } from "@/features/calculator/calculator.types";

describe("calculateHourlyRate", () => {
  it("retorna tudo zerado sem NaN nem Infinity no estado inicial", () => {
    const result = calculateHourlyRate(createZeroedCalculatorInput());

    expect(result.totalCostsMonthlyCents).toBe(0);
    expect(result.requiredMonthlyRevenueCents).toBe(0);
    expect(result.taxMonthlyCents).toBe(0);
    expect(result.effectiveMonthlyHours).toBe(0);
    expect(result.vacationMonthlyReserveCents).toBe(0);
    expect(result.hourlyRateCents).toBe(0);
    expect(result.dailyRateCents).toBe(0);
    expect(result.isReady).toBe(false);
    expect(result.breakdown.every((segment) => segment.percent === 0)).toBe(
      true
    );
  });

  it("calcula valor/hora, faturamento, impostos, férias e composição corretamente", () => {
    const result = calculateHourlyRate({
      desiredNetMonthlyCents: 600_000,
      billableHoursPerWeek: 20,
      nonBillablePercent: 10,
      vacationWeeksPerYear: 4,
      taxRegime: "cpf",
      taxPercent: 20,
      costs: {
        workspaceCents: 60_000,
        utilitiesCents: 12_000,
        internetCents: 12_000,
        maintenanceCents: 31_000,
        softwareCents: 30_000,
        equipmentCents: 40_000,
        educationCents: 25_000,
        accountingCents: 20_000,
        annualFeesCents: 429_600,
        adsCents: 15_000,
        websiteCents: 0,
        outsourcingCents: 0,
      },
    });

    expect(result.structureMonthlyCents).toBe(115_000);
    expect(result.annualFeesMonthlyCents).toBe(35_800);
    expect(result.toolsMonthlyCents).toBe(150_800);
    expect(result.marketingMonthlyCents).toBe(15_000);
    expect(result.totalCostsMonthlyCents).toBe(280_800);
    expect(result.baseMonthlyCents).toBe(880_800);
    expect(result.requiredMonthlyRevenueCents).toBe(1_101_000);
    expect(result.taxMonthlyCents).toBe(220_200);
    expect(result.effectiveMonthlyHours).toBe(72);
    expect(result.vacationMonthlyReserveCents).toBe(91_750);
    expect(result.hourlyRateCents).toBe(15_292);
    expect(result.dailyRateCents).toBe(122_336);
    expect(result.isReady).toBe(true);

    expect(result.breakdown.map((segment) => segment.percent)).toEqual([
      54, 10, 14, 1, 20,
    ]);
  });

  it("não marca como pronto quando não há horas faturáveis definidas", () => {
    const input = createZeroedCalculatorInput();
    input.desiredNetMonthlyCents = 500_000;

    const result = calculateHourlyRate(input);

    expect(result.requiredMonthlyRevenueCents).toBe(500_000);
    expect(result.hourlyRateCents).toBe(0);
    expect(result.isReady).toBe(false);
  });

  it("trata NaN, negativos e limites extremos sem quebrar o cálculo", () => {
    const result = calculateHourlyRate({
      desiredNetMonthlyCents: Number.NaN,
      billableHoursPerWeek: -10,
      nonBillablePercent: 120,
      vacationWeeksPerYear: 99,
      taxRegime: "cnpj",
      taxPercent: 100,
      costs: {
        ...createZeroedCalculatorInput().costs,
        softwareCents: Number.POSITIVE_INFINITY,
        annualFeesCents: 120_000,
      },
    });

    expect(result.annualFeesMonthlyCents).toBe(10_000);
    expect(result.workedWeeksPerYear).toBe(1);
    expect(Number.isFinite(result.requiredMonthlyRevenueCents)).toBe(true);
    expect(result.hourlyRateCents).toBe(0);
    expect(result.isReady).toBe(false);
  });
});