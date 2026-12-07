"use client";

import * as React from "react";
import { Check, Copy, MessageCircle, Scale, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button, buttonVariants } from "@/components/ui/button";
import { FIRM } from "@/data/firm";
import {
  NAJIZ_AGENCY_PRESETS,
  WHATSAPP_REPLY_TEMPLATES,
  buildNajizInstructionsMessage,
} from "@/lib/whatsapp-templates";
import { cn } from "@/lib/utils";

const IBAN_STORAGE_KEY = "mona_firm_iban";
const BANK_STORAGE_KEY = "mona_firm_bank_name";

function normalizePhoneForWa(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("05")) return `966${digits.slice(1)}`;
  if (digits.startsWith("5") && digits.length === 9) return `966${digits}`;
  return digits;
}

export function WhatsAppRepliesHub() {
  const [activeTab, setActiveTab] = React.useState<"replies" | "najiz">(
    "replies"
  );
  const [clientName, setClientName] = React.useState("");
  const [clientPhone, setClientPhone] = React.useState("");

  // Quick Replies State
  const [selectedTemplateId, setSelectedTemplateId] = React.useState(
    WHATSAPP_REPLY_TEMPLATES[0].id
  );
  const [extraValue, setExtraValue] = React.useState("");
  const [savedIban, setSavedIban] = React.useState(FIRM.iban);
  const [savedBank, setSavedBank] = React.useState(FIRM.bankName);

  // Najiz Agency State
  const [selectedNajizId, setSelectedNajizId] = React.useState(
    NAJIZ_AGENCY_PRESETS[0].id
  );
  const [lawyerIdNote, setLawyerIdNote] = React.useState("");

  // Editable preview + copy feedback
  const [customMessage, setCustomMessage] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    try {
      const storedIban = window.localStorage.getItem(IBAN_STORAGE_KEY);
      const storedBank = window.localStorage.getItem(BANK_STORAGE_KEY);
      if (storedIban) setSavedIban(storedIban);
      if (storedBank) setSavedBank(storedBank);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const activeTemplate =
    WHATSAPP_REPLY_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
    WHATSAPP_REPLY_TEMPLATES[0];

  const activeNajiz =
    NAJIZ_AGENCY_PRESETS.find((p) => p.id === selectedNajizId) ||
    NAJIZ_AGENCY_PRESETS[0];

  const generatedMessage = React.useMemo(() => {
    if (activeTab === "najiz") {
      return buildNajizInstructionsMessage({
        clientName: clientName.trim(),
        preset: activeNajiz,
        lawyerIdNote: lawyerIdNote.trim(),
      });
    }
    return activeTemplate.buildMessage({
      clientName: clientName.trim(),
      extraValue: extraValue.trim(),
      iban: savedIban,
      bankName: savedBank,
    });
  }, [
    activeTab,
    clientName,
    activeNajiz,
    lawyerIdNote,
    activeTemplate,
    extraValue,
    savedIban,
    savedBank,
  ]);

  React.useEffect(() => {
    setCustomMessage(generatedMessage);
  }, [generatedMessage]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(customMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  }

  function buildWaHref(): string {
    const waPhone = normalizePhoneForWa(clientPhone);
    const encoded = encodeURIComponent(customMessage);
    return waPhone
      ? `https://wa.me/${waPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }

  return (
    <div className="space-y-6">
      {/* Mode Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-2xs max-w-xl">
        <button
          type="button"
          onClick={() => setActiveTab("replies")}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl py-3 px-3 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer",
            activeTab === "replies"
              ? "bg-navy text-white shadow-xs"
              : "text-ink-secondary hover:bg-canvas"
          )}
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>ردود واتساب الجاهزة</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("najiz")}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-xl py-3 px-3 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer",
            activeTab === "najiz"
              ? "bg-navy text-white shadow-xs"
              : "text-ink-secondary hover:bg-canvas"
          )}
        >
          <Scale className="h-4 w-4 shrink-0" />
          <span>تعليمات وكالة ناجز</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,460px)_1fr] items-start">
        {/* Controls Column */}
        <div className="space-y-5">
          {/* Shared Client Info */}
          <div className="rounded-2xl border border-border bg-white p-5 space-y-3.5">
            <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
              بيانات العميل (اختياري)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  اسم العميل
                </label>
                <Input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="مثال: خالد العتيبي"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  جوال العميل لواتساب
                </label>
                <Input
                  dir="ltr"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                />
              </div>
            </div>
          </div>

          {activeTab === "replies" ? (
            <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
              <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                اختاري قالب الرسالة
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {WHATSAPP_REPLY_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(tpl.id);
                      setExtraValue("");
                    }}
                    className={cn(
                      "rounded-xl border p-3.5 text-right transition-all cursor-pointer",
                      selectedTemplateId === tpl.id
                        ? "border-navy bg-navy text-white shadow-xs"
                        : "border-border bg-[#FAFBFD] text-navy hover:border-navy/40"
                    )}
                  >
                    <p className="text-sm font-extrabold">{tpl.title}</p>
                    <p
                      className={cn(
                        "text-xs mt-0.5",
                        selectedTemplateId === tpl.id
                          ? "text-white/80"
                          : "text-muted"
                      )}
                    >
                      {tpl.description}
                    </p>
                  </button>
                ))}
              </div>

              {activeTemplate.extraFieldLabel && (
                <div className="pt-2 border-t border-border">
                  <label className="block text-xs font-bold text-navy mb-1.5">
                    {activeTemplate.extraFieldLabel}
                  </label>
                  <Input
                    value={extraValue}
                    onChange={(e) => setExtraValue(e.target.value)}
                    placeholder={activeTemplate.extraFieldPlaceholder}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-white p-5 space-y-4">
              <h2 className="text-sm font-extrabold text-navy border-b border-border pb-2.5">
                اختاري نوع القضية لبنود وكالة ناجز
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {NAJIZ_AGENCY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedNajizId(preset.id)}
                    className={cn(
                      "rounded-xl border p-3.5 text-right transition-all cursor-pointer",
                      selectedNajizId === preset.id
                        ? "border-navy bg-navy text-white shadow-xs"
                        : "border-border bg-[#FAFBFD] text-navy hover:border-navy/40"
                    )}
                  >
                    <p className="text-sm font-extrabold">{preset.title}</p>
                    <p
                      className={cn(
                        "text-xs mt-0.5",
                        selectedNajizId === preset.id
                          ? "text-sand"
                          : "text-muted"
                      )}
                    >
                      {preset.clauses.length} بنود معتمدة • المدة المقترحة:{" "}
                      {preset.recommendedDuration}
                    </p>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-border">
                <label className="block text-xs font-bold text-navy mb-1.5">
                  ملاحظة إضافية للعميل (اختياري — مثل رقم الهوية أو الصفة)
                </label>
                <Input
                  value={lawyerIdNote}
                  onChange={(e) => setLawyerIdNote(e.target.value)}
                  placeholder="مثال: يرجى تفعيل خيار حق التوكيل للغير"
                />
              </div>
            </div>
          )}
        </div>

        {/* Live Message Preview & Action Column */}
        <div className="rounded-2xl border border-border bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <h2 className="text-base font-extrabold text-navy">
                معاينة الرسالة الجاهزة
              </h2>
              <p className="text-xs text-muted">
                يمكنك تعديل أي كلمة مباشرة قبل النسخ أو الإرسال عبر واتساب
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
              جاهز للإرسال
            </span>
          </div>

          <Textarea
            rows={13}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="text-sm leading-7 bg-[#FAFBFD]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="h-11"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>تم النسخ بنجاح</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>نسخ الرسالة</span>
                </>
              )}
            </Button>

            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "whatsapp" }),
                "h-11 w-full"
              )}
            >
              <Send className="h-4 w-4" />
              <span>إرسال عبر واتساب</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
