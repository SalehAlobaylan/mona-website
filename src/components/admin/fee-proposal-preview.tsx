import { FIRM } from "@/data/firm";
import { formatSar } from "@/lib/date-utils";
import type { FeeProposalPayload } from "@/lib/document-schemas";
import { A4LetterheadSheet } from "@/components/admin/a4-letterhead-sheet";

export function FeeProposalPreview({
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
  payload: FeeProposalPayload;
}) {
  const vatAmount = payload.includeVat
    ? (payload.baseAmount * (payload.vatRate || 15)) / 100
    : 0;
  const grandTotal = payload.baseAmount + vatAmount;

  return (
    <A4LetterheadSheet
      docNumber={docNumber}
      docLabel="عرض أتعاب مهنية"
      issuedAt={issuedAt}
    >
      {/* Title Banner */}
      <div className="mb-5 text-center">
        <h1 className="text-xl font-extrabold text-navy">
          عرض أتعاب خدمات قانونية
        </h1>
        <p className="mt-1 text-sm font-semibold text-gold-dark">{subject}</p>
      </div>

      {/* Recipient Block */}
      <div className="mb-4 rounded-xl border border-gold/35 bg-sand-light/45 px-5 py-3">
        <p className="font-bold text-navy">
          {payload.clientTitle || "السيد / السيدة"}:{" "}
          <span>{clientName || "—"}</span>
          <span className="mr-2 font-normal text-ink-secondary">المحترم/ة</span>
        </p>
      </div>

      {/* Intro */}
      <p className="mb-5 text-ink-secondary">{payload.introText}</p>

      {/* Scope of Services */}
      <div className="mb-5 avoid-break">
        <h2 className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-navy border-b border-gold/40 pb-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-gold-dark" />
          أولاً: نطاق الخدمات المشمولة
        </h2>
        <ol className="space-y-1.5 pr-4 list-decimal text-ink">
          {payload.scopeItems.map((item, idx) => (
            <li key={idx} className="pr-1">
              {item}
            </li>
          ))}
        </ol>
      </div>

      {/* Fees & Payment Schedule */}
      <div className="mb-5 avoid-break">
        <h2 className="mb-2.5 flex items-center gap-2 text-sm font-extrabold text-navy border-b border-gold/40 pb-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-gold-dark" />
          ثانياً: الأتعاب المهنية وآلية السداد
        </h2>

        <div className="rounded-xl border border-navy/15 overflow-hidden mb-3">
          <div className="flex items-center justify-between bg-navy px-5 py-3 text-white">
            <span className="text-sm font-bold">
              إجمالي الأتعاب المهنية{" "}
              {payload.includeVat
                ? `(شامل ضريبة القيمة المضافة ${payload.vatRate}%)`
                : "(غير شامل ضريبة القيمة المضافة إن وُجدت)"}
            </span>
            <strong className="text-base text-sand" dir="ltr">
              {formatSar(grandTotal)}
            </strong>
          </div>
          {payload.includeVat && (
            <div className="flex items-center justify-between bg-sand-light/60 px-5 py-2 text-xs text-ink-secondary border-b border-border">
              <span>الأتعاب الأساسية: {formatSar(payload.baseAmount)}</span>
              <span>
                ضريبة القيمة المضافة ({payload.vatRate}%): {formatSar(vatAmount)}
              </span>
            </div>
          )}
          <div className="divide-y divide-border bg-white">
            {payload.milestones.map((m, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-xs sm:text-[13px]"
              >
                <div>
                  <strong className="text-navy">
                    {m.label} ({m.percentage}%):
                  </strong>{" "}
                  <span className="text-ink-secondary">{m.dueCondition}</span>
                </div>
                <strong className="text-navy" dir="ltr">
                  {formatSar(m.amount)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Exclusions */}
      {payload.exclusions.length > 0 && (
        <div className="mb-5 avoid-break">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-navy border-b border-gold/40 pb-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-gold-dark" />
            ثالثاً: الأعمال غير المشمولة في العرض
          </h2>
          <ul className="space-y-1 text-xs sm:text-[13px] text-ink-secondary">
            {payload.exclusions.map((ex, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Closing Notes & Validity */}
      <div className="mb-6 avoid-break rounded-xl bg-sand-light/55 border border-gold/30 p-4 text-xs leading-7 text-ink-secondary space-y-1.5">
        <p className="font-bold text-navy">
          مدة صلاحية العرض: يسري هذا العرض لمدة ({payload.validityDays}) أيام من تاريخ إصداره.
        </p>
        {payload.closingNotes.map((note, idx) => (
          <p key={idx}>• {note}</p>
        ))}
      </div>

      {/* Signature Block */}
      {payload.showSignature && (
        <div className="mt-6 flex items-end justify-between gap-6 border-t border-border pt-5 avoid-break">
          <div>
            <p className="text-xs text-muted mb-1">مقدّم العرض</p>
            <p className="font-extrabold text-navy">
              {FIRM.shortNameAr}
            </p>
            <p className="text-xs text-ink-secondary">
              محامية مرخصة — رقم الترخيص: {FIRM.licenseNumber}
            </p>
          </div>
          <div className="text-left">
            <p className="text-xs text-muted mb-1">موافقة واعتماد العميل</p>
            <p className="text-xs text-ink-secondary">
              الاسم: ....................................
            </p>
            <p className="text-xs text-ink-secondary mt-1">
              التوقيع: ..................................
            </p>
          </div>
        </div>
      )}
    </A4LetterheadSheet>
  );
}
