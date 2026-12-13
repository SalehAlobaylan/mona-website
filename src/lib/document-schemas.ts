import { z } from "zod";

export const paymentMilestoneSchema = z.object({
  label: z.string().trim().min(1),
  percentage: z.number().min(0).max(100),
  amount: z.number().min(0),
  dueCondition: z.string().trim().min(1),
});

export const feeProposalPayloadSchema = z.object({
  clientTitle: z.string().trim().default("السيد / السيدة"),
  introText: z.string().trim().min(1),
  scopeItems: z.array(z.string().trim().min(1)).min(1),
  baseAmount: z.number().min(0),
  includeVat: z.boolean().default(false),
  vatRate: z.number().default(15),
  milestones: z.array(paymentMilestoneSchema).min(1),
  exclusions: z.array(z.string().trim().min(1)).default([]),
  closingNotes: z.array(z.string().trim().min(1)).default([]),
  validityDays: z.number().int().min(1).max(90).default(7),
  showSignature: z.boolean().default(true),
  includeStamp: z.boolean().optional().default(false),
  includeSignatureImage: z.boolean().optional().default(false),
});

export const feeContractPayloadSchema = z.object({
  contractTitle: z.string().trim().optional().default("عقد ترافع"),
  firmLegalEntityNo: z.string().trim().optional().default(""),
  clientTitle: z.string().trim().default("السيد / السيدة"),
  clientCapacity: z.string().trim().optional().default("أصالةً عن نفسه"),
  clientIdNumber: z.string().trim().optional().default(""),
  clientAddress: z.string().trim().optional().default("مدينة الرياض"),
  courtName: z.string().trim().optional().default("المحكمة المختصة"),
  najizAgencyNumber: z.string().trim().optional().default(""),
  caseSummary: z.string().trim().min(1),
  scopeItems: z.array(z.string().trim().min(1)).default([]),
  baseAmount: z.number().min(0),
  includeVat: z.boolean().default(false),
  vatRate: z.number().default(15),
  amountInWords: z.string().trim().optional().default(""),
  milestones: z.array(paymentMilestoneSchema).min(1),
  bankName: z.string().trim().optional().default("مصرف الراجحي"),
  bankIban: z.string().trim().optional().default(""),
  copiesCount: z.string().trim().optional().default("نسختين"),
  lawyerObligations: z.array(z.string().trim().min(1)).default([]),
  clientObligations: z.array(z.string().trim().min(1)).default([]),
  confidentialityClause: z.string().trim().default(""),
  terminationClause: z.string().trim().default(""),
  jurisdictionClause: z.string().trim().default(""),
  showSignature: z.boolean().default(true),
  includeStamp: z.boolean().optional().default(false),
  includeSignatureImage: z.boolean().optional().default(false),
});

export const letterheadPayloadSchema = z.object({
  letterKind: z.string().trim().default("خطاب رسمي"),
  recipientPrefix: z.string().trim().default("السادة /"),
  recipientSubtitle: z.string().trim().optional().default(""),
  greeting: z.string().trim().default("السلام عليكم ورحمة الله وبركاته،،،"),
  paragraphs: z.array(z.string().trim().min(1)).min(1),
  bullets: z.array(z.string().trim()).default([]),
  attachmentsNote: z.string().trim().optional().default(""),
  closingGreeting: z
    .string()
    .trim()
    .default("وتفضلوا بقبول فائق الاحترام والتقدير،،،"),
  showSignature: z.boolean().default(true),
  includeStamp: z.boolean().optional().default(false),
  includeSignatureImage: z.boolean().optional().default(false),
});

export const receiptPayloadSchema = z.object({
  receivedFrom: z.string().trim().min(1),
  amount: z.number().min(0),
  amountInWords: z.string().trim().optional().default(""),
  paymentMethod: z
    .enum(["تحويل بنكي", "نقداً", "شبكة (مدى)", "شيك"])
    .default("تحويل بنكي"),
  paymentFor: z.string().trim().min(1),
  relatedDocNumber: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
  showSignature: z.boolean().default(true),
  includeStamp: z.boolean().optional().default(false),
  includeSignatureImage: z.boolean().optional().default(false),
});

export type DocTypeValue =
  | "FEE_PROPOSAL"
  | "FEE_CONTRACT"
  | "LETTERHEAD"
  | "RECEIPT";

export const createDocumentSchema = z.object({
  type: z.enum(["FEE_PROPOSAL", "FEE_CONTRACT", "LETTERHEAD", "RECEIPT"]),
  status: z
    .enum(["DRAFT", "SENT", "ACCEPTED", "PAID", "ARCHIVED"])
    .default("DRAFT"),
  clientName: z.string().trim().min(2, "يرجى إدخال اسم العميل"),
  clientPhone: z.string().trim().optional().or(z.literal("")),
  subject: z.string().trim().min(2, "يرجى إدخال موضوع المستند"),
  totalAmount: z.number().min(0).optional().nullable(),
  consultationId: z.string().trim().optional().nullable(),
  payload: z.record(z.string(), z.unknown()),
});

export const updateDocumentSchema = createDocumentSchema.partial();

export type FeeProposalPayload = z.infer<typeof feeProposalPayloadSchema>;
export type FeeContractPayload = z.infer<typeof feeContractPayloadSchema>;
export type LetterheadPayload = z.infer<typeof letterheadPayloadSchema>;
export type ReceiptPayload = z.infer<typeof receiptPayloadSchema>;

export const DOC_TYPE_LABELS: Record<DocTypeValue, string> = {
  FEE_PROPOSAL: "عرض أتعاب",
  FEE_CONTRACT: "عقد أتعاب",
  LETTERHEAD: "خطاب رسمي",
  RECEIPT: "سند قبض",
};

export const DOC_STATUS_LABELS: Record<
  "DRAFT" | "SENT" | "ACCEPTED" | "PAID" | "ARCHIVED",
  string
> = {
  DRAFT: "مسودة",
  SENT: "مُرسل للعميل",
  ACCEPTED: "تمت الموافقة",
  PAID: "تم السداد",
  ARCHIVED: "مؤرشف",
};

export const REQUEST_STATUS_LABELS: Record<
  "NEW" | "REVIEWING" | "SCHEDULED" | "COMPLETED" | "ARCHIVED",
  string
> = {
  NEW: "جديد",
  REVIEWING: "قيد المراجعة",
  SCHEDULED: "تم تحديد موعد",
  COMPLETED: "مكتمل",
  ARCHIVED: "مؤرشف",
};

export function generateDocNumber(
  type: DocTypeValue,
  sequence?: number
): string {
  const year = new Date().getFullYear();
  const prefix =
    type === "FEE_PROPOSAL"
      ? "QT"
      : type === "FEE_CONTRACT"
      ? "CNT"
      : type === "LETTERHEAD"
      ? "REF"
      : "REC";
  const seq = sequence ?? Math.floor(100 + Math.random() * 900);
  return `${prefix}-${year}-${String(seq).padStart(3, "0")}`;
}
