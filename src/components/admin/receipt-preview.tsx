import { FIRM } from "@/data/firm";
import { formatSar } from "@/lib/date-utils";
import type { ReceiptPayload } from "@/lib/document-schemas";
import { A4LetterheadSheet } from "@/components/admin/a4-letterhead-sheet";

export function ReceiptPreview({
  docNumber,
  clientName,
  subject,
  issuedAt,
  payload,
}: {
  docNumber: string;
  clientName: string;
  subject: string;
  issuedAt?: Date | string;
  payload: ReceiptPayload;
}) {
  return (
    <A4LetterheadSheet
      docNumber={docNumber}
      docLabel="سند قبض أتعاب"
      issuedAt={issuedAt}
    >
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-extrabold text-navy">سند قبض مالي</h1>
        <p className="mt-1 text-sm font-semibold text-gold-dark">{subject}</p>
      </div>

      {/* Amount Highlight */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-navy bg-sand-light/60 px-6 py-4">
        <div>
          <span className="block text-xs font-bold text-gold-dark">
            المبلغ المستلم
          </span>
          <strong className="text-2xl font-extrabold text-navy" dir="ltr">
            {formatSar(payload.amount)}
          </strong>
        </div>
        <div className="text-left">
          <span className="block text-xs text-muted">طريقة الدفع</span>
          <span className="inline-block rounded-full bg-navy px-3.5 py-1 text-xs font-bold text-sand mt-1">
            {payload.paymentMethod}
          </span>
        </div>
      </div>

      {/* Details Table */}
      <div className="mb-6 overflow-hidden rounded-xl border border-border divide-y divide-border text-sm">
        <div className="grid grid-cols-[160px_1fr] bg-white px-5 py-3.5">
          <span className="font-bold text-muted">استلمنا من السيد/ة</span>
          <strong className="text-navy">
            {payload.receivedFrom || clientName || "—"}
          </strong>
        </div>
        {payload.amountInWords && (
          <div className="grid grid-cols-[160px_1fr] bg-slate-50/70 px-5 py-3.5">
            <span className="font-bold text-muted">مبلغ وقدره كتابةً</span>
            <span className="text-ink">{payload.amountInWords}</span>
          </div>
        )}
        <div className="grid grid-cols-[160px_1fr] bg-white px-5 py-3.5">
          <span className="font-bold text-muted">وذلك مقابل</span>
          <span className="text-ink">{payload.paymentFor}</span>
        </div>
        {payload.relatedDocNumber && (
          <div className="grid grid-cols-[160px_1fr] bg-slate-50/70 px-5 py-3.5">
            <span className="font-bold text-muted">مرجع عرض الأتعاب</span>
            <span className="font-mono font-bold text-navy" dir="ltr">
              {payload.relatedDocNumber}
            </span>
          </div>
        )}
        {payload.notes && (
          <div className="grid grid-cols-[160px_1fr] bg-white px-5 py-3.5">
            <span className="font-bold text-muted">ملاحظات</span>
            <span className="text-ink-secondary">{payload.notes}</span>
          </div>
        )}
      </div>

      {payload.showSignature && (
        <div className="mt-10 flex items-end justify-between gap-6 border-t border-border pt-6 avoid-break">
          <div>
            <p className="text-xs text-muted mb-1">المستلم (المكتب)</p>
            <p className="font-extrabold text-navy">{FIRM.shortNameAr}</p>
            <p className="text-xs text-ink-secondary">
              ترخيص رقم: {FIRM.licenseNumber}
            </p>
          </div>
          <div className="text-left">
            <p className="text-xs text-muted mb-1">الختم والتوقيع</p>
            <p className="text-xs text-ink-secondary mt-4">
              ..........................................
            </p>
          </div>
        </div>
      )}
    </A4LetterheadSheet>
  );
}
