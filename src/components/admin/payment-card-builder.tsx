"use client";

import * as React from "react";
import { Check, Copy, CreditCard, MessageCircle, Printer } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { FIRM } from "@/data/firm";
import { formatSar } from "@/lib/date-utils";
import { numberToArabicWordsSar } from "@/lib/arabic-tafqeet";
import { cn } from "@/lib/utils";

const IBAN_STORAGE_KEY = "mona_firm_iban";
const BANK_STORAGE_KEY = "mona_firm_bank_name";
const HOLDER_STORAGE_KEY = "mona_firm_account_holder";

function formatIbanGroups(iban: string): string {
  const clean = iban.replace(/\s+/g, "").toUpperCase();
  if (!clean) return "SA00 0000 0000 0000 0000 0000";
  return clean.replace(/(.{4})/g, "$1 ").trim();
}

export function PaymentCardBuilder() {
  const [clientName, setClientName] = React.useState("");
  const [reference, setReference] = React.useState("QT-2026-001");
  const [amount, setAmount] = React.useState<number>(1000);
  const [purpose, setPurpose] = React.useState(
    "الدفعة الأولى — أتعاب خدمات قانونية"
  );
  const [bankName, setBankName] = React.useState<string>(FIRM.bankName);
  const [accountHolder, setAccountHolder] = React.useState<string>(
    FIRM.accountHolder
  );
  const [iban, setIban] = React.useState<string>(FIRM.iban);
  const [copiedIban, setCopiedIban] = React.useState(false);
  const [copiedMsg, setCopiedMsg] = React.useState(false);

  React.useEffect(() => {
    try {
      const sIban = window.localStorage.getItem(IBAN_STORAGE_KEY);
      const sBank = window.localStorage.getItem(BANK_STORAGE_KEY);
      const sHolder = window.localStorage.getItem(HOLDER_STORAGE_KEY);
      if (sIban) setIban(sIban);
      if (sBank) setBankName(sBank);
      if (sHolder) setAccountHolder(sHolder);
    } catch {
      // Ignore storage errors
    }
  }, []);

  function persistBank(nextBank: string, nextHolder: string, nextIban: string) {
    try {
      window.localStorage.setItem(BANK_STORAGE_KEY, nextBank);
      window.localStorage.setItem(HOLDER_STORAGE_KEY, nextHolder);
      window.localStorage.setItem(IBAN_STORAGE_KEY, nextIban);
    } catch {
      // Ignore storage errors
    }
  }

  const amountWords = numberToArabicWordsSar(amount);

  function buildPaymentText(): string {
    return [
      `السلام عليكم ورحمة الله وبركاته،`,
      clientName ? `الأستاذ/ة ${clientName} المحترم/ة،` : null,
      `نرفق لكم بطاقة بيانات التحويل البنكي لمكتب ${FIRM.shortNameAr}:`,
      `• المبلغ المستحق: ${formatSar(amount)}`,
      amountWords ? `• كتابةً: ${amountWords}` : null,
      purpose ? `• مقابل: ${purpose}` : null,
      reference ? `• المرجع: ${reference}` : null,
      `• البنك: ${bankName}`,
      `• اسم الحساب: ${accountHolder}`,
      `• رقم الآيبان (IBAN): ${iban.replace(/\s+/g, "").toUpperCase() || "—"}`,
      `نرجو تزويدنا بإيصال الحوالة بعد السداد لإصدار سند القبض.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  async function copyIban() {
    const raw = iban.replace(/\s+/g, "").toUpperCase();
    if (!raw) return;
    await navigator.clipboard.writeText(raw);
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 1800);
  }

  async function copyMessage() {
    await navigator.clipboard.writeText(buildPaymentText());
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 1800);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,440px)_1fr] items-start">
      {/* Inputs */}
      <div className="no-print rounded-2xl border border-border bg-white p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-border pb-2.5">
          <CreditCard className="h-4 w-4 text-gold-dark" />
          <h2 className="text-sm font-extrabold text-navy">
            بيانات بطاقة السداد والتحويل البنكي
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-navy mb-1.5">
              اسم العميل (اختياري)
            </label>
            <Input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="مثال: الأستاذ فهد..."
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy mb-1.5">
              المبلغ المطلوب (ر.س)
            </label>
            <Input
              type="number"
              dir="ltr"
              min={0}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-navy mb-1.5">
              المرجع (عرض الأتعاب / العقد)
            </label>
            <Input
              dir="ltr"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="QT-2026-001"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-navy mb-1.5">
              اسم البنك (يُحفظ تلقائياً)
            </label>
            <Input
              value={bankName}
              onChange={(e) => {
                setBankName(e.target.value);
                persistBank(e.target.value, accountHolder, iban);
              }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-navy mb-1.5">
            وذلك مقابل
          </label>
          <Input value={purpose} onChange={(e) => setPurpose(e.target.value)} />
        </div>

        <div>
          <label className="block text-xs font-bold text-navy mb-1.5">
            اسم صاحب الحساب البنكي (يُحفظ تلقائياً)
          </label>
          <Input
            value={accountHolder}
            onChange={(e) => {
              setAccountHolder(e.target.value);
              persistBank(bankName, e.target.value, iban);
            }}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-navy mb-1.5">
            رقم الآيبان IBAN (يُحفظ في جهازك تلقائياً)
          </label>
          <Input
            dir="ltr"
            value={iban}
            onChange={(e) => {
              setIban(e.target.value);
              persistBank(bankName, accountHolder, e.target.value);
            }}
            placeholder="SA0000000000000000000000"
            className="font-mono"
          />
        </div>
      </div>

      {/* Branded Card Preview */}
      <div className="space-y-4">
        <div
          className="overflow-hidden rounded-2xl border border-navy/15 bg-white shadow-lg"
          style={{
            fontFamily:
              '"Geeza Pro", "GeezaPro", "Helvetica Neue", Helvetica, var(--font-ibm-arabic), sans-serif',
          }}
        >
          <div className="bg-navy px-6 py-5 text-white flex items-center justify-between gap-4 border-b-2 border-gold">
            <div>
              <span className="inline-block rounded-full bg-sand/15 border border-sand/30 px-2.5 py-0.5 text-[11px] font-bold text-sand mb-1.5">
                بطاقة سداد وتحويل بنكي
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                مكتب {FIRM.shortNameAr}
              </h3>
              <p className="text-xs text-white/75">
                للمحاماة والاستشارات القانونية — ترخيص رقم {FIRM.licenseNumber}
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-white.png"
              alt={FIRM.nameAr}
              className="h-12 w-auto object-contain shrink-0"
            />
          </div>

          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/40 bg-sand-light/65 px-5 py-4">
              <div>
                <span className="block text-xs font-bold text-gold-dark">
                  المبلغ المستحق للسداد
                </span>
                <strong className="text-2xl font-extrabold text-navy" dir="ltr">
                  {formatSar(amount)}
                </strong>
                {amountWords && (
                  <p className="text-xs font-semibold text-ink-secondary mt-1">
                    {amountWords}
                  </p>
                )}
              </div>
              {reference && (
                <div className="text-left">
                  <span className="block text-[11px] text-muted">المرجع</span>
                  <span
                    dir="ltr"
                    className="inline-block rounded-lg bg-navy px-3 py-1 font-mono text-xs font-bold text-sand mt-0.5"
                  >
                    {reference}
                  </span>
                </div>
              )}
            </div>

            <div className="divide-y divide-border rounded-xl border border-border text-sm">
              {clientName && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs font-bold text-muted">العميل</span>
                  <strong className="text-navy">{clientName}</strong>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-xs font-bold text-muted">مقابل</span>
                <span className="text-ink font-semibold text-left">
                  {purpose}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-xs font-bold text-muted">البنك</span>
                <strong className="text-navy">{bankName}</strong>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-xs font-bold text-muted">اسم الحساب</span>
                <span className="text-ink font-semibold text-left">
                  {accountHolder}
                </span>
              </div>
              <div className="bg-slate-50 px-4 py-3.5">
                <span className="block text-[11px] font-bold text-muted mb-1">
                  رقم الآيبان (IBAN)
                </span>
                <p
                  dir="ltr"
                  className="font-mono text-sm sm:text-base font-extrabold tracking-wider text-navy text-center break-all"
                >
                  {formatIbanGroups(iban)}
                </p>
              </div>
            </div>

            <p className="text-center text-xs text-muted">
              يرجى إرسال صورة إيصال التحويل عبر واتساب ({FIRM.phoneDisplay})
              لإصدار سند القبض ومباشرة العمل.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="no-print grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyIban}
            className="h-10"
          >
            {copiedIban ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copiedIban ? "تم نسخ الآيبان" : "نسخ الآيبان"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyMessage}
            className="h-10"
          >
            {copiedMsg ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copiedMsg ? "تم نسخ النص" : "نسخ لواتساب"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => window.print()}
            className="h-10"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة / PDF</span>
          </Button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(buildPaymentText())}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "whatsapp", size: "sm" }),
              "h-10"
            )}
          >
            <MessageCircle className="h-4 w-4" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </div>
  );
}
