const WEEKDAYS_AR = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

export function formatWeekdayAr(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return WEEKDAYS_AR[date.getDay()] ?? "";
}

export function formatGregorianAr(
  dateInput: Date | string = new Date()
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      calendar: "gregory",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatGregorianNumeric(
  dateInput: Date | string = new Date()
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} / ${date.getMonth() + 1} / ${date.getFullYear()} م`;
}

export function formatHijriAr(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  } catch {
    return "";
  }
}

export function formatHijriNumeric(
  dateInput: Date | string = new Date()
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);
    const d = parts.find((p) => p.type === "day")?.value ?? "";
    const m = parts.find((p) => p.type === "month")?.value ?? "";
    const y = parts.find((p) => p.type === "year")?.value ?? "";
    if (d && m && y) return `${d} / ${m} / ${y} هـ`;
    return formatHijriAr(date);
  } catch {
    return formatHijriAr(date);
  }
}

export function formatSar(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? Number(amount) : amount ?? 0;
  if (!Number.isFinite(num)) return "0 ر.س";
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num)} ر.س`;
}
