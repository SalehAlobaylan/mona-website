"use client";

import * as React from "react";
import { FIRM } from "@/data/firm";

export const STAMP_STORAGE_KEY = "mona_official_stamp_data_url";
export const SIGNATURE_STORAGE_KEY = "mona_official_signature_data_url";

export function OfficialSignatureBlock({
  showSignature = true,
  includeStamp = false,
  includeSignatureImage = false,
  variant = "dual",
  firstPartyLabel = "مقدّم العرض",
  secondPartyLabel = "موافقة واعتماد العميل",
}: {
  showSignature?: boolean;
  includeStamp?: boolean;
  includeSignatureImage?: boolean;
  variant?: "dual" | "single" | "receipt";
  firstPartyLabel?: string;
  secondPartyLabel?: string;
}) {
  const [stampUrl, setStampUrl] = React.useState<string | null>(null);
  const [signatureUrl, setSignatureUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      setStampUrl(window.localStorage.getItem(STAMP_STORAGE_KEY));
      setSignatureUrl(window.localStorage.getItem(SIGNATURE_STORAGE_KEY));
    } catch {
      // Ignore storage access errors
    }
  }, [includeStamp, includeSignatureImage]);

  if (!showSignature) return null;

  const stampVisual = includeStamp ? (
    stampUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={stampUrl}
        alt="الختم الرسمي للمكتب"
        className="h-24 w-24 object-contain opacity-90 select-none"
      />
    ) : (
      <div
        aria-label="الختم الرسمي"
        className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-[2.5px] border-double border-navy/80 bg-white/70 p-2 text-center text-navy/85 select-none -rotate-6"
      >
        <span className="text-[8px] font-bold leading-tight">
          مكتب المحامية
        </span>
        <span className="text-[9px] font-extrabold leading-tight my-0.5">
          منى عبدالرحمن العلي
        </span>
        <span className="h-[1px] w-12 bg-gold-dark/70 my-0.5" />
        <span className="text-[7.5px] font-bold">
          ترخيص {FIRM.licenseNumber}
        </span>
        <span className="text-[7px] text-navy/70">الرياض</span>
      </div>
    )
  ) : null;

  const signatureVisual = includeSignatureImage ? (
    signatureUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={signatureUrl}
        alt="التوقيع الرقمي"
        className="h-12 max-w-[160px] object-contain select-none"
      />
    ) : (
      <p className="mt-1 text-base italic font-bold text-navy/85 select-none">
        منى عبدالرحمن العلي
      </p>
    )
  ) : null;

  if (variant === "single") {
    return (
      <div className="mt-10 flex justify-end avoid-break">
        <div className="relative min-w-[260px] border-t border-gold/50 pt-4 text-center">
          <p className="font-extrabold text-navy">{FIRM.shortNameAr}</p>
          <p className="text-xs text-ink-secondary mt-0.5">
            للمحاماة والاستشارات القانونية
          </p>
          <p className="text-[11px] text-muted mt-0.5">
            ترخيص رقم: {FIRM.licenseNumber}
          </p>
          {(signatureVisual || stampVisual) && (
            <div className="mt-3 flex items-center justify-center gap-4">
              {signatureVisual}
              {stampVisual}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === "receipt") {
    return (
      <div className="mt-10 flex items-end justify-between gap-6 border-t border-border pt-6 avoid-break">
        <div>
          <p className="text-xs text-muted mb-1">المستلم (المكتب)</p>
          <p className="font-extrabold text-navy">{FIRM.shortNameAr}</p>
          <p className="text-xs text-ink-secondary">
            ترخيص رقم: {FIRM.licenseNumber}
          </p>
          {signatureVisual && <div className="mt-2">{signatureVisual}</div>}
        </div>
        <div className="flex items-center gap-4">
          {stampVisual}
          {!stampVisual && (
            <div className="text-left">
              <p className="text-xs text-muted mb-1">الختم والتوقيع</p>
              <p className="text-xs text-ink-secondary mt-4">
                ..........................................
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 flex items-end justify-between gap-6 border-t border-border pt-5 avoid-break">
      <div className="flex items-end gap-4">
        <div>
          <p className="text-xs text-muted mb-1">{firstPartyLabel}</p>
          <p className="font-extrabold text-navy">{FIRM.shortNameAr}</p>
          <p className="text-xs text-ink-secondary">
            محامية مرخصة — رقم الترخيص: {FIRM.licenseNumber}
          </p>
          {signatureVisual && <div className="mt-2">{signatureVisual}</div>}
        </div>
        {stampVisual}
      </div>
      <div className="text-left">
        <p className="text-xs text-muted mb-1">{secondPartyLabel}</p>
        <p className="text-xs text-ink-secondary">
          الاسم: ....................................
        </p>
        <p className="text-xs text-ink-secondary mt-1.5">
          التوقيع: ..................................
        </p>
      </div>
    </div>
  );
}
