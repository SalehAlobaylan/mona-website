import type {
  FeeProposalPayload,
  LetterheadPayload,
  ReceiptPayload,
} from "./document-schemas";

export interface ScopePreset {
  id: string;
  title: string;
  defaultSubject: string;
  defaultAmount: number;
  items: string[];
}

export const SCOPE_PRESETS: ScopePreset[] = [
  {
    id: "labor-execution",
    title: "تنفيذ محضر تسوية ودية عمالية",
    defaultSubject: "متابعة وتنفيذ محضر تسوية ودية عمالية",
    defaultAmount: 2000,
    items: [
      "مراجعة محضر التسوية الودية والمستندات ذات الصلة.",
      "دراسة طلب التنفيذ السابق وأسباب تعذّر قبوله.",
      "معالجة الأخطاء أو النواقص الواردة في الطلب السابق وإعادة تقديم طلب التنفيذ.",
      "متابعة الطلب والرد على أي ملاحظات إجرائية ترد على الطلب.",
      "إشعار العميل بالمستجدات المتعلقة بمسار طلب التنفيذ.",
    ],
  },
  {
    id: "contract-drafting",
    title: "صياغة ومراجعة عقد تجاري",
    defaultSubject: "صياغة ومراجعة عقد واتفاقية تجارية",
    defaultAmount: 2500,
    items: [
      "دراسة طبيعة التعامل التجاري والأهداف التعاقدية للعميل.",
      "صياغة مسودة أولية محكمة للعقد متوافقة مع الأنظمة السعودية.",
      "تحديد بنود نطاق العمل والالتزامات والفسخ وحل النزاعات.",
      "إجراء جولتين من التعديلات بناءً على ملاحظات العميل حتى الصيغة النهائية.",
    ],
  },
  {
    id: "litigation",
    title: "الترافع والتمثيل القضائي",
    defaultSubject: "الترافع والتمثيل القضائي أمام المحكمة المختصة",
    defaultAmount: 6000,
    items: [
      "دراسة شاملة لوقائع القضية والمستندات والأسانيد النظامية.",
      "تحرير صحيفة الدعوى أو المذكرة الجوابية ورفعها عبر منصة ناجز.",
      "حضور الجلسات القضائية وتقديم المذكرات والردود النظامية.",
      "إعداد تقارير دورية للعميل بمستجدات الجلسات والقرارات.",
    ],
  },
  {
    id: "corporate-retainer",
    title: "استشارات قانونية للشركات",
    defaultSubject: "تقديم خدمات الاستشارات القانونية الدورية للمنشأة",
    defaultAmount: 4500,
    items: [
      "تقديم الاستشارات القانونية اليومية في الشؤون التجارية والعمالية.",
      "مراجعة العقود والاتفاقيات قبل التوقيع وتقييم المخاطر النظامية.",
      "مراجعة اللوائح الداخلية وسياسات العمل لضمان الامتثال.",
      "صياغة خطابات الإنذار والمطالبات الرسمية عند الحاجة.",
    ],
  },
  {
    id: "family-estate",
    title: "الأحوال الشخصية وقسمة التركات",
    defaultSubject: "تنظيم ومتابعة قضية أحوال شخصية / قسمة تركة",
    defaultAmount: 5000,
    items: [
      "دراسة الملف الشرعي والنظامي وتحديد الخيارات المتاحة لحفظ الحقوق.",
      "إعداد اتفاقية التسوية الرضائية أو تحرير لائحة الدعوى.",
      "المتابعة الإجرائية وحضور الجلسات أمام محكمة الأحوال الشخصية.",
      "المحافظة الكاملة على السرية والخصوصية الأسرية.",
    ],
  },
];

export const DEFAULT_EXCLUSIONS: string[] = [
  "أي رسوم حكومية أو قضائية أو رسوم منصات إلكترونية خارجية.",
  "رفع دعاوى قضائية جديدة أو مستقلة أو تقديم اعتراضات استئنافية خارج نطاق هذا العرض.",
  "أي إجراءات إضافية مستجدة لا تندرج ضمن النطاق المحدد أعلاه (تُقدّر باتفاق مستقل).",
];

export const DEFAULT_CLOSING_NOTES: string[] = [
  "يلتزم المكتب ببذل العناية المهنية القصوى وفق الأنظمة السعودية، ولا تمثل الأتعاب ضماناً لنتيجة قضائية محددة أو تحصيل المبلغ بيد جهات التنفيذ.",
  "تبدأ مباشرة العمل فور اعتماد العرض وتوقيع عقد تقديم الخدمات القانونية وسداد الدفعة الأولى.",
];

export function createDefaultFeeProposal(
  preset: ScopePreset = SCOPE_PRESETS[0]
): FeeProposalPayload {
  const half = preset.defaultAmount / 2;
  return {
    clientTitle: "السيد / السيدة",
    introText:
      "بناءً على طلبكم الكريم، يسر مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية أن يتقدم لكم بعرض الأتعاب المهنية التالي وفق التفاصيل الموضحة أدناه:",
    scopeItems: [...preset.items],
    baseAmount: preset.defaultAmount,
    includeVat: false,
    vatRate: 15,
    milestones: [
      {
        label: "الدفعة الأولى",
        percentage: 50,
        amount: half,
        dueCondition: "عند الموافقة على العرض وتوقيع العقد وبدء العمل",
      },
      {
        label: "الدفعة الثانية",
        percentage: 50,
        amount: half,
        dueCondition: "عند إنجاز الإجراء الأساسي أو إعادة تقديم الطلب",
      },
    ],
    exclusions: [...DEFAULT_EXCLUSIONS],
    closingNotes: [...DEFAULT_CLOSING_NOTES],
    validityDays: 7,
    showSignature: true,
  };
}

export function createDefaultLetterhead(): LetterheadPayload {
  return {
    letterKind: "خطاب رسمي",
    recipientPrefix: "السادة /",
    recipientSubtitle: "المحترمين",
    greeting: "السلام عليكم ورحمة الله وبركاته،،،",
    paragraphs: [
      "إشارةً إلى الموضوع أعلاه، نود إفادتكم بأن مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية يمثل موكلنا في متابعة الإجراءات النظامية ذات العلاقة.",
      "نأمل منكم التكرم بمراجعة ما ورد وإفادتنا بما يستجد لديكم خلال مدة أقصاها خمسة أيام عمل من تاريخه، وذلك حرصاً على تسوية الموضوع بالطرق الودية والنظامية.",
    ],
    bullets: [],
    attachmentsNote: "",
    closingGreeting: "وتفضلوا بقبول فائق الاحترام والتقدير،،،",
    showSignature: true,
  };
}

export function createDefaultReceipt(
  clientName = "",
  amount = 1000,
  paymentFor = "الدفعة الأولى من أتعاب الخدمات القانونية",
  relatedDocNumber = ""
): ReceiptPayload {
  return {
    receivedFrom: clientName,
    amount,
    amountInWords: "",
    paymentMethod: "تحويل بنكي",
    paymentFor,
    relatedDocNumber,
    notes: "تم استلام المبلغ الموضح أعلاه وفق عقد الأتعاب المعتمد بين الطرفين.",
    showSignature: true,
  };
}
