"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  FilePenLine,
  FileSignature,
  Loader2,
  MessageCircle,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
  generateDocNumber,
  type DocTypeValue,
  type FeeContractPayload,
  type FeeProposalPayload,
  type LetterheadPayload,
  type ReceiptPayload,
} from "@/lib/document-schemas";
import {
  SCOPE_PRESETS,
  createDefaultFeeContract,
  createDefaultFeeProposal,
  createDefaultLetterhead,
  createDefaultReceipt,
} from "@/lib/document-presets";
import { formatSar } from "@/lib/date-utils";
import { numberToArabicWordsSar } from "@/lib/arabic-tafqeet";
import { FeeProposalPreview } from "@/components/admin/fee-proposal-preview";
import { FeeContractPreview } from "@/components/admin/fee-contract-preview";
import { LetterheadPreview } from "@/components/admin/letterhead-preview";
import { ReceiptPreview } from "@/components/admin/receipt-preview";
import { ScaledA4Preview } from "@/components/admin/scaled-a4-preview";
import { cn } from "@/lib/utils";

type DocType = DocTypeValue;
type DocStatus = "DRAFT" | "SENT" | "ACCEPTED" | "PAID" | "ARCHIVED";

export interface StudioInitialDocument {
  id?: string;
  docNumber?: string;
  type: DocType;
  status?: DocStatus;
  clientName?: string;
  clientPhone?: string;
  subject?: string;
  consultationId?: string | null;
  issuedAt?: string;
  payload?: Record<string, unknown>;
}

function normalizePhoneForWa(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("05")) return `966${digits.slice(1)}`;
  if (digits.startsWith("5") && digits.length === 9) return `966${digits}`;
  return digits;
}

