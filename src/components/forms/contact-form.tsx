"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SUBJECT_OPTIONS = [
  "استفسار عام عن الخدمات القانونية",
  "طلب باقة استشارات دورية للشركات",
  "متابعة ملف قائم",
  "تعاون مهني أو إعلامي",
] as const;

export function ContactForm() {
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [subject, setSubject] = React.useState<string>(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [receipt, setReceipt] = React.useState<{
    referenceNumber: string;
    savedToDb: boolean;
    whatsappUrl: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone, subject, message }),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "تعذر إرسال الرسالة، يرجى المحاولة مرة أخرى.");
        return;
      }

      setReceipt({
        referenceNumber: json.referenceNumber,
        savedToDb: json.savedToDb,
        whatsappUrl: json.whatsappUrl,
      });
      setFullName("");
      setPhone("");
      setMessage("");
    } catch {
      setError("حدث خطأ في الاتصال بالخادم.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="overflow-hidden rounded-[20px] border border-navy/10 bg-white shadow-xl shadow-navy-deep/10">
        <div className="border-b border-navy/10 bg-gradient-to-l from-sand to-[#E2CFAF] px-6 py-5">
          <h2 className="text-xl font-extrabold text-navy">
            أرسل رسالة مباشرة للمكتب
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            سيتواصل معك فريق المكتب في أقرب وقت ممكن خلال أوقات العمل
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-semibold text-navy mb-1.5">
                الاسم الكامل <span className="text-gold-dark">*</span>
              </label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="الاسم الكامل"
                required
              />
            </div>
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
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              موضوع الرسالة
            </label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="flex h-11 w-full rounded-[9px] border-[1.5px] border-border bg-[#FAFBFD] px-3 text-sm text-ink focus:border-navy focus:bg-white focus:outline-none focus:ring-3 focus:ring-navy/10"
            >
              {SUBJECT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy mb-1.5">
              نص الرسالة <span className="text-gold-dark">*</span>
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              placeholder="اكتب رسالتك أو استفسارك هنا..."
              required
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" disabled={submitting} className="w-full">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جارٍ الإرسال...</span>
              </>
            ) : (
              <>
                <span>إرسال الرسالة</span>
                <Send className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </div>

      <Dialog
        open={Boolean(receipt)}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      >
        <DialogContent title="تم استلام رسالتك بنجاح">
          {receipt && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">
                    رقم المرجع: <span dir="ltr">{receipt.referenceNumber}</span>
                  </p>
                  <p className="text-xs text-emerald-800/80 mt-0.5">
                    {receipt.savedToDb
                      ? "تم توثيق رسالتك في نظام المكتب وسنتواصل معك قريباً."
                      : "يمكنك إرسال الرسالة مباشرة عبر واتساب المكتب للرد السريع."}
                  </p>
                </div>
              </div>
              <a
                href={receipt.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "whatsapp" }),
                  "w-full"
                )}
              >
                فتح المحادثة في واتساب
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
