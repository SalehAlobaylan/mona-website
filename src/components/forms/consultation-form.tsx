"use client";

import * as React from "react";
import {
  FileText,
  Lock,
  MapPin,
  Send,
  Video,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SERVICE_OPTIONS, TIME_SLOTS } from "@/data/firm";
import { cn } from "@/lib/utils";

type ConsultMode = "REMOTE" | "IN_PERSON" | "FEE_PROPOSAL";

interface ReceiptState {
  referenceNumber: string;
  fullName: string;
  phone: string;
  serviceType: string;
  modeLabel: string;
  preferredTime?: string;
  savedToDb: boolean;
  whatsappUrl: string;
  mailtoUrl: string;
}

export function ConsultationForm({
  variant = "compact",
  sourcePage = "home",
}: {
  variant?: "compact" | "full";
  sourcePage?: string;
}) {
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [serviceType, setServiceType] = React.useState<string>(SERVICE_OPTIONS[0]);
  const [consultMode, setConsultMode] = React.useState<ConsultMode>("REMOTE");
  const [preferredTime, setPreferredTime] = React.useState<string>(
    TIME_SLOTS[0].value
  );
  const [details, setDetails] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [receipt, setReceipt] = React.useState<ReceiptState | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          serviceType,
          consultMode,
          preferredTime: variant === "full" ? preferredTime : undefined,
          details,
          sourcePage,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "تعذر إرسال الطلب، يرجى المحاولة مرة أخرى.");
        return;
      }

      setReceipt({
        referenceNumber: json.referenceNumber,
        fullName,
        phone,
        serviceType,
        modeLabel: json.modeLabel,
        preferredTime: variant === "full" ? preferredTime : undefined,
        savedToDb: json.savedToDb,
        whatsappUrl: json.whatsappUrl,
        mailtoUrl: json.mailtoUrl,
      });

      setFullName("");
      setPhone("");
      setDetails("");
    } catch {
      setError("حدث خطأ في الاتصال بالخادم. يرجى المحاولة مجدداً.");
    } finally {
      setSubmitting(false);
    }
  }

  const modeOptions: {
    value: ConsultMode;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "REMOTE",
      title: "استشارة عن بُعد",
      subtitle: "مرئية أو هاتفية",
      icon: <Video className="h-5 w-5 text-navy" />,
    },
    {
      value: "IN_PERSON",
      title: "استشارة حضورية",
      subtitle: "في مقر المكتب بالرياض",
      icon: <MapPin className="h-5 w-5 text-navy" />,
    },
    {
      value: "FEE_PROPOSAL",
      title: "دراسة ملف وعرض أتعاب",
      subtitle: "للقضايا وطلبات التنفيذ",
      icon: <FileText className="h-5 w-5 text-navy" />,
    },
  ];

  return (
    <>
      <div className="overflow-hidden rounded-[20px] border border-navy/10 bg-white shadow-2xl shadow-navy-deep/18">
        <div className="flex items-center justify-between gap-3 border-b border-navy/10 bg-gradient-to-l from-sand to-[#E2CFAF] px-6 py-5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-navy">
              {variant === "compact"
                ? "طلب استشارة سريعة"
                : "نموذج حجز موعد استشارة أو طلب عرض أتعاب"}
            </h2>
            <p className="text-xs sm:text-[13px] text-ink-secondary mt-0.5">
              {variant === "compact"
                ? "أرسل ملخص موضوعك وسيتم التواصل معك لتحديد الموعد"
                : "جميع الحقول منظمة لتسريع دراسة طلبك وحفظه بمرجع رسمي"}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-navy px-3 py-1 text-xs font-bold text-sand">
            {variant === "compact" ? "رد منظم وسريع" : "سرية تامة"}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {variant === "full" && (
            <div>
              <label className="block text-sm font-semibold text-navy mb-2">
                1. اختر طريقة الاستشارة المفضلة
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {modeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setConsultMode(opt.value)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-xl border-[1.5px] p-3.5 text-center transition-all cursor-pointer",
                      consultMode === opt.value
                        ? "border-navy bg-sand-light ring-3 ring-navy/10"
                        : "border-border bg-[#FAFBFD] hover:border-navy/40"
                    )}
                  >
                    {opt.icon}
                    <strong className="text-sm text-navy">{opt.title}</strong>
                    <span className="text-xs text-muted">{opt.subtitle}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {variant === "compact" ? (
            <>
              <div>
                <label className="block text-sm font-semibold text-navy mb-1.5">
                  الاسم الكامل <span className="text-gold-dark">*</span>
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="الاسم الثلاثي أو اسم المنشأة"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    رقم الجوال <span className="text-gold-dark">*</span>
                  </label>
                  <Input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    مجال الاستشارة
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3 text-sm text-ink focus:border-navy focus:bg-white focus:outline-none focus:ring-3 focus:ring-navy/10"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    2. الاسم الكامل <span className="text-gold-dark">*</span>
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="الاسم الثلاثي أو اسم المنشأة"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy mb-1.5">
                    رقم الجوال (واتساب) <span className="text-gold-dark">*</span>
                  </label>
                  <Input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-1.5">
                  3. التصنيف القانوني للموضوع
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3 text-sm text-ink focus:border-navy focus:bg-white focus:outline-none focus:ring-3 focus:ring-navy/10"
                >
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-navy mb-2">
                  4. الفترة الزمنية المفضلة للتواصل
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot.value}
                      type="button"
                      onClick={() => setPreferredTime(slot.value)}
                      className={cn(
                        "rounded-lg border-[1.5px] px-3 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                        preferredTime === slot.value
                          ? "border-navy bg-navy text-white"
                          : "border-border bg-[#FAFBFD] text-ink-secondary hover:border-navy"
                      )}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              {variant === "compact"
                ? "تفاصيل مختصرة عن الاستشارة أو القضية"
                : "5. ملخص الموضوع والمستندات المتوفرة لديك"}
            </label>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={variant === "compact" ? 3 : 5}
              placeholder="اذكر بإيجاز طبيعة الموضوع أو الإجراء المطلوب (مثل: مراجعة عقد، متابعة طلب تنفيذ، استشارة عمالية...)"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جارٍ توثيق الطلب...</span>
              </>
            ) : (
              <>
                <span>
                  {variant === "compact"
                    ? "إرسال طلب الاستشارة الآن"
                    : "تأكيد وإرسال طلب الاستشارة"}
                </span>
                <Send className="h-4 w-4" />
              </>
            )}
          </Button>

          <p className="flex items-center gap-2 text-xs text-muted">
            <Lock className="h-3.5 w-3.5 text-gold-dark shrink-0" />
            تخضع جميع البيانات المرسلة لميثاق السرية المهنية لأعمال المحاماة.
          </p>
        </form>
      </div>

      {/* Confirmation Receipt Dialog (Base UI) */}
      <Dialog
        open={Boolean(receipt)}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      >
        <DialogContent title="تم تسجيل طلب الاستشارة بنجاح">
          {receipt && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">
                    {receipt.savedToDb
                      ? "تم حفظ طلبك في قاعدة بيانات المكتب بنجاح."
                      : "تم تجهيز طلبك برقم مرجعي بنجاح."}
                  </p>
                  <p className="text-xs text-emerald-800/80 mt-0.5">
                    يمكنك أيضاً إرسال نسخة فورية عبر واتساب لتسريع التواصل.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-slate-50 p-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                  <span className="text-muted">رقم المرجع</span>
                  <strong className="text-navy" dir="ltr">
                    {receipt.referenceNumber}
                  </strong>
                </div>
                <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                  <span className="text-muted">الاسم</span>
                  <strong className="text-navy">{receipt.fullName}</strong>
                </div>
                <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                  <span className="text-muted">الجوال</span>
                  <strong className="text-navy" dir="ltr">
                    {receipt.phone}
                  </strong>
                </div>
                <div className="flex justify-between gap-3 border-b border-dashed border-border pb-2">
                  <span className="text-muted">مجال الخدمة</span>
                  <strong className="text-navy">{receipt.serviceType}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">طريقة الاستشارة</span>
                  <strong className="text-navy">{receipt.modeLabel}</strong>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={receipt.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "whatsapp" }),
                    "flex-1"
                  )}
                >
                  إرسال عبر واتساب الآن
                </a>
                <a
                  href={receipt.mailtoUrl}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "flex-1"
                  )}
                >
                  إرسال عبر البريد الإلكتروني
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
