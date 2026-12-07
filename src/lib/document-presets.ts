import type {
  FeeContractPayload,
  FeeProposalPayload,
  LetterheadPayload,
  ReceiptPayload,
} from "./document-schemas";
import { numberToArabicWordsSar } from "./arabic-tafqeet";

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
    includeStamp: false,
    includeSignatureImage: false,
  };
}

export function createDefaultFeeContract(
  fromProposal?: Partial<FeeProposalPayload> & { subject?: string }
): FeeContractPayload {
  const baseAmount = fromProposal?.baseAmount ?? SCOPE_PRESETS[0].defaultAmount;
  const includeVat = fromProposal?.includeVat ?? false;
  const vatRate = fromProposal?.vatRate ?? 15;
  const total = includeVat
    ? Math.round(baseAmount * (1 + vatRate / 100) * 100) / 100
    : baseAmount;

  return {
    clientTitle: fromProposal?.clientTitle || "السيد / السيدة",
    clientIdNumber: "",
    clientAddress: "مدينة الرياض",
    najizAgencyNumber: "",
    caseSummary:
      fromProposal?.subject
        ? `رغبة الطرف الثاني في توكيل الطرف الأول لتقديم الخدمات القانونية المتعلقة بـ (${fromProposal.subject})، وقد تلاقت إرادة الطرفين وهما بكامل الأهلية الشرعية والنظامية على إبرام هذا العقد وفق البنود التالية:`
        : "رغبة الطرف الثاني في الاستعانة بخبرات الطرف الأول في تقديم الخدمات القانونية والتمثيل النظامي، وقد تلاقت إرادة الطرفين وهما بكامل الأهلية الشرعية والنظامية على إبرام هذا العقد وفق البنود التالية:",
    scopeItems:
      fromProposal?.scopeItems && fromProposal.scopeItems.length > 0
        ? [...fromProposal.scopeItems]
        : [...SCOPE_PRESETS[0].items],
    baseAmount,
    includeVat,
    vatRate,
    amountInWords: numberToArabicWordsSar(total),
    milestones:
      fromProposal?.milestones && fromProposal.milestones.length > 0
        ? fromProposal.milestones.map((m) => ({ ...m }))
        : [
            {
              label: "الدفعة الأولى",
              percentage: 50,
              amount: Math.round(total * 0.5 * 100) / 100,
              dueCondition: "تُدفع مقدماً عند توقيع هذا العقد ومباشرة العمل",
            },
            {
              label: "الدفعة الثانية",
              percentage: 50,
              amount: Math.round(total * 0.5 * 100) / 100,
              dueCondition: "تُدفع عند إنجاز الإجراء الأساسي المتفق عليه",
            },
          ],
    lawyerObligations: [
      "بذل العناية المهنية القصوى في دراسة الملف وتنفيذ نطاق العمل وفق الأنظمة السعودية وأصول مهنة المحاماة.",
      "إطلاع الطرف الثاني على المستجدات الجوهرية في سير الإجراءات أولاً بأول عبر القنوات المعتمدة (واتساب / البريد الإلكتروني).",
      "المحافظة التامة على سرية جميع المستندات والمعلومات المقدمة من الطرف الثاني.",
    ],
    clientObligations: [
      "تزويد الطرف الأول بكافة المستندات والمعلومات الصحيحة واللازمة وإصدار الوكالة الشرعية المطلوبة عبر ناجز.",
      "سداد الأتعاب المتفق عليها في مواعيد استحقاقها المحددة في هذا العقد.",
      "تحمل أي رسوم حكومية أو قضائية أو تكاليف خبراء أو ترجمة معتمدة تفرضها الجهات المختصة.",
    ],
    confidentialityClause:
      "يلتزم الطرفان بالمحافظة على سرية هذا العقد وجميع المستندات والبيانات المتبادلة بينهما، وعدم إفشائها لأي طرف ثالث إلا بمقتضى النظام أو بموافقة خطية مسبقة.",
    terminationClause:
      "يُعد التزام الطرف الأول التزاماً ببذل عناية مهنية وليس بتحقيق نتيجة، وفي حال رغبة الطرف الثاني في إنهاء العقد قبل إتمامه يستحق الطرف الأول أتعابه كاملة عن المراحل المنجزة وما بُذل من جهد مهني.",
    jurisdictionClause:
      "يخضع هذا العقد ويفسّر وفق الأنظمة المعمول بها في المملكة العربية السعودية، وتختص المحاكم المختصة بمدينة الرياض بالفصل في أي نزاع قد ينشأ عنه لا قدر الله.",
    showSignature: true,
    includeStamp: false,
    includeSignatureImage: false,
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
    includeStamp: false,
    includeSignatureImage: false,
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
    amountInWords: numberToArabicWordsSar(amount),
    paymentMethod: "تحويل بنكي",
    paymentFor,
    relatedDocNumber,
    notes: "تم استلام المبلغ الموضح أعلاه وفق عقد الأتعاب المعتمد بين الطرفين.",
    showSignature: true,
    includeStamp: false,
    includeSignatureImage: false,
  };
}
