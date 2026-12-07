import * as React from "react";
import { FIRM } from "@/data/firm";
import { formatGregorianAr, formatHijriAr } from "@/lib/date-utils";

export function A4LetterheadSheet({
  docNumber,
  docLabel,
  issuedAt,
  children,
}: {
  docNumber: string;
  docLabel: string;
  issuedAt?: Date | string;
  children: React.ReactNode;
}) {
  const dateObj = issuedAt ? new Date(issuedAt) : new Date();
  const hijri = formatHijriAr(dateObj);
  const gregorian = formatGregorianAr(dateObj);

  return (
    <div className="a4-sheet mx-auto overflow-hidden rounded-xl border border-navy/15 shadow-xl">
      {/* Top Royal Navy & Gold Brand Accent Bar */}
      <div className="h-3 w-full bg-navy" />
      <div className="h-[3px] w-full bg-gold" />

      {/* Official Letterhead Header */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-b border-gold/45 px-10 py-6 bg-white">
        <div className="space-y-1">
          <p className="text-base font-extrabold text-navy leading-tight">
            مكتب {FIRM.shortNameAr}
          </p>
          <p className="text-xs font-semibold text-gold-dark">
            للمحاماة والاستشارات القانونية
          </p>
          <p className="text-[11px] text-muted">
            ترخيص المحاماة رقم: {FIRM.licenseNumber}
          </p>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-navy.png"
          alt={FIRM.nameAr}
          className="h-16 w-auto object-contain"
        />

        <div className="text-left" dir="ltr">
          <p className="text-xs font-bold text-navy leading-snug">
            Mona Abdulrahman Al Ali
          </p>
          <p className="text-[11px] text-muted">
            Law Firm &amp; Legal Consultancy
          </p>
          <p className="text-[11px] text-gold-dark font-semibold">
            License No. {FIRM.licenseNumber}
          </p>
        </div>
      </div>

      {/* Document Meta Strip (Reference Number, Type, Dates) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 bg-sand-light/70 px-10 py-2.5 text-xs border-b border-gold/30">
        <div className="flex items-center gap-4">
          <span className="font-bold text-navy">
            الرقم المرجعي:{" "}
            <span dir="ltr" className="font-mono text-navy-mid">
              {docNumber}
            </span>
          </span>
          <span className="rounded-full bg-navy px-2.5 py-0.5 text-[11px] font-bold text-sand">
            {docLabel}
          </span>
        </div>
        <div className="flex items-center gap-3 text-ink-secondary">
          {hijri && <span>التاريخ الهجري: {hijri}</span>}
          <span className="text-gold-dark">|</span>
          <span>الموافق: {gregorian}</span>
        </div>
      </div>

      {/* Subtle Centered Calligraphic Scales Watermark */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/emblem-navy.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-[320px] -translate-x-1/2 -translate-y-1/2 opacity-[0.035] select-none"
      />

      {/* Document Body */}
      <div className="relative z-10 flex-1 px-10 py-7 text-[13.5px] leading-[1.85] text-ink">
        {children}
      </div>

      {/* Official Letterhead Footer */}
      <footer className="relative z-10 mt-auto border-t-2 border-gold bg-navy px-10 py-4 text-[11.5px] text-white/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{FIRM.cityAr}</span>
          <span dir="ltr">Tel / WhatsApp: {FIRM.phoneDisplay}</span>
          <span dir="ltr">{FIRM.email}</span>
          <span className="text-sand font-semibold">
            ترخيص رقم {FIRM.licenseNumber}
          </span>
        </div>
      </footer>
    </div>
  );
}
