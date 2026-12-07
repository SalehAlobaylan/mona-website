import { FIRM } from "@/data/firm";

export interface WhatsAppReplyTemplate {
  id: string;
  title: string;
  category: "intake" | "followup" | "finance";
  description: string;
  extraFieldLabel?: string;
  extraFieldPlaceholder?: string;
  buildMessage: (params: {
    clientName: string;
    extraValue: string;
    iban?: string;
    bankName?: string;
  }) => string;
}

export const WHATSAPP_REPLY_TEMPLATES: WhatsAppReplyTemplate[] = [
  {
    id: "consultation-confirm",
    title: "تأكيد موعد استشارة قانونية",
    category: "intake",
    description: "رسالة رسمية لتأكيد موعد الاستشارة وطلب المستندات قبل الجلسة",
    extraFieldLabel: "اليوم والوقت",
    extraFieldPlaceholder: "مثال: غداً الإثنين الساعة 4:00 مساءً",
    buildMessage: ({ clientName, extraValue }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `نفيدكم بتأكيد موعد الاستشارة القانونية لدى مكتب ${FIRM.shortNameAr} للمحاماة والاستشارات القانونية:`,
        extraValue ? `• الموعد: ${extraValue}` : `• الموعد: (يرجى التأكيد)`,
        `نرجو تزويدنا بأي مستندات أو قرارات ذات صلة قبل الموعد لتسريع دراسة الموضوع.`,
        `نسعد بخدمتكم.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "request-documents",
    title: "طلب مستندات القضية",
    category: "intake",
    description: "طلب منظم للمستندات اللازمة لبدء دراسة الملف أو رفع الدعوى",
    extraFieldLabel: "المستندات المطلوبة",
    extraFieldPlaceholder: "مثال: صورة العقد، محضر التسوية، إثبات السداد",
    buildMessage: ({ clientName, extraValue }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `استكمالاً لدراسة ملفكم القانوني لدى مكتب ${FIRM.shortNameAr}، نرجو تزويدنا بالمستندات التالية بصيغة واضحة (PDF أو صور واضحة):`,
        extraValue
          ? extraValue
              .split(/[،,\n]+/)
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s, i) => `${i + 1}. ${s}`)
              .join("\n")
          : `1. صورة الهوية الوطنية / السجل التجاري\n2. العقود والمراسلات ذات الصلة\n3. أي قرارات أو صكوك سابقة`,
        `بمجرد استلامها سنباشر الإجراء فوراً بإذن الله.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "proposal-followup",
    title: "متابعة عرض أتعاب مرسل",
    category: "followup",
    description: "تذكير لطيف للعميل بشأن عرض الأتعاب المرسل سابقاً",
    extraFieldLabel: "رقم العرض أو الموضوع",
    extraFieldPlaceholder: "مثال: QT-2026-014 — قضية عمالية",
    buildMessage: ({ clientName, extraValue }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `نأمل أن تكونوا بخير وعافية.`,
        `نود الاطمئنان بخصوص عرض الأتعاب المرسل لكم${
          extraValue ? ` (${extraValue})` : ""
        }، وفي حال وجود أي استفسار أو رغبة في البدء بإجراءات العقد والوكالة يسعدنا خدمتكم.`,
        `مكتب ${FIRM.shortNameAr} للمحاماة والاستشارات القانونية.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "bank-transfer",
    title: "إرسال بيانات التحويل البنكي",
    category: "finance",
    description: "إرسال مبلغ الدفعة وبيانات الحساب البنكي بشكل رسمي ومنظم",
    extraFieldLabel: "المبلغ المطلوب (ر.س)",
    extraFieldPlaceholder: "مثال: 1,500 ريال سعودي",
    buildMessage: ({ clientName, extraValue, iban, bankName }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `إشارةً إلى اتفاقنا بشأن الأتعاب المهنية، نرفق لكم بيانات التحويل البنكي:`,
        extraValue ? `• المبلغ المستحق: ${extraValue}` : null,
        `• اسم الحساب: ${FIRM.accountHolder}`,
        `• البنك: ${bankName || FIRM.bankName}`,
        `• رقم الآيبان (IBAN): ${iban || FIRM.iban || "(يرجى إدخال الآيبان في صفحة الأدوات)"}`,
        `نرجو تزويدنا بإيصال الحوالة بعد السداد لإصدار سند القبض ومباشرة العمل.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "payment-received",
    title: "تأكيد استلام الدفعة وبدء العمل",
    category: "finance",
    description: "طمأنة العميل باستلام الحوالة وتأكيد مباشرة الإجراءات",
    extraFieldLabel: "الخطوة القادمة",
    extraFieldPlaceholder: "مثال: إعداد اللائحة ورفعها عبر ناجز خلال 3 أيام عمل",
    buildMessage: ({ clientName, extraValue }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `نؤكد لكم استلام الدفعة المالية بنجاح، شاكرين لكم ثقتكم بمكتب ${FIRM.shortNameAr}.`,
        extraValue
          ? `• الخطوة القادمة: ${extraValue}`
          : `• سنباشر الآن تنفيذ الإجراءات المتفق عليها وموافاتكم بأول تحديث فور صدوره.`,
        `تحياتنا وتقديرنا.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
  {
    id: "polite-decline",
    title: "اعتذار مهني عن قضية خارج النطاق",
    category: "followup",
    description: "اعتذار لبق ومهني عن قبول القضية مع التمني بالتوفيق",
    buildMessage: ({ clientName }) =>
      [
        `السلام عليكم ورحمة الله وبركاته،`,
        clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
        `نشكر لكم تواصلكم وثقتكم بمكتب ${FIRM.shortNameAr} للمحاماة والاستشارات القانونية.`,
        `بعد الاطلاع الأولي على الموضوع، نعتذر منكم عن عدم تمكننا من تولي هذه القضية في الوقت الحالي، ونتمنى لكم كل التوفيق والسداد.`,
      ]
        .filter(Boolean)
        .join("\n"),
  },
];

export interface NajizAgencyPreset {
  id: string;
  title: string;
  recommendedDuration: string;
  clauses: string[];
}

export const NAJIZ_AGENCY_PRESETS: NajizAgencyPreset[] = [
  {
    id: "labor",
    title: "قضايا عمالية وتسوية ودية",
    recommendedDuration: "سنة واحدة",
    clauses: [
      "المطالبة وإقامة الدعاوى والمرافعة والمدافعة وسماع الدعاوى والرد عليها",
      "حضور جلسات التسوية الودية والمحكمة العمالية",
      "تقديم اللوائح الاعتراضية وطلب الاستئناف والنقض",
      "طلب التنفيذ ومراجعة محكمة التنفيذ",
      "استلام الصكوك والأحكام",
    ],
  },
  {
    id: "execution",
    title: "محكمة التنفيذ وتحصيل الحقوق",
    recommendedDuration: "سنة واحدة",
    clauses: [
      "مراجعة محكمة التنفيذ وتقديم طلبات التنفيذ ومتابعتها",
      "المرافعة والمدافعة في منازعات التنفيذ",
      "تقديم المذكرات والرد على قرارات الدائرة",
      "طلب الإفصاح والحجز والتنفيذ على أموال المنفذ ضده",
      "استلام الشيكات المصدّقة باسم الموكل (أو إيداعها بحساب الموكل مباشرة)",
    ],
  },
  {
    id: "commercial",
    title: "قضايا تجارية وعقود شركات",
    recommendedDuration: "سنة واحدة",
    clauses: [
      "المطالبة وإقامة الدعاوى أمام المحاكم التجارية والمرافعة والمدافعة",
      "توجيه الإخطارات والإنذارات القانونية",
      "تقديم اللوائح والمذكرات وطلب الاستئناف والالتماس",
      "حضور جلسات المصالحة والخبرة وتعيين الخبراء والرد على تقاريرهم",
      "استلام الصكوك وطلب التنفيذ",
    ],
  },
  {
    id: "family",
    title: "الأحوال الشخصية وقسمة التركات",
    recommendedDuration: "سنة واحدة",
    clauses: [
      "المطالبة وإقامة الدعاوى أمام محاكم الأحوال الشخصية",
      "المرافعة والمدافعة وسماع الدعاوى والرد عليها",
      "حضور جلسات الصلح ومكاتب التوفيق",
      "طلب حصر الورثة وقسمة التركة ومتابعة الإجراءات",
      "تقديم الاعتراض والاستئناف واستلام الصكوك",
    ],
  },
];

export function buildNajizInstructionsMessage(params: {
  clientName: string;
  preset: NajizAgencyPreset;
  lawyerIdNote?: string;
}): string {
  const { clientName, preset, lawyerIdNote } = params;
  return [
    `السلام عليكم ورحمة الله وبركاته،`,
    clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
    `لمباشرة الإجراءات النظامية، نرجو إصدار وكالة إلكترونية عبر بوابة (ناجز — najiz.sa) وفق البيانات التالية:`,
    ``,
    `📌 بيانات الوكيل:`,
    `• الاسم: ${FIRM.shortNameAr}`,
    `• رقم ترخيص المحاماة: ${FIRM.licenseNumber}`,
    lawyerIdNote ? `• ملاحظة إضافية: ${lawyerIdNote}` : null,
    `• مدة الوكالة المقترحة: ${preset.recommendedDuration}`,
    ``,
    `📌 البنود المطلوب تحديدها (${preset.title}):`,
    ...preset.clauses.map((c, idx) => `${idx + 1}. ${c}`),
    ``,
    `بعد إصدار الوكالة، نرجو إرسال رقم الوكالة هنا عبر واتساب لمباشرة العمل فوراً.`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}