export function DocumentStudio({
  initial,
}: {
  initial: StudioInitialDocument;
}) {
  const router = useRouter();
  const isEditing = Boolean(initial.id);

  const [docId, setDocId] = React.useState<string | undefined>(initial.id);
  const [docNumber, setDocNumber] = React.useState<string>(
    initial.docNumber || generateDocNumber(initial.type)
  );
  const [docType, setDocType] = React.useState<DocType>(initial.type);
  const [status, setStatus] = React.useState<DocStatus>(
    initial.status || "DRAFT"
  );
  const [clientName, setClientName] = React.useState(initial.clientName || "");
  const [clientPhone, setClientPhone] = React.useState(
    initial.clientPhone || ""
  );
  const [subject, setSubject] = React.useState(
    initial.subject ||
      (initial.type === "FEE_PROPOSAL" || initial.type === "FEE_CONTRACT"
        ? SCOPE_PRESETS[0].defaultSubject
        : initial.type === "LETTERHEAD"
        ? "إشعار ومتابعة إجراءات نظامية"
        : "سند قبض أتعاب خدمات قانونية")
  );
  const [mobileTab, setMobileTab] = React.useState<"edit" | "preview">("edit");
  const [saving, setSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [feePayload, setFeePayload] = React.useState<FeeProposalPayload>(() =>
    initial.type === "FEE_PROPOSAL" && initial.payload
      ? (initial.payload as unknown as FeeProposalPayload)
      : createDefaultFeeProposal()
  );

  const [contractPayload, setContractPayload] =
    React.useState<FeeContractPayload>(() =>
      initial.type === "FEE_CONTRACT" && initial.payload
        ? (initial.payload as unknown as FeeContractPayload)
        : createDefaultFeeContract()
    );

  const [letterPayload, setLetterPayload] = React.useState<LetterheadPayload>(
    () =>
      initial.type === "LETTERHEAD" && initial.payload
        ? (initial.payload as unknown as LetterheadPayload)
        : createDefaultLetterhead()
  );

  const [receiptPayload, setReceiptPayload] = React.useState<ReceiptPayload>(
    () =>
      initial.type === "RECEIPT" && initial.payload
        ? (initial.payload as unknown as ReceiptPayload)
        : createDefaultReceipt(initial.clientName || "", 1000)
  );

  const [exclusionsText, setExclusionsText] = React.useState(() =>
    feePayload.exclusions.join("\n")
  );
  const [letterParagraphsText, setLetterParagraphsText] = React.useState(() =>
    letterPayload.paragraphs.join("\n\n")
  );
  const [letterBulletsText, setLetterBulletsText] = React.useState(() =>
    (letterPayload.bullets || []).join("\n")
  );

  function switchDocType(next: DocType) {
    if (isEditing) return;
    setDocType(next);
    setDocNumber(generateDocNumber(next));
    if (next === "FEE_PROPOSAL" || next === "FEE_CONTRACT") {
      setSubject(SCOPE_PRESETS[0].defaultSubject);
    } else if (next === "LETTERHEAD") {
      setSubject("إشعار ومتابعة إجراءات نظامية");
    } else {
      setSubject("سند قبض أتعاب خدمات قانونية");
    }
  }

  function convertProposalToContract() {
    const nextContract = createDefaultFeeContract({
      ...feePayload,
      subject,
    });
    setContractPayload(nextContract);
    setDocId(undefined);
    setDocType("FEE_CONTRACT");
    setDocNumber(generateDocNumber("FEE_CONTRACT"));
    setStatus("DRAFT");
    setSaveMessage("تم تحويل عرض الأتعاب إلى عقد أتعاب رسمي بنجاح — يمكنك مراجعة البنود والطباعة.");
  }

  function applyPaymentSplit(
    split: "50-50" | "100" | "50-25-25",
    base = feePayload.baseAmount,
    includeVat = feePayload.includeVat
  ) {
    const total = includeVat ? base * (1 + (feePayload.vatRate || 15) / 100) : base;
    if (split === "100") {
      setFeePayload((prev) => ({
        ...prev,
        baseAmount: base,
        includeVat,
        milestones: [
          {
            label: "دفعة كاملة",
            percentage: 100,
            amount: Math.round(total * 100) / 100,
            dueCondition: "عند الموافقة على العرض وتوقيع العقد وبدء العمل",
          },
        ],
      }));
    } else if (split === "50-25-25") {
      setFeePayload((prev) => ({
        ...prev,
        baseAmount: base,
        includeVat,
        milestones: [
          {
            label: "الدفعة الأولى",
            percentage: 50,
            amount: Math.round(total * 0.5 * 100) / 100,
            dueCondition: "عند الموافقة على العرض وتوقيع العقد",
          },
          {
            label: "الدفعة الثانية",
            percentage: 25,
            amount: Math.round(total * 0.25 * 100) / 100,
            dueCondition: "عند تقديم اللائحة أو استكمال المرحلة الأولى",
          },
          {
            label: "الدفعة الثالثة",
            percentage: 25,
            amount: Math.round(total * 0.25 * 100) / 100,
            dueCondition: "عند إنجاز العمل المتفق عليه",
          },
        ],
      }));
    } else {
      setFeePayload((prev) => ({
        ...prev,
        baseAmount: base,
        includeVat,
        milestones: [
          {
            label: "الدفعة الأولى",
            percentage: 50,
            amount: Math.round(total * 0.5 * 100) / 100,
            dueCondition: "عند الموافقة على العرض وتوقيع العقد وبدء العمل",
          },
          {
            label: "الدفعة الثانية",
            percentage: 50,
            amount: Math.round(total * 0.5 * 100) / 100,
            dueCondition: "عند إنجاز الإجراء الأساسي أو إعادة تقديم الطلب",
          },
        ],
      }));
    }
  }

  function updateFeeBase(nextBase: number, nextVat = feePayload.includeVat) {
    const safe = Number.isFinite(nextBase) && nextBase >= 0 ? nextBase : 0;
    const total = nextVat ? safe * (1 + (feePayload.vatRate || 15) / 100) : safe;
    setFeePayload((prev) => ({
      ...prev,
      baseAmount: safe,
      includeVat: nextVat,
      milestones: prev.milestones.map((m) => ({
        ...m,
        amount: Math.round(((total * m.percentage) / 100) * 100) / 100,
      })),
    }));
  }

  function updateContractBase(
    nextBase: number,
    nextVat = contractPayload.includeVat
  ) {
    const safe = Number.isFinite(nextBase) && nextBase >= 0 ? nextBase : 0;
    const total = nextVat
      ? Math.round(safe * (1 + (contractPayload.vatRate || 15) / 100) * 100) /
        100
      : safe;
    setContractPayload((prev) => ({
      ...prev,
      baseAmount: safe,
      includeVat: nextVat,
      amountInWords: numberToArabicWordsSar(total),
      milestones: prev.milestones.map((m) => ({
        ...m,
        amount: Math.round(((total * m.percentage) / 100) * 100) / 100,
      })),
    }));
  }

  function getActivePayload() {
    if (docType === "FEE_PROPOSAL") return feePayload;
    if (docType === "FEE_CONTRACT") return contractPayload;
    if (docType === "LETTERHEAD") return letterPayload;
    return {
      ...receiptPayload,
      receivedFrom: receiptPayload.receivedFrom || clientName,
    };
  }

  function getComputedTotal(): number | null {
    if (docType === "FEE_PROPOSAL") {
      return feePayload.includeVat
        ? Math.round(
            feePayload.baseAmount * (1 + (feePayload.vatRate || 15) / 100) * 100
          ) / 100
        : feePayload.baseAmount;
    }
    if (docType === "FEE_CONTRACT") {
      return contractPayload.includeVat
        ? Math.round(
            contractPayload.baseAmount *
              (1 + (contractPayload.vatRate || 15) / 100) *
              100
          ) / 100
        : contractPayload.baseAmount;
    }
    if (docType === "RECEIPT") {
      return receiptPayload.amount;
    }
    return null;
  }

  async function handleSave(nextStatus?: DocStatus) {
    setError(null);
    setSaveMessage(null);

    if (!clientName.trim() || !subject.trim()) {
      setError("يرجى إدخال اسم العميل وموضوع المستند قبل الحفظ.");
      return null;
    }

    setSaving(true);
    try {
      const targetStatus = nextStatus ?? status;
      const body = {
        type: docType,
        status: targetStatus,
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        subject: subject.trim(),
        totalAmount: getComputedTotal(),
        consultationId: initial.consultationId || null,
        payload: getActivePayload(),
      };

      const url = docId
        ? `/api/admin/documents/${docId}`
        : "/api/admin/documents";
      const method = docId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "تعذر حفظ المستند.");
        return null;
      }

      const saved = json.document;
      if (saved?.docNumber) setDocNumber(saved.docNumber);
      if (nextStatus) setStatus(nextStatus);

      if (!docId && saved?.id && !String(saved.id).startsWith("local-")) {
        setDocId(saved.id);
        router.replace(`/admin/documents/${saved.id}`);
      }

      setSaveMessage(
        json.dbConfigured === false
          ? "تم تجهيز المستند للمعاينة والطباعة (اربط قاعدة بيانات Neon لحفظه دائماً)."
          : "تم حفظ المستند بنجاح في أرشيف المكتب."
      );
      return saved;
    } catch {
      setError("حدث خطأ في الاتصال بالخادم أثناء الحفظ.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handlePrintPdf() {
    if (docId && !docId.startsWith("local-")) {
      const saved = await handleSave();
      if (saved) {
        window.open(`/admin/documents/${docId}/print`, "_blank");
        return;
      }
    }
    setMobileTab("preview");
    setTimeout(() => window.print(), 120);
  }

  function buildWhatsAppShareUrl(): string {
    const waPhone = normalizePhoneForWa(clientPhone);
    const total = getComputedTotal();
    const lines = [
      `السلام عليكم ورحمة الله،`,
      `مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية`,
      `مرفق لكم ${DOC_TYPE_LABELS[docType]} (مرجع: ${docNumber})`,
      `• الموضوع: ${subject}`,
      total !== null ? `• المبلغ الإجمالي: ${formatSar(total)}` : null,
      `يسعدنا تواصلكم لأي استفسار.`,
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join("\n"));
    return waPhone
      ? `https://wa.me/${waPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-4 sm:py-6 print:max-w-none print:p-0 print:m-0">
      <div className="no-print mb-4 sm:mb-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3.5 rounded-2xl border border-border bg-white p-3.5 sm:p-4 shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base sm:text-xl font-extrabold text-navy">
              {isEditing
                ? `تعديل ${DOC_TYPE_LABELS[docType]}`
                : `إنشاء ${DOC_TYPE_LABELS[docType]} جديد`}
            </h1>
            <span
              dir="ltr"
              className="rounded-full bg-sand-light border border-gold/40 px-2.5 py-0.5 text-xs font-mono font-bold text-navy"
            >
              {docNumber}
            </span>
          </div>
          <p className="text-xs text-muted mt-1">
            معاينة حية على الورق الرسمي A4 بخط Geeza Pro — جاهز للطباعة أو واتساب
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as DocStatus)}
            aria-label="حالة المستند"
            className="h-10 w-full sm:w-auto rounded-lg border border-border bg-[#FAFBFD] px-3 text-xs sm:text-sm font-semibold text-navy"
          >
            {(Object.keys(DOC_STATUS_LABELS) as DocStatus[]).map((k) => (
              <option key={k} value={k}>
                {DOC_STATUS_LABELS[k]}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleSave()}
            disabled={saving}
            className="h-10 w-full sm:w-auto"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>حفظ</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handlePrintPdf}
            className="h-10 w-full sm:w-auto"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة / PDF</span>
          </Button>

          <a
            href={buildWhatsAppShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "whatsapp", size: "sm" }),
              "h-10 w-full sm:w-auto"
            )}
          >
            <MessageCircle className="h-4 w-4" />
            <span>مشاركة واتساب</span>
          </a>
        </div>
      </div>

      {!isEditing && (
        <div className="no-print mb-3.5 sm:mb-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
          {(
            ["FEE_PROPOSAL", "FEE_CONTRACT", "LETTERHEAD", "RECEIPT"] as DocType[]
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchDocType(t)}
              className={cn(
                "rounded-xl border px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap",
                docType === t
                  ? "border-navy bg-navy text-white shadow-sm"
                  : "border-border bg-white text-ink-secondary hover:border-navy/40"
              )}
            >
              {DOC_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      )}

      <div className="no-print sticky top-[102px] lg:top-[68px] z-30 mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-white/95 backdrop-blur-xs p-1.5 shadow-sm xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors",
            mobileTab === "edit"
              ? "bg-navy text-white shadow-2xs"
              : "text-ink-secondary"
          )}
        >
          <FilePenLine className="h-4 w-4" />
          <span>تعديل البيانات</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={cn(
            "inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors",
            mobileTab === "preview"
              ? "bg-navy text-white shadow-2xs"
              : "text-ink-secondary"
          )}
        >
          <Eye className="h-4 w-4" />
          <span>معاينة الورقة A4</span>
        </button>
      </div>

      {error && (
        <div className="no-print mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {saveMessage && (
        <div className="no-print mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,520px)_1fr] items-start print:block">
        <div
          className={cn(
            "no-print space-y-5",
            mobileTab === "preview" && "hidden xl:block"
          )}
        >
          {/* Basic Info */}
          <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
              <h2 className="text-sm font-extrabold text-navy">
                البيانات الأساسية
              </h2>
              {docType === "FEE_PROPOSAL" && (
                <button
                  type="button"
                  onClick={convertProposalToContract}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gold/50 bg-sand-light px-2.5 py-1 text-xs font-extrabold text-navy hover:bg-navy hover:text-white transition-colors cursor-pointer"
                >
                  <FileSignature className="h-3.5 w-3.5" />
                  <span>تحويل إلى عقد أتعاب</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  اسم العميل / الجهة <span className="text-gold-dark">*</span>
                </label>
                <Input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="مثال: الأستاذ أحمد بن عبدالله..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  جوال العميل (لواتساب)
                </label>
                <Input
                  dir="ltr"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                موضوع المستند <span className="text-gold-dark">*</span>
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="موضوع عرض الأتعاب أو العقد أو الخطاب"
              />
            </div>
          </div>

          {/* FEE_PROPOSAL Form */}
          {docType === "FEE_PROPOSAL" && (
            <>
              <div className="rounded-2xl border border-gold/40 bg-sand-light/65 p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-navy">
                  <Sparkles className="h-4 w-4 text-gold-dark" />
                  <span>قوالب جاهزة لنطاق العمل (اضغط للتعبئة الفورية)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SCOPE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSubject(preset.defaultSubject);
                        const next = createDefaultFeeProposal(preset);
                        setFeePayload((prev) => ({
                          ...prev,
                          scopeItems: next.scopeItems,
                          baseAmount: preset.defaultAmount,
                          milestones: next.milestones,
                        }));
                        setExclusionsText(next.exclusions.join("\n"));
                      }}
                      className="rounded-lg border border-navy/15 bg-white px-3 py-1.5 text-xs font-bold text-navy hover:border-navy hover:bg-navy hover:text-white transition-colors cursor-pointer"
                    >
                      {preset.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-3.5">
                <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                  التوجيه والمقدمة
                </h2>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    صفة العميل / المخاطَب
                  </label>
                  <Input
                    value={feePayload.clientTitle}
                    onChange={(e) =>
                      setFeePayload((prev) => ({
                        ...prev,
                        clientTitle: e.target.value,
                      }))
                    }
                    placeholder="السيد / السيدة أو السادة شركة"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    الفقرة التمهيدية للعرض
                  </label>
                  <Textarea
                    rows={3}
                    value={feePayload.introText}
                    onChange={(e) =>
                      setFeePayload((prev) => ({
                        ...prev,
                        introText: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-navy">
                    نطاق الخدمات المشمولة
                  </h2>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setFeePayload((prev) => ({
                        ...prev,
                        scopeItems: [...prev.scopeItems, "بند خدمة جديد..."],
                      }))
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>إضافة بند</span>
                  </Button>
                </div>

                <div className="space-y-2">
                  {feePayload.scopeItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={item}
                        onChange={(e) => {
                          const next = [...feePayload.scopeItems];
                          next[idx] = e.target.value;
                          setFeePayload((prev) => ({
                            ...prev,
                            scopeItems: next,
                          }));
                        }}
                      />
                      <button
                        type="button"
                        aria-label="حذف البند"
                        onClick={() =>
                          setFeePayload((prev) => ({
                            ...prev,
                            scopeItems: prev.scopeItems.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:text-red-600 hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                  الأتعاب المهنية وآلية السداد
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      مبلغ الأتعاب (ريال سعودي)
                    </label>
                    <Input
                      type="number"
                      dir="ltr"
                      min={0}
                      step={100}
                      value={feePayload.baseAmount}
                      onChange={(e) => updateFeeBase(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      مدة صلاحية العرض (أيام)
                    </label>
                    <Input
                      type="number"
                      dir="ltr"
                      min={1}
                      max={90}
                      value={feePayload.validityDays}
                      onChange={(e) =>
                        setFeePayload((prev) => ({
                          ...prev,
                          validityDays: Number(e.target.value) || 7,
                        }))
                      }
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={feePayload.includeVat}
                    onChange={(e) =>
                      updateFeeBase(feePayload.baseAmount, e.target.checked)
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إضافة ضريبة القيمة المضافة (15%)</span>
                </label>

                <div>
                  <span className="block text-xs font-bold text-muted mb-2">
                    تقسيم الدفعات السريع:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => applyPaymentSplit("50-50")}
                      className="rounded-lg border border-border bg-[#FAFBFD] py-2 text-xs font-bold text-navy hover:border-navy cursor-pointer"
                    >
                      50% / 50%
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPaymentSplit("100")}
                      className="rounded-lg border border-border bg-[#FAFBFD] py-2 text-xs font-bold text-navy hover:border-navy cursor-pointer"
                    >
                      100% مقدماً
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPaymentSplit("50-25-25")}
                      className="rounded-lg border border-border bg-[#FAFBFD] py-2 text-xs font-bold text-navy hover:border-navy cursor-pointer"
                    >
                      3 دفعات (50/25/25)
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {feePayload.milestones.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border bg-canvas/50 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-navy">
                        <span>
                          {m.label} ({m.percentage}%)
                        </span>
                        <span dir="ltr">{formatSar(m.amount)}</span>
                      </div>
                      <Input
                        value={m.dueCondition}
                        onChange={(e) => {
                          const next = [...feePayload.milestones];
                          next[idx] = {
                            ...next[idx],
                            dueCondition: e.target.value,
                          };
                          setFeePayload((prev) => ({
                            ...prev,
                            milestones: next,
                          }));
                        }}
                        placeholder="شرط استحقاق الدفعة"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-3">
                <h2 className="text-sm font-extrabold text-navy">
                  الأعمال غير المشمولة والختم والتوقيع
                </h2>
                <Textarea
                  value={exclusionsText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setExclusionsText(val);
                    setFeePayload((prev) => ({
                      ...prev,
                      exclusions: val
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }));
                  }}
                  rows={3}
                  placeholder="كل سطر يظهر كبند مستقل في الأعمال غير المشمولة..."
                />
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={feePayload.showSignature}
                      onChange={(e) =>
                        setFeePayload((prev) => ({
                          ...prev,
                          showSignature: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إظهار خانة التوقيع والاعتماد أسفل الورقة</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(feePayload.includeStamp)}
                      onChange={(e) =>
                        setFeePayload((prev) => ({
                          ...prev,
                          includeStamp: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إدراج الختم الرسمي للمكتب</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(feePayload.includeSignatureImage)}
                      onChange={(e) =>
                        setFeePayload((prev) => ({
                          ...prev,
                          includeSignatureImage: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إدراج التوقيع الرقمي للمحامية</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* FEE_CONTRACT Form (13-Article Formal Saudi Contract) */}
          {docType === "FEE_CONTRACT" && (
            <>
              <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                  ترويسة العقد وبيانات الطرفين
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      مسمّى العقد
                    </label>
                    <Input
                      value={contractPayload.contractTitle || "عقد ترافع"}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          contractTitle: e.target.value,
                        }))
                      }
                      placeholder="عقد ترافع"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      سجل المنشأة القانونية (اختياري)
                    </label>
                    <Input
                      dir="ltr"
                      value={contractPayload.firmLegalEntityNo || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          firmLegalEntityNo: e.target.value,
                        }))
                      }
                      placeholder="رقم السجل إن وُجد"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      لقب الطرف الثاني
                    </label>
                    <Input
                      value={contractPayload.clientTitle}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          clientTitle: e.target.value,
                        }))
                      }
                      placeholder="السيد / السيدة"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      صفة الطرف الثاني
                    </label>
                    <Input
                      value={contractPayload.clientCapacity || "أصالةً عن نفسه"}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          clientCapacity: e.target.value,
                        }))
                      }
                      placeholder="أصالةً عن نفسه / أصالةً عن نفسها"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      رقم الهوية الوطنية / السجل التجاري
                    </label>
                    <Input
                      dir="ltr"
                      value={contractPayload.clientIdNumber || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          clientIdNumber: e.target.value,
                        }))
                      }
                      placeholder="10XXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      المدينة / العنوان
                    </label>
                    <Input
                      value={contractPayload.clientAddress || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          clientAddress: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      المحكمة المختصة
                    </label>
                    <Input
                      value={contractPayload.courtName || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          courtName: e.target.value,
                        }))
                      }
                      placeholder="مثال: محكمة الأحوال الشخصية"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      رقم الوكالة الشرعية (ناجز)
                    </label>
                    <Input
                      dir="ltr"
                      value={contractPayload.najizAgencyNumber || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          najizAgencyNumber: e.target.value,
                        }))
                      }
                      placeholder="45XXXXXXX"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    نص التمهيد
                  </label>
                  <Textarea
                    rows={3}
                    value={contractPayload.caseSummary}
                    onChange={(e) =>
                      setContractPayload((prev) => ({
                        ...prev,
                        caseSummary: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                  البند التاسع: الأتعاب والدفعات والحساب البنكي
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      مبلغ الأتعاب الإجمالي (ر.س)
                    </label>
                    <Input
                      type="number"
                      dir="ltr"
                      min={0}
                      step={500}
                      value={contractPayload.baseAmount}
                      onChange={(e) =>
                        updateContractBase(Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="flex items-center gap-2 text-sm font-semibold text-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contractPayload.includeVat}
                        onChange={(e) =>
                          updateContractBase(
                            contractPayload.baseAmount,
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 accent-navy"
                      />
                      <span>شامل ضريبة 15%</span>
                    </label>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-navy">
                      المبلغ كتابةً (تفقيط)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const total = getComputedTotal() ?? 0;
                        setContractPayload((prev) => ({
                          ...prev,
                          amountInWords: numberToArabicWordsSar(total),
                        }));
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:text-navy cursor-pointer"
                    >
                      <Wand2 className="h-3.5 w-3.5" />
                      <span>تفقيط تلقائي</span>
                    </button>
                  </div>
                  <Input
                    value={contractPayload.amountInWords || ""}
                    onChange={(e) =>
                      setContractPayload((prev) => ({
                        ...prev,
                        amountInWords: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2.5">
                  {contractPayload.milestones.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border bg-canvas/50 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-navy">
                        <span>
                          الدفعة {idx + 1} ({m.percentage}%)
                        </span>
                        <span dir="ltr">{formatSar(m.amount)}</span>
                      </div>
                      <Input
                        value={m.label}
                        onChange={(e) => {
                          const next = [...contractPayload.milestones];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setContractPayload((prev) => ({
                            ...prev,
                            milestones: next,
                          }));
                        }}
                        placeholder="وصف الدفعة (مثل: مقدم أتعاب غير مستردة)"
                      />
                      <Input
                        value={m.dueCondition}
                        onChange={(e) => {
                          const next = [...contractPayload.milestones];
                          next[idx] = {
                            ...next[idx],
                            dueCondition: e.target.value,
                          };
                          setContractPayload((prev) => ({
                            ...prev,
                            milestones: next,
                          }));
                        }}
                        placeholder="موعد / شرط الاستحقاق"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-border">
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      اسم البنك
                    </label>
                    <Input
                      value={contractPayload.bankName || "مصرف الراجحي"}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          bankName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">
                      رقم الحساب / الآيبان (IBAN)
                    </label>
                    <Input
                      dir="ltr"
                      value={contractPayload.bankIban || ""}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          bankIban: e.target.value,
                        }))
                      }
                      placeholder="SA0000000000000000000000"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-5 space-y-3.5">
                <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                  النسخ والختم والتوقيع (البند الثالث عشر)
                </h2>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    عدد نسخ العقد
                  </label>
                  <Input
                    value={contractPayload.copiesCount || "نسختين"}
                    onChange={(e) =>
                      setContractPayload((prev) => ({
                        ...prev,
                        copiesCount: e.target.value,
                      }))
                    }
                    placeholder="نسختين / 3 نسخ"
                  />
                </div>
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={contractPayload.showSignature}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          showSignature: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إظهار خانات التوقيع أسفل العقد</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(contractPayload.includeStamp)}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          includeStamp: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إدراج الختم الرسمي للمكتب</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(contractPayload.includeSignatureImage)}
                      onChange={(e) =>
                        setContractPayload((prev) => ({
                          ...prev,
                          includeSignatureImage: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-navy"
                    />
                    <span>إدراج التوقيع الرقمي للمحامية</span>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* LETTERHEAD Form */}
          {docType === "LETTERHEAD" && (
            <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
              <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                محتوى الخطاب الرسمي
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    تصنيف الخطاب
                  </label>
                  <select
                    value={letterPayload.letterKind}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        letterKind: e.target.value,
                      }))
                    }
                    className="flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3 text-sm text-ink"
                  >
                    <option value="خطاب رسمي">خطاب رسمي</option>
                    <option value="إنذار قانوني">إنذار قانوني</option>
                    <option value="مذكرة إيضاحية">مذكرة إيضاحية</option>
                    <option value="إفادة قانونية">إفادة قانونية</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    صفة المخاطَب
                  </label>
                  <Input
                    value={letterPayload.recipientPrefix}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        recipientPrefix: e.target.value,
                      }))
                    }
                    placeholder="السادة / أو الأستاذ /"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    عبارة التوقير (اختياري)
                  </label>
                  <Input
                    value={letterPayload.recipientSubtitle || ""}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        recipientSubtitle: e.target.value,
                      }))
                    }
                    placeholder="حفظهم الله / المحترمين"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    العبارة الختامية
                  </label>
                  <Input
                    value={letterPayload.closingGreeting}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        closingGreeting: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  نص الخطاب (افصل الفقرات بسطر فارغ)
                </label>
                <Textarea
                  rows={7}
                  value={letterParagraphsText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLetterParagraphsText(val);
                    const parsed = val
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean);
                    setLetterPayload((prev) => ({
                      ...prev,
                      paragraphs: parsed.length > 0 ? parsed : [""],
                    }));
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  نقاط مرقّمة أو مطالبات إضافية (اختياري — كل سطر نقطة)
                </label>
                <Textarea
                  rows={3}
                  value={letterBulletsText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLetterBulletsText(val);
                    setLetterPayload((prev) => ({
                      ...prev,
                      bullets: val
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }));
                  }}
                  placeholder="مثال: سداد المستحقات المالية خلال 5 أيام عمل..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  المرفقات (اختياري)
                </label>
                <Input
                  value={letterPayload.attachmentsNote || ""}
                  onChange={(e) =>
                    setLetterPayload((prev) => ({
                      ...prev,
                      attachmentsNote: e.target.value,
                    }))
                  }
                  placeholder="مثال: صورة الوكالة الشرعية + صورة العقد"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={letterPayload.showSignature}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        showSignature: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إظهار خانة التوقيع والاعتماد أسفل الخطاب</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(letterPayload.includeStamp)}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        includeStamp: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إدراج الختم الرسمي للمكتب</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(letterPayload.includeSignatureImage)}
                    onChange={(e) =>
                      setLetterPayload((prev) => ({
                        ...prev,
                        includeSignatureImage: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إدراج التوقيع الرقمي للمحامية</span>
                </label>
              </div>
            </div>
          )}

          {/* RECEIPT Form */}
          {docType === "RECEIPT" && (
            <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
              <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                بيانات سند القبض
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    المبلغ المستلم (ر.س)
                  </label>
                  <Input
                    type="number"
                    dir="ltr"
                    min={0}
                    value={receiptPayload.amount}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      setReceiptPayload((prev) => ({
                        ...prev,
                        amount: val,
                        amountInWords: numberToArabicWordsSar(val),
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    طريقة الدفع
                  </label>
                  <select
                    value={receiptPayload.paymentMethod}
                    onChange={(e) =>
                      setReceiptPayload((prev) => ({
                        ...prev,
                        paymentMethod: e.target
                          .value as ReceiptPayload["paymentMethod"],
                      }))
                    }
                    className="flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3 text-sm text-ink"
                  >
                    <option value="تحويل بنكي">تحويل بنكي</option>
                    <option value="شبكة (مدى)">شبكة (مدى)</option>
                    <option value="نقداً">نقداً</option>
                    <option value="شيك">شيك</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-navy">
                    المبلغ كتابةً (تفقيط)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setReceiptPayload((prev) => ({
                        ...prev,
                        amountInWords: numberToArabicWordsSar(prev.amount),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:text-navy cursor-pointer"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>تفقيط تلقائي</span>
                  </button>
                </div>
                <Input
                  value={receiptPayload.amountInWords || ""}
                  onChange={(e) =>
                    setReceiptPayload((prev) => ({
                      ...prev,
                      amountInWords: e.target.value,
                    }))
                  }
                  placeholder="مثال: ألف ريال سعودي فقط لا غير"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  وذلك مقابل
                </label>
                <Input
                  value={receiptPayload.paymentFor}
                  onChange={(e) =>
                    setReceiptPayload((prev) => ({
                      ...prev,
                      paymentFor: e.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  مرجع عرض الأتعاب المرتبط (اختياري)
                </label>
                <Input
                  dir="ltr"
                  value={receiptPayload.relatedDocNumber || ""}
                  onChange={(e) =>
                    setReceiptPayload((prev) => ({
                      ...prev,
                      relatedDocNumber: e.target.value,
                    }))
                  }
                  placeholder="QT-2026-001"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  ملاحظات إضافية (اختياري)
                </label>
                <Input
                  value={receiptPayload.notes || ""}
                  onChange={(e) =>
                    setReceiptPayload((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  placeholder="مثال: الدفعة الأولى بموجب حوالة بنكية"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={receiptPayload.showSignature}
                    onChange={(e) =>
                      setReceiptPayload((prev) => ({
                        ...prev,
                        showSignature: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إظهار خانة التوقيع والختم أسفل السند</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(receiptPayload.includeStamp)}
                    onChange={(e) =>
                      setReceiptPayload((prev) => ({
                        ...prev,
                        includeStamp: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إدراج الختم الرسمي للمكتب</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(receiptPayload.includeSignatureImage)}
                    onChange={(e) =>
                      setReceiptPayload((prev) => ({
                        ...prev,
                        includeSignatureImage: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-navy"
                  />
                  <span>إدراج التوقيع الرقمي للمحامية</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Live Responsive A4 Preview */}
        <div
          className={cn(
            "min-w-0 pb-8 print:block print:overflow-visible print:p-0",
            mobileTab === "edit" && "hidden xl:block print:block"
          )}
        >
          <ScaledA4Preview>
            {docType === "FEE_PROPOSAL" && (
              <FeeProposalPreview
                docNumber={docNumber}
                clientName={clientName}
                subject={subject}
                issuedAt={initial.issuedAt}
                payload={feePayload}
              />
            )}
            {docType === "FEE_CONTRACT" && (
              <FeeContractPreview
                docNumber={docNumber}
                clientName={clientName}
                clientPhone={clientPhone}
                subject={subject}
                issuedAt={initial.issuedAt}
                payload={contractPayload}
              />
            )}
            {docType === "LETTERHEAD" && (
              <LetterheadPreview
                docNumber={docNumber}
                clientName={clientName}
                subject={subject}
                issuedAt={initial.issuedAt}
                payload={letterPayload}
              />
            )}
            {docType === "RECEIPT" && (
              <ReceiptPreview
                docNumber={docNumber}
                clientName={clientName}
                subject={subject}
                issuedAt={initial.issuedAt}
                payload={{
                  ...receiptPayload,
                  receivedFrom: receiptPayload.receivedFrom || clientName,
                }}
              />
            )}
          </ScaledA4Preview>
        </div>
      </div>
    </div>
  );
}
