"use client";

import * as React from "react";
import {
  Briefcase,
  CalendarClock,
  Check,
  Copy,
  CreditCard,
  Stamp,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PaymentCardBuilder } from "@/components/admin/payment-card-builder";
import {
  SIGNATURE_STORAGE_KEY,
  STAMP_STORAGE_KEY,
} from "@/components/admin/official-signature-block";
import { numberToArabicWordsSar } from "@/lib/arabic-tafqeet";
import {
  calculateEndOfService,
  calculateStatutoryDeadline,
  type TerminationReason,
} from "@/lib/saudi-legal-calculators";
import { formatSar } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

type ToolTab = "payment" | "tafqeet" | "deadlines" | "eosb" | "stamp";

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function LegalToolsHub() {
  const [activeTab, setActiveTab] = React.useState<ToolTab>("payment");

  // Tafqeet state
  const [tafqeetAmount, setTafqeetAmount] = React.useState<number>(4500);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Statutory Deadline state
  const [startDate, setStartDate] = React.useState<string>(() => todayIso());
  const [durationDays, setDurationDays] = React.useState<number>(30);

  // EOSB state
  const [monthlyWage, setMonthlyWage] = React.useState<number>(8000);
  const [serviceYears, setServiceYears] = React.useState<number>(4);
  const [serviceMonths, setServiceMonths] = React.useState<number>(6);
  const [reason, setReason] =
    React.useState<TerminationReason>("EMPLOYER_OR_EXPIRY");

  // Stamp & Signature local upload state
  const [stampPreview, setStampPreview] = React.useState<string | null>(null);
  const [sigPreview, setSigPreview] = React.useState<string | null>(null);

  React.useEffect(() => {
    try {
      setStampPreview(window.localStorage.getItem(STAMP_STORAGE_KEY));
      setSigPreview(window.localStorage.getItem(SIGNATURE_STORAGE_KEY));
    } catch {
      // Ignore
    }
  }, []);

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore
    }
  }

  function handleImageUpload(
    file: File | undefined,
    storageKey: string,
    setter: (v: string | null) => void
  ) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (dataUrl) {
        try {
          window.localStorage.setItem(storageKey, dataUrl);
        } catch {
          // Ignore quota error
        }
        setter(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  }

  function clearStoredImage(
    storageKey: string,
    setter: (v: string | null) => void
  ) {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setter(null);
  }

  const tafqeetResult = numberToArabicWordsSar(tafqeetAmount);
  const deadline = calculateStatutoryDeadline(startDate, durationDays);
  const eosb = calculateEndOfService({
    monthlyWage,
    years: serviceYears,
    months: serviceMonths,
    reason,
  });

  const tabs: { id: ToolTab; label: string; icon: React.ElementType }[] = [
    { id: "payment", label: "بطاقة الآيبان", icon: CreditCard },
    { id: "tafqeet", label: "تفقيط المبالغ", icon: Type },
    { id: "deadlines", label: "مدد الاعتراض", icon: CalendarClock },
    { id: "eosb", label: "نهاية الخدمة", icon: Briefcase },
    { id: "stamp", label: "الختم والتوقيع", icon: Stamp },
  ];

  return (
    <div className="space-y-6">
      {/* Tool Switcher Pills */}
      <div className="no-print flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap",
                activeTab === t.id
                  ? "border-navy bg-navy text-white shadow-sm"
                  : "border-border bg-white text-ink-secondary hover:border-navy/40 hover:text-navy"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Payment / IBAN Card */}
      {activeTab === "payment" && <PaymentCardBuilder />}

      {/* Tab 2: Arabic Tafqeet */}
      {activeTab === "tafqeet" && (
        <div className="max-w-2xl rounded-2xl border border-border bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              تفقيط المبالغ بالريال السعودي
            </h2>
            <p className="text-xs text-muted mt-0.5">
              تحويل فوري للأرقام إلى صياغة عربية رسمية للعقود وسندات القبض وعروض الأتعاب
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-navy mb-1.5">
              أدخلي المبلغ (ر.س)
            </label>
            <Input
              type="number"
              dir="ltr"
              min={0}
              step="0.5"
              value={tafqeetAmount}
              onChange={(e) => setTafqeetAmount(Number(e.target.value) || 0)}
              className="text-lg font-bold"
            />
          </div>

          <div className="rounded-xl border border-gold/45 bg-sand-light/65 p-5 space-y-2">
            <span className="text-xs font-bold text-gold-dark">
              المبلغ كتابةً:
            </span>
            <p className="text-lg font-extrabold text-navy leading-8">
              {tafqeetResult}
            </p>
            <p className="text-xs text-muted" dir="ltr">
              {formatSar(tafqeetAmount)}
            </p>
          </div>

          <Button
            type="button"
            onClick={() => copyText("tafqeet", tafqeetResult)}
            className="h-11"
          >
            {copiedKey === "tafqeet" ? (
              <>
                <Check className="h-4 w-4" />
                <span>تم نسخ التفقيط</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>نسخ المبلغ كتابةً</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Tab 3: Statutory Deadline Calculator */}
      {activeTab === "deadlines" && (
        <div className="max-w-2xl rounded-2xl border border-border bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              حاسبة مدد الاعتراض والمواعيد النظامية
            </h2>
            <p className="text-xs text-muted mt-0.5">
              تحسب آخر يوم للمهلة بالهجري والميلادي مع مراعاة ترحيل عطلة نهاية الأسبوع (الجمعة والسبت) إلى الأحد
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { days: 10, label: "10 أيام (أحكام مستعجلة)" },
              { days: 15, label: "15 يوماً (إخطار تجاري م19)" },
              { days: 30, label: "30 يوماً (اعتراض / استئناف)" },
            ].map((p) => (
              <button
                key={p.days}
                type="button"
                onClick={() => setDurationDays(p.days)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors",
                  durationDays === p.days
                    ? "border-navy bg-navy text-white"
                    : "border-border bg-canvas text-navy hover:border-navy"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                تاريخ استلام الصك / بداية المهلة
              </label>
              <Input
                type="date"
                dir="ltr"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                المدة النظامية (بالأيام)
              </label>
              <Input
                type="number"
                dir="ltr"
                min={1}
                max={3650}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value) || 1)}
              />
            </div>
          </div>

          <div className="rounded-xl border border-navy/15 bg-sand-light/60 p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-gold-dark">
                آخر موعد نظامي للتقديم:
              </span>
              <span
                className={cn(
                  "rounded-full px-3 py-0.5 text-xs font-bold",
                  deadline.daysRemaining < 0
                    ? "bg-red-100 text-red-700"
                    : deadline.daysRemaining <= 5
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800"
                )}
              >
                {deadline.daysRemaining < 0
                  ? `انتهت المهلة منذ ${Math.abs(deadline.daysRemaining)} يوم`
                  : deadline.daysRemaining === 0
                  ? "اليوم هو آخر موعد"
                  : `متبقي ${deadline.daysRemaining} يوم`}
              </span>
            </div>
            <p className="text-lg font-extrabold text-navy">
              يوم {deadline.effectiveWeekdayAr} — {deadline.effectiveHijri}
            </p>
            <p className="text-sm font-semibold text-ink-secondary">
              الموافق: {deadline.effectiveGregorian}
            </p>
            {deadline.rolledOverForWeekend && (
              <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900">
                تنبيه: صادف اليوم الأخير ({deadline.rawWeekdayAr}{" "}
                {deadline.rawHijri}) عطلة نهاية الأسبوع، فتم ترحيل آخر موعد نظامي إلى أول يوم عمل (الأحد).
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              copyText(
                "deadline",
                `آخر موعد نظامي (مدة ${durationDays} يوماً): يوم ${deadline.effectiveWeekdayAr} ${deadline.effectiveHijri} الموافق ${deadline.effectiveGregorian}.`
              )
            }
          >
            {copiedKey === "deadline" ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>تم نسخ الموعد</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>نسخ الموعد لواتساب</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Tab 4: End-of-Service Calculator */}
      {activeTab === "eosb" && (
        <div className="max-w-2xl rounded-2xl border border-border bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              حاسبة مكافأة نهاية الخدمة (نظام العمل السعودي)
            </h2>
            <p className="text-xs text-muted mt-0.5">
              تقدير سريع أثناء الاستشارات العمالية وفق المادتين (84) و(85) من نظام العمل
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                الأجر الشهري الأخير (ر.س)
              </label>
              <Input
                type="number"
                dir="ltr"
                min={0}
                step={500}
                value={monthlyWage}
                onChange={(e) => setMonthlyWage(Number(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                سنوات الخدمة
              </label>
              <Input
                type="number"
                dir="ltr"
                min={0}
                max={60}
                value={serviceYears}
                onChange={(e) => setServiceYears(Number(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1.5">
                الأشهر الإضافية (0–11)
              </label>
              <Input
                type="number"
                dir="ltr"
                min={0}
                max={11}
                value={serviceMonths}
                onChange={(e) => setServiceMonths(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setReason("EMPLOYER_OR_EXPIRY")}
              className={cn(
                "rounded-xl border p-3.5 text-right cursor-pointer transition-all",
                reason === "EMPLOYER_OR_EXPIRY"
                  ? "border-navy bg-navy text-white"
                  : "border-border bg-canvas text-navy"
              )}
            >
              <p className="text-sm font-extrabold">
                انتهاء العقد / إنهاء من صاحب العمل
              </p>
              <p
                className={cn(
                  "text-xs mt-0.5",
                  reason === "EMPLOYER_OR_EXPIRY" ? "text-sand" : "text-muted"
                )}
              >
                استحقاق كامل وفق المادة (84)
              </p>
            </button>

            <button
              type="button"
              onClick={() => setReason("RESIGNATION")}
              className={cn(
                "rounded-xl border p-3.5 text-right cursor-pointer transition-all",
                reason === "RESIGNATION"
                  ? "border-navy bg-navy text-white"
                  : "border-border bg-canvas text-navy"
              )}
            >
              <p className="text-sm font-extrabold">استقالة العامل</p>
              <p
                className={cn(
                  "text-xs mt-0.5",
                  reason === "RESIGNATION" ? "text-sand" : "text-muted"
                )}
              >
                تدرّج الاستحقاق وفق المادة (85)
              </p>
            </button>
          </div>

          <div className="rounded-xl border border-gold/45 bg-sand-light/65 p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-gold-dark">
                المكافأة التقديرية المستحقة:
              </span>
              <strong className="text-2xl font-extrabold text-navy" dir="ltr">
                {formatSar(eosb.finalAward)}
              </strong>
            </div>
            <p className="text-xs font-bold text-navy">
              {numberToArabicWordsSar(eosb.finalAward)}
            </p>
            <div className="border-t border-gold/30 pt-2.5 text-xs text-ink-secondary space-y-1">
              <p>• نسبة الاستحقاق: {eosb.entitlementLabel}</p>
              <p>
                • عن أول 5 سنوات (نصف راتب/سنة):{" "}
                <strong dir="ltr">{formatSar(eosb.firstFiveYearsAmount)}</strong>
              </p>
              {eosb.afterFiveYearsAmount > 0 && (
                <p>
                  • عما زاد عن 5 سنوات (راتب كامل/سنة):{" "}
                  <strong dir="ltr">
                    {formatSar(eosb.afterFiveYearsAmount)}
                  </strong>
                </p>
              )}
            </div>
            <p className="text-[11px] text-muted pt-1">
              * حساب استرشادي أولي وفق المادتين (84) و(85) من نظام العمل السعودي، ولا يشمل رصيد الإجازات أو البدلات غير المحتسبة.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              copyText(
                "eosb",
                `تقدير مكافأة نهاية الخدمة (${serviceYears} سنة و${serviceMonths} شهر براتب ${formatSar(
                  monthlyWage
                )}):\n• ${eosb.entitlementLabel}\n• الإجمالي التقديري: ${formatSar(
                  eosb.finalAward
                )} (${numberToArabicWordsSar(eosb.finalAward)}).`
              )
            }
          >
            {copiedKey === "eosb" ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>تم نسخ النتيجة</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>نسخ الملخص لواتساب</span>
              </>
            )}
          </Button>
        </div>
      )}

      {/* Tab 5: Official Digital Stamp & Signature Setup */}
      {activeTab === "stamp" && (
        <div className="max-w-2xl rounded-2xl border border-border bg-white p-6 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              إعداد صورة الختم الرسمي والتوقيع الرقمي
            </h2>
            <p className="text-xs text-muted mt-1 leading-6">
              ارفعي صورة الختم والتوقيع (PNG بخلفية شفافة) مرة واحدة ليتم حفظها على جهازك وظهورها تلقائياً عند تفعيل خيار «إدراج الختم» أو «إدراج التوقيع» في أي مستند A4. وفي حال عدم الرفع، يظهر ختم رسمي رقمي أنيق للمكتب تلقائياً.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Stamp Upload */}
            <div className="rounded-xl border border-border bg-canvas/50 p-4 space-y-3">
              <p className="text-sm font-extrabold text-navy">
                الختم الرسمي (PNG)
              </p>
              <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border bg-white p-3">
                {stampPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={stampPreview}
                    alt="معاينة الختم"
                    className="max-h-24 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted text-center">
                    لا توجد صورة مرفوعة — يُستخدم الختم الرقمي الافتراضي
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex flex-1 h-9 items-center justify-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white cursor-pointer hover:bg-navy-mid">
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع صورة الختم</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    className="hidden"
                    onChange={(e) =>
                      handleImageUpload(
                        e.target.files?.[0],
                        STAMP_STORAGE_KEY,
                        setStampPreview
                      )
                    }
                  />
                </label>
                {stampPreview && (
                  <button
                    type="button"
                    onClick={() =>
                      clearStoredImage(STAMP_STORAGE_KEY, setStampPreview)
                    }
                    aria-label="حذف صورة الختم"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-red-600 hover:border-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Signature Upload */}
            <div className="rounded-xl border border-border bg-canvas/50 p-4 space-y-3">
              <p className="text-sm font-extrabold text-navy">
                التوقيع الرقمي (PNG)
              </p>
              <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border bg-white p-3">
                {sigPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sigPreview}
                    alt="معاينة التوقيع"
                    className="max-h-20 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-muted text-center">
                    لا توجد صورة مرفوعة — يُستخدم التوقيع النصي الأنيق
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex flex-1 h-9 items-center justify-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white cursor-pointer hover:bg-navy-mid">
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع صورة التوقيع</span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    className="hidden"
                    onChange={(e) =>
                      handleImageUpload(
                        e.target.files?.[0],
                        SIGNATURE_STORAGE_KEY,
                        setSigPreview
                      )
                    }
                  />
                </label>
                {sigPreview && (
                  <button
                    type="button"
                    onClick={() =>
                      clearStoredImage(SIGNATURE_STORAGE_KEY, setSigPreview)
                    }
                    aria-label="حذف صورة التوقيع"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-red-600 hover:border-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
