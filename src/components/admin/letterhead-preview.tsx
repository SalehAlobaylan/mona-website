import { FIRM } from "@/data/firm";
import type { LetterheadPayload } from "@/lib/document-schemas";
import { A4LetterheadSheet } from "@/components/admin/a4-letterhead-sheet";

export function LetterheadPreview({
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
  payload: LetterheadPayload;
}) {
  return (
    <A4LetterheadSheet
      docNumber={docNumber}
      docLabel={payload.letterKind || "خطاب رسمي"}
      issuedAt={issuedAt}
    >
      {/* Recipient */}
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <p className="text-base font-extrabold text-navy">
          {payload.recipientPrefix} {clientName || "—"}
        </p>
        {payload.recipientSubtitle && (
          <span className="text-sm font-bold text-ink-secondary">
            {payload.recipientSubtitle}
          </span>
        )}
      </div>

      {/* Greeting */}
      <p className="mb-5 font-semibold text-navy">{payload.greeting}</p>

      {/* Subject Box */}
      <div className="mb-6 rounded-lg border-r-4 border-navy bg-sand-light/65 px-4 py-2.5">
        <p className="font-extrabold text-navy">
          الموضوع: <span className="font-bold">{subject || "—"}</span>
        </p>
      </div>

      {/* Body Paragraphs */}
      <div className="space-y-4 text-[14px] leading-[2] text-ink">
        {payload.paragraphs.map((p, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {p}
          </p>
        ))}
      </div>

      {/* Optional Bullets */}
      {payload.bullets && payload.bullets.filter(Boolean).length > 0 && (
        <ul className="my-5 space-y-2 pr-4 text-[14px] text-ink">
          {payload.bullets.filter(Boolean).map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Attachments */}
      {payload.attachmentsNote && (
        <div className="mt-6 rounded-lg border border-border bg-slate-50 px-4 py-2.5 text-xs text-ink-secondary">
          <strong className="text-navy">المرفقات: </strong>
          {payload.attachmentsNote}
        </div>
      )}

      {/* Closing Greeting */}
      <p className="mt-8 font-semibold text-navy">{payload.closingGreeting}</p>

      {/* Signature Block */}
      {payload.showSignature && (
        <div className="mt-10 flex justify-end avoid-break">
          <div className="min-w-[240px] border-t border-gold/50 pt-4 text-center">
            <p className="font-extrabold text-navy">{FIRM.shortNameAr}</p>
            <p className="text-xs text-ink-secondary mt-0.5">
              للمحاماة والاستشارات القانونية
            </p>
            <p className="text-[11px] text-muted mt-0.5">
              ترخيص رقم: {FIRM.licenseNumber}
            </p>
          </div>
        </div>
      )}
    </A4LetterheadSheet>
  );
}
