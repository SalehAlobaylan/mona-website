"use client";

import * as React from "react";
import Link from "next/link";
import { FilePlus2, MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { REQUEST_STATUS_LABELS } from "@/lib/document-schemas";
import { formatGregorianAr } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

type LeadStatus = "NEW" | "REVIEWING" | "SCHEDULED" | "COMPLETED" | "ARCHIVED";

export interface ConsultationRow {
  id: string;
  referenceNumber: string;
  fullName: string;
  phone: string;
  serviceType: string;
  consultMode: string;
  preferredTime: string | null;
  details: string | null;
  status: LeadStatus;
  createdAt: string;
}

export interface ContactRow {
  id: string;
  referenceNumber: string;
  fullName: string;
  phone: string;
  subject: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
}

function buildWhatsAppReply(phone: string, name: string, ref: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const normalized = digits.startsWith("05")
    ? `966${digits.slice(1)}`
    : digits.startsWith("5") && digits.length === 9
    ? `966${digits}`
    : digits;

  const text = encodeURIComponent(
    `السلام عليكم أستاذ/ة ${name}،\nنحن مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية، نتابع معكم بخصوص طلبكم رقم (${ref}). كيف يمكننا خدمتكم؟`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export function LeadsInbox({
  initialConsultations,
  initialMessages,
  dbConfigured,
}: {
  initialConsultations: ConsultationRow[];
  initialMessages: ContactRow[];
  dbConfigured: boolean;
}) {
  const [tab, setTab] = React.useState<"consultations" | "messages">(
    "consultations"
  );
  const [consultations, setConsultations] =
    React.useState<ConsultationRow[]>(initialConsultations);
  const [messages, setMessages] = React.useState<ContactRow[]>(initialMessages);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  async function updateStatus(
    id: string,
    kind: "consultation" | "contact",
    status: LeadStatus
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, status }),
      });
      if (res.ok) {
        if (kind === "consultation") {
          setConsultations((prev) =>
            prev.map((c) => (c.id === id ? { ...c, status } : c))
          );
        } else {
          setMessages((prev) =>
            prev.map((m) => (m.id === id ? { ...m, status } : m))
          );
        }
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {!dbConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          لم يتم ربط قاعدة بيانات <strong>Neon Postgres</strong> بعد في ملف <code>.env</code>. ستظهر جميع طلبات الاستشارة والرسائل الواردة من الموقع هنا تلقائياً فور ربط <code>DATABASE_URL</code>.
        </div>
      )}

      <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-white p-1.5">
        <button
          type="button"
          onClick={() => setTab("consultations")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-bold cursor-pointer",
            tab === "consultations"
              ? "bg-navy text-white"
              : "text-ink-secondary hover:bg-navy/5"
          )}
        >
          طلبات الاستشارة ({consultations.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("messages")}
          className={cn(
            "rounded-lg px-4 py-2 text-sm font-bold cursor-pointer",
            tab === "messages"
              ? "bg-navy text-white"
              : "text-ink-secondary hover:bg-navy/5"
          )}
        >
          رسائل اتصل بنا ({messages.length})
        </button>
      </div>

      {tab === "consultations" ? (
        consultations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted">
            لا توجد طلبات استشارة مسجلة حالياً.
          </div>
        ) : (
          <div className="space-y-4">
            {consultations.map((c) => (
              <article
                key={c.id}
                className="rounded-2xl border border-border bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-bold text-navy bg-sand-light border border-gold/40 px-2.5 py-0.5 rounded-full"
                      >
                        {c.referenceNumber}
                      </span>
                      <span className="text-xs text-muted">
                        {formatGregorianAr(c.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-navy">
                      {c.fullName}{" "}
                      <span
                        dir="ltr"
                        className="mr-2 text-sm font-semibold text-gold-dark"
                      >
                        {c.phone}
                      </span>
                    </h3>
                    <p className="text-sm font-semibold text-ink-secondary mt-0.5">
                      {c.serviceType}
                      {c.preferredTime ? ` • ${c.preferredTime}` : ""}
                    </p>
                  </div>

                  <select
                    value={c.status}
                    disabled={busyId === c.id}
                    onChange={(e) =>
                      updateStatus(
                        c.id,
                        "consultation",
                        e.target.value as LeadStatus
                      )
                    }
                    className="h-9 rounded-lg border border-border bg-[#FAFBFD] px-3 text-xs font-bold text-navy"
                  >
                    {(Object.keys(REQUEST_STATUS_LABELS) as LeadStatus[]).map(
                      (st) => (
                        <option key={st} value={st}>
                          {REQUEST_STATUS_LABELS[st]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {c.details && (
                  <p className="rounded-xl bg-canvas/70 p-3.5 text-sm leading-7 text-ink-secondary">
                    {c.details}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppReply(
                      c.phone,
                      c.fullName,
                      c.referenceNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "whatsapp",
                      size: "sm",
                    })}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>رد عبر واتساب</span>
                  </a>

                  <Link
                    href={`/admin/documents/new?type=FEE_PROPOSAL&consultationId=${c.id}`}
                    className={buttonVariants({
                      variant: "default",
                      size: "sm",
                    })}
                  >
                    <FilePlus2 className="h-4 w-4" />
                    <span>إنشاء عرض أتعاب لهذا العميل</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted">
          لا توجد رسائل تواصل حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-border bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-bold text-navy bg-sand-light border border-gold/40 px-2.5 py-0.5 rounded-full"
                  >
                    {m.referenceNumber}
                  </span>
                  <h3 className="text-base font-extrabold text-navy mt-1">
                    {m.fullName} —{" "}
                    <span className="font-semibold text-ink-secondary">
                      {m.subject}
                    </span>
                  </h3>
                </div>
                <select
                  value={m.status}
                  disabled={busyId === m.id}
                  onChange={(e) =>
                    updateStatus(m.id, "contact", e.target.value as LeadStatus)
                  }
                  className="h-9 rounded-lg border border-border bg-[#FAFBFD] px-3 text-xs font-bold text-navy"
                >
                  {(Object.keys(REQUEST_STATUS_LABELS) as LeadStatus[]).map(
                    (st) => (
                      <option key={st} value={st}>
                        {REQUEST_STATUS_LABELS[st]}
                      </option>
                    )
                  )}
                </select>
              </div>
              <p className="rounded-xl bg-canvas/70 p-3.5 text-sm leading-7 text-ink-secondary">
                {m.message}
              </p>
              <a
                href={buildWhatsAppReply(
                  m.phone,
                  m.fullName,
                  m.referenceNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "whatsapp", size: "sm" })}
              >
                <MessageCircle className="h-4 w-4" />
                <span>رد عبر واتساب</span>
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
