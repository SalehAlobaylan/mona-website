import { FIRM } from "@/data/firm";
import { formatSar } from "@/lib/date-utils";
import type { FeeContractPayload } from "@/lib/document-schemas";
import { A4LetterheadSheet } from "@/components/admin/a4-letterhead-sheet";
import { OfficialSignatureBlock } from "@/components/admin/official-signature-block";

export function FeeContractPreview({
  docNumber,
  clientName,
  clientPhone,
  subject,
  issuedAt,
  payload,
}: {
  docNumber: string;
  clientName: string;
  clientPhone?: string;
  subject: string;
  issuedAt?: Date | string;
  payload: FeeContractPayload;
}) {
  const vatAmount = payload.includeVat
    ? (payload.baseAmount * (payload.vatRate || 15)) / 100
    : 0;
  const grandTotal = payload.baseAmount + vatAmount;

  return (
    <A4LetterheadSheet
      docNumber={docNumber}
      docLabel="عقد أتعاب محاماة"
      issuedAt={issuedAt}
    >
      {/* Contract Title */}
      <div className="mb-5 text-center">
        <h1 className="text-xl font-extrabold text-navy">
          عقد أتعاب وتقديم خدمات قانونية
        </h1>
        <p className="mt-1 text-sm font-semibold text-gold-dark">{subject}</p>
      </div>

      {/* Parties Box */}
      <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-gold/40 bg-sand-light/45 p-4 text-xs leading-6 avoid-break">
        <div className="space-y-0.5 border-l border-gold/30 pl-3">
          <p className="font-extrabold text-navy">الطرف الأول (المكتب):</p>
          <p className="font-bold text-ink">{FIRM.nameAr}</p>
          <p className="text-ink-secondary">
            ترخيص المحاماة رقم: {FIRM.licenseNumber}
          </p>
          <p className="text-ink-secondary">{FIRM.cityAr}</p>
        </div>
        <div className="space-y-0.5 pr-1">
          <p className="font-extrabold text-navy">الطرف الثاني (العميل):</p>
          <p className="font-bold text-ink">
            {payload.clientTitle || "السيد / السيدة"}: {clientName || "—"}
          </p>
          {payload.clientIdNumber && (
            <p className="text-ink-secondary">
              الهوية / السجل: <span dir="ltr">{payload.clientIdNumber}</span>
            </p>
          )}
          {clientPhone && (
            <p className="text-ink-secondary">
              الجوال: <span dir="ltr">{clientPhone}</span>
            </p>
          )}
          {payload.najizAgencyNumber && (
            <p className="text-ink-secondary">
              رقم الوكالة الشرعية:{" "}
              <span dir="ltr" className="font-bold text-navy">
                {payload.najizAgencyNumber}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Article 1: Preamble */}
      <div className="mb-4 avoid-break">
        <h2 className="mb-1.5 text-sm font-extrabold text-navy border-b border-gold/40 pb-1">
          البند الأول: التمهيد وموضوع العقد
        </h2>
        <p className="text-xs sm:text-[13px] leading-7 text-ink-secondary">
          {payload.caseSummary}
        </p>
      </div>

      {/* Article 2: Scope */}
      <div className="mb-4 avoid-break">
        <h2 className="mb-1.5 text-sm font-extrabold text-navy border-b border-gold/40 pb-1">
          البند الثاني: نطاق الخدمات القانونية
        </h2>
        <ol className="space-y-1 pr-4 list-decimal text-xs sm:text-[13px] text-ink">
          {payload.scopeItems.map((item, idx) => (
            <li key={idx} className="pr-1">
              {item}
            </li>
          ))}
        </ol>
      </div>

      {/* Article 3: Fees & Milestones */}
      <div className="mb-4 avoid-break">
        <h2 className="mb-2 text-sm font-extrabold text-navy border-b border-gold/40 pb-1">
          البند الثالث: الأتعاب المهنية وآلية السداد
        </h2>
        <div className="rounded-xl border border-navy/15 overflow-hidden mb-2">
          <div className="flex items-center justify-between bg-navy px-4 py-2.5 text-white text-xs sm:text-sm">
            <span className="font-bold">
              إجمالي قيمة العقد{" "}
              {payload.includeVat
                ? `(شامل ضريبة القيمة المضافة ${payload.vatRate}%)`
                : "(غير شامل ضريبة القيمة المضافة إن وُجدت)"}
            </span>
            <strong className="text-sand" dir="ltr">
              {formatSar(grandTotal)}
            </strong>
          </div>
          {payload.amountInWords && (
            <div className="bg-sand-light/65 px-4 py-2 text-xs font-bold text-navy border-b border-border">
              مبلغ وقدره كتابةً: {payload.amountInWords}
            </div>
          )}
          <div className="divide-y divide-border bg-white">
            {payload.milestones.map((m, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 px-4 py-2 text-xs"
              >
                <div>
                  <strong className="text-navy">
                    {m.label} ({m.percentage}%):
                  </strong>{" "}
                  <span className="text-ink-secondary">{m.dueCondition}</span>
                </div>
                <strong className="text-navy shrink-0" dir="ltr">
                  {formatSar(m.amount)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Article 4 & 5: Obligations */}
      {(payload.lawyerObligations.length > 0 ||
        payload.clientObligations.length > 0) && (
        <div className="mb-4 grid grid-cols-1 gap-3 avoid-break">
          {payload.lawyerObligations.length > 0 && (
            <div>
              <h2 className="mb-1.5 text-sm font-extrabold text-navy border-b border-gold/40 pb-1">
                البند الرابع: التزامات الطرف الأول (المكتب)
              </h2>
              <ul className="space-y-1 text-xs leading-6 text-ink-secondary">
                {payload.lawyerObligations.map((ob, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                    <span>{ob}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {payload.clientObligations.length > 0 && (
            <div>
              <h2 className="mb-1.5 text-sm font-extrabold text-navy border-b border-gold/40 pb-1">
                البند الخامس: التزامات الطرف الثاني (العميل)
              </h2>
              <ul className="space-y-1 text-xs leading-6 text-ink-secondary">
                {payload.clientObligations.map((ob, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                    <span>{ob}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Article 6: General Clauses */}
      <div className="mb-5 avoid-break rounded-xl bg-sand-light/50 border border-gold/30 p-3.5 text-xs leading-6 text-ink-secondary space-y-1.5">
        <p className="font-extrabold text-navy">
          البند السادس: السرية والإنهاء والاختصاص المكاني
        </p>
        {payload.confidentialityClause && (
          <p>
            <strong className="text-navy">السرية: </strong>
            {payload.confidentialityClause}
          </p>
        )}
        {payload.terminationClause && (
          <p>
            <strong className="text-navy">الإنهاء وبذل العناية: </strong>
            {payload.terminationClause}
          </p>
        )}
        {payload.jurisdictionClause && (
          <p>
            <strong className="text-navy">النظام والاختصاص: </strong>
            {payload.jurisdictionClause}
          </p>
        )}
      </div>

      {/* Signatures */}
      <OfficialSignatureBlock
        showSignature={payload.showSignature}
        includeStamp={payload.includeStamp}
        includeSignatureImage={payload.includeSignatureImage}
        variant="dual"
        firstPartyLabel="الطرف الأول (المكتب)"
        secondPartyLabel="الطرف الثاني (العميل)"
      />
    </A4LetterheadSheet>
  );
}
