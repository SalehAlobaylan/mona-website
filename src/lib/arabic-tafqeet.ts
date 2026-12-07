/**
 * Pure TypeScript Arabic Number-to-Words (تفقيط) for Saudi Riyal (SAR).
 * Handles amounts from 0 up to 999,999,999.99 with proper Arabic grammar.
 */

const ONES_MASC = [
  "",
  "واحد",
  "اثنان",
  "ثلاثة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
];

const ONES_FEM = [
  "",
  "واحدة",
  "اثنتان",
  "ثلاث",
  "أربع",
  "خمس",
  "ست",
  "سبع",
  "ثماني",
  "تسع",
];

const TEENS_MASC = [
  "عشرة",
  "أحد عشر",
  "اثنا عشر",
  "ثلاثة عشر",
  "أربعة عشر",
  "خمسة عشر",
  "ستة عشر",
  "سبعة عشر",
  "ثمانية عشر",
  "تسعة عشر",
];

const TEENS_FEM = [
  "عشر",
  "إحدى عشرة",
  "اثنتا عشرة",
  "ثلاث عشرة",
  "أربع عشرة",
  "خمس عشرة",
  "ست عشرة",
  "سبع عشرة",
  "ثماني عشرة",
  "تسع عشرة",
];

const TENS = [
  "",
  "عشرة",
  "عشرون",
  "ثلاثون",
  "أربعون",
  "خمسون",
  "ستون",
  "سبعون",
  "ثمانون",
  "تسعون",
];

const HUNDREDS = [
  "",
  "مائة",
  "مائتان",
  "ثلاثمائة",
  "أربعمائة",
  "خمسمائة",
  "ستمائة",
  "سبعمائة",
  "ثمانمائة",
  "تسعمائة",
];

function convertUnder1000(n: number, feminine: boolean): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;

  if (h > 0) {
    parts.push(HUNDREDS[h]);
  }

  if (rem > 0) {
    if (rem < 10) {
      parts.push(feminine ? ONES_FEM[rem] : ONES_MASC[rem]);
    } else if (rem < 20) {
      parts.push(feminine ? TEENS_FEM[rem - 10] : TEENS_MASC[rem - 10]);
    } else {
      const u = rem % 10;
      const t = Math.floor(rem / 10);
      if (u > 0) {
        parts.push(`${feminine ? ONES_FEM[u] : ONES_MASC[u]} و${TENS[t]}`);
      } else {
        parts.push(TENS[t]);
      }
    }
  }

  return parts.join(" و");
}

function convertIntegerToArabic(num: number, feminine: boolean): string {
  if (num === 0) return "صفر";
  if (num < 0) return `سالب ${convertIntegerToArabic(Math.abs(num), feminine)}`;

  const parts: string[] = [];

  const millions = Math.floor(num / 1_000_000);
  const thousands = Math.floor((num % 1_000_000) / 1_000);
  const rest = num % 1_000;

  if (millions > 0) {
    if (millions === 1) {
      parts.push("مليون");
    } else if (millions === 2) {
      parts.push("مليونان");
    } else if (millions >= 3 && millions <= 10) {
      parts.push(`${convertUnder1000(millions, false)} ملايين`);
    } else {
      parts.push(`${convertUnder1000(millions, false)} مليون`);
    }
  }

  if (thousands > 0) {
    if (thousands === 1) {
      parts.push("ألف");
    } else if (thousands === 2) {
      parts.push("ألفان");
    } else if (thousands >= 3 && thousands <= 10) {
      parts.push(`${convertUnder1000(thousands, false)} آلاف`);
    } else {
      parts.push(`${convertUnder1000(thousands, false)} ألف`);
    }
  }

  if (rest > 0) {
    parts.push(convertUnder1000(rest, feminine));
  }

  return parts.join(" و");
}

function riyalUnit(n: number): string {
  if (n === 0) return "ريال سعودي";
  if (n === 1) return "ريال سعودي";
  if (n === 2) return "ريالان سعوديان";
  const lastTwo = n % 100;
  if (lastTwo >= 3 && lastTwo <= 10) return "ريالات سعودية";
  if (lastTwo >= 11 && lastTwo <= 99) return "ريالاً سعودياً";
  return "ريال سعودي";
}

function halalaUnit(n: number): string {
  if (n === 1) return "هللة";
  if (n === 2) return "هللتان";
  if (n >= 3 && n <= 10) return "هللات";
  return "هللة";
}

export function numberToArabicWordsSar(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return "";

  const rounded = Math.round(amount * 100) / 100;
  const riyals = Math.floor(rounded);
  const halalas = Math.round((rounded - riyals) * 100);

  if (riyals === 0 && halalas === 0) {
    return "صفر ريال سعودي فقط لا غير";
  }

  const parts: string[] = [];

  if (riyals > 0) {
    if (riyals === 1) {
      parts.push("ريال سعودي واحد");
    } else if (riyals === 2) {
      parts.push("ريالان سعوديان");
    } else {
      parts.push(`${convertIntegerToArabic(riyals, false)} ${riyalUnit(riyals)}`);
    }
  }

  if (halalas > 0) {
    if (halalas === 1) {
      parts.push("هللة واحدة");
    } else if (halalas === 2) {
      parts.push("هللتان");
    } else {
      parts.push(`${convertIntegerToArabic(halalas, true)} ${halalaUnit(halalas)}`);
    }
  }

  return `${parts.join(" و")} فقط لا غير`;
}
