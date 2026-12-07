import { formatGregorianAr, formatHijriAr } from "@/lib/date-utils";

export interface StatutoryDeadlineResult {
  rawDate: Date;
  effectiveDate: Date;
  rolledOverForWeekend: boolean;
  rawWeekdayAr: string;
  effectiveWeekdayAr: string;
  rawGregorian: string;
  rawHijri: string;
  effectiveGregorian: string;
  effectiveHijri: string;
  daysRemaining: number;
}

const WEEKDAYS_AR = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

/**
 * Computes a statutory deadline by adding `durationDays` to `startDateStr` (YYYY-MM-DD).
 * Under Saudi procedural laws, if the final day falls on Friday (5) or Saturday (6),
 * the deadline rolls over to the next working day (Sunday).
 */
export function calculateStatutoryDeadline(
  startDateStr: string,
  durationDays: number
): StatutoryDeadlineResult {
  const [y, m, d] = startDateStr.split("-").map(Number);
  const start =
    y && m && d ? new Date(y, m - 1, d, 12, 0, 0) : new Date();
  const safeDays = Math.max(1, Math.min(3650, Math.floor(durationDays || 1)));

  const rawDate = new Date(start.getTime());
  rawDate.setDate(rawDate.getDate() + safeDays);

  const effectiveDate = new Date(rawDate.getTime());
  const rawDay = rawDate.getDay(); // 5 = Friday, 6 = Saturday
  let rolledOverForWeekend = false;

  if (rawDay === 5) {
    effectiveDate.setDate(effectiveDate.getDate() + 2);
    rolledOverForWeekend = true;
  } else if (rawDay === 6) {
    effectiveDate.setDate(effectiveDate.getDate() + 1);
    rolledOverForWeekend = true;
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const diffMs = effectiveDate.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  return {
    rawDate,
    effectiveDate,
    rolledOverForWeekend,
    rawWeekdayAr: WEEKDAYS_AR[rawDate.getDay()],
    effectiveWeekdayAr: WEEKDAYS_AR[effectiveDate.getDay()],
    rawGregorian: formatGregorianAr(rawDate),
    rawHijri: formatHijriAr(rawDate),
    effectiveGregorian: formatGregorianAr(effectiveDate),
    effectiveHijri: formatHijriAr(effectiveDate),
    daysRemaining,
  };
}

export type TerminationReason = "EMPLOYER_OR_EXPIRY" | "RESIGNATION";

export interface EndOfServiceResult {
  totalYears: number;
  firstFiveYearsAmount: number;
  afterFiveYearsAmount: number;
  fullAward: number;
  entitlementFactor: number;
  entitlementLabel: string;
  finalAward: number;
}

/**
 * Saudi Labor Law Articles 84 & 85 End-of-Service Benefit (مكافأة نهاية الخدمة)
 * - Art. 84 (Employer termination / Contract expiry):
 *   0.5 month wage per year for the first 5 years + 1.0 month wage per year thereafter.
 * - Art. 85 (Employee resignation):
 *   < 2 years: 0
 *   2 to < 5 years: 1/3 of full award
 *   5 to < 10 years: 2/3 of full award
 *   10+ years: Full award
 */
export function calculateEndOfService(params: {
  monthlyWage: number;
  years: number;
  months: number;
  reason: TerminationReason;
}): EndOfServiceResult {
  const wage = Math.max(0, Number(params.monthlyWage) || 0);
  const years = Math.max(0, Number(params.years) || 0);
  const months = Math.max(0, Math.min(11, Number(params.months) || 0));
  const totalYears = years + months / 12;

  const firstFive = Math.min(totalYears, 5);
  const afterFive = Math.max(0, totalYears - 5);

  const firstFiveYearsAmount = firstFive * (wage * 0.5);
  const afterFiveYearsAmount = afterFive * wage;
  const fullAward = firstFiveYearsAmount + afterFiveYearsAmount;

  let entitlementFactor = 1;
  let entitlementLabel = "كامل المكافأة (المادة 84)";

  if (params.reason === "RESIGNATION") {
    if (totalYears < 2) {
      entitlementFactor = 0;
      entitlementLabel = "لا يستحق مكافأة (خدمة أقل من سنتين — المادة 85)";
    } else if (totalYears < 5) {
      entitlementFactor = 1 / 3;
      entitlementLabel = "ثلث المكافأة (خدمة من سنتين إلى أقل من 5 سنوات — المادة 85)";
    } else if (totalYears < 10) {
      entitlementFactor = 2 / 3;
      entitlementLabel = "ثلثا المكافأة (خدمة من 5 إلى أقل من 10 سنوات — المادة 85)";
    } else {
      entitlementFactor = 1;
      entitlementLabel = "كامل المكافأة (خدمة 10 سنوات فأكثر — المادة 85)";
    }
  }

  const finalAward = Math.round(fullAward * entitlementFactor * 100) / 100;

  return {
    totalYears: Math.round(totalYears * 100) / 100,
    firstFiveYearsAmount: Math.round(firstFiveYearsAmount * 100) / 100,
    afterFiveYearsAmount: Math.round(afterFiveYearsAmount * 100) / 100,
    fullAward: Math.round(fullAward * 100) / 100,
    entitlementFactor,
    entitlementLabel,
    finalAward,
  };
}
