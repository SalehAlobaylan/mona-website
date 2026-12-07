"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Copy,
  FilePenLine,
  Printer,
  Receipt,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
} from "@/lib/document-schemas";
import { formatGregorianAr, formatSar } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

export interface ArchiveDocRow {
  id: string;
  docNumber: string;
  type: "FEE_PROPOSAL" | "FEE_CONTRACT" | "LETTERHEAD" | "RECEIPT";
  status: "DRAFT" | "SENT" | "ACCEPTED" | "PAID" | "ARCHIVED";
  clientName: string;
  clientPhone: string | null;
  subject: string;
  totalAmount: string | number | null;
  issuedAt: string;
}

export function DocumentsArchive({
  initialDocs,
  dbConfigured,
}: {
  initialDocs: ArchiveDocRow[];
  dbConfigured: boolean;
}) {
  const router = useRouter();
  const [docs, setDocs] = React.useState<ArchiveDocRow[]>(initialDocs);
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<string>("ALL");
  const [statusFilter, setStatusFilter] = React.useState<string>("ACTIVE");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = docs.filter((d) => {
    const matchType = typeFilter === "ALL" || d.type === typeFilter;
    const matchStatus =
      statusFilter === "ALL"
        ? true
        : statusFilter === "ACTIVE"
        ? d.status !== "ARCHIVED"
        : d.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      d.clientName.toLowerCase().includes(q) ||
      d.subject.toLowerCase().includes(q) ||
      d.docNumber.toLowerCase().includes(q);
    return matchType && matchStatus && matchQ;
  });

  async function handleStatusChange(
    id: string,
    status: ArchiveDocRow["status"]
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setDocs((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status } : d))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/documents/${id}/duplicate`, {
        method: "POST",
      });
      const json = await res.json();
      if (res.ok && json.ok && json.document?.id) {
        router.push(`/admin/documents/${json.document.id}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchive(id: string) {
    await handleStatusChange(id, "ARCHIVED");
  }

  return (
    <div className="space-y-5">
      {!dbConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          لم يتم ربط قاعدة بيانات <strong>Neon Postgres</strong> بعد في ملف <code>.env</code>. يمكنك إنشاء ومعاينة وطباعة المستندات الآن، وبمجرد إضافة <code>DATABASE_URL</code> سيُحفظ الأرشيف تلقائياً.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم العميل أو الموضوع أو الرقم المرجعي..."
            className="pr-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="تصفية حسب الحالة"
            className="h-9 rounded-lg border border-border bg-[#FAFBFD] px-3 text-xs sm:text-sm font-bold text-navy"
          >
            <option value="ACTIVE">النشطة (بدون المؤرشف)</option>
            <option value="ALL">جميع الحالات</option>
            {(Object.keys(DOC_STATUS_LABELS) as ArchiveDocRow["status"][]).map(
              (st) => (
                <option key={st} value={st}>
                  {DOC_STATUS_LABELS[st]}
                </option>
              )
            )}
          </select>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { value: "ALL", label: "الكل" },
              { value: "FEE_PROPOSAL", label: "عروض الأتعاب" },
              { value: "FEE_CONTRACT", label: "عقود الأتعاب" },
              { value: "LETTERHEAD", label: "الورق الرسمي" },
              { value: "RECEIPT", label: "سندات القبض" },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setTypeFilter(tab.value)}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer",
                  typeFilter === tab.value
                    ? "bg-navy text-white"
                    : "bg-canvas text-ink-secondary hover:bg-navy/5"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center space-y-3">
          <p className="text-base font-bold text-navy">
            لا توجد مستندات مطابقة حالياً
          </p>
          <p className="text-sm text-muted">
            ابدأ بإنشاء أول عرض أتعاب أو خطاب رسمي على ورق المكتب.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link
              href="/admin/documents/new?type=FEE_PROPOSAL"
              className={buttonVariants({ variant: "default" })}
            >
              إنشاء عرض أتعاب
            </Link>
            <Link
              href="/admin/documents/new?type=LETTERHEAD"
              className={buttonVariants({ variant: "outline" })}
            >
              إنشاء خطاب رسمي
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((doc) => (
            <article
              key={doc.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-bold text-navy bg-sand-light border border-gold/40 px-2.5 py-0.5 rounded-full"
                  >
                    {doc.docNumber}
                  </span>
                  <Badge variant="navy">{DOC_TYPE_LABELS[doc.type]}</Badge>
                  {doc.totalAmount !== null && (
                    <span className="text-xs font-extrabold text-gold-dark" dir="ltr">
                      {formatSar(doc.totalAmount)}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-navy">
                  {doc.clientName} —{" "}
                  <span className="font-semibold text-ink-secondary">
                    {doc.subject}
                  </span>
                </h3>
                <p className="text-xs text-muted">
                  تاريخ الإصدار: {formatGregorianAr(doc.issuedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={doc.status}
                  disabled={busyId === doc.id}
                  onChange={(e) =>
                    handleStatusChange(
                      doc.id,
                      e.target.value as ArchiveDocRow["status"]
                    )
                  }
                  className="h-9 rounded-lg border border-border bg-[#FAFBFD] px-2.5 text-xs font-bold text-navy"
                >
                  {(
                    Object.keys(DOC_STATUS_LABELS) as ArchiveDocRow["status"][]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {DOC_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>

                <Link
                  href={`/admin/documents/${doc.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <FilePenLine className="h-3.5 w-3.5" />
                  <span>تعديل</span>
                </Link>

                <Link
                  href={`/admin/documents/${doc.id}/print`}
                  target="_blank"
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </Link>

                {doc.type === "FEE_PROPOSAL" && (
                  <>
                    <Link
                      href={`/admin/documents/new?type=FEE_CONTRACT&fromProposalId=${doc.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      <span>تحويل لعقد</span>
                    </Link>
                    <Link
                      href={`/admin/documents/new?type=RECEIPT&fromProposalId=${doc.id}`}
                      className={buttonVariants({ variant: "sand", size: "sm" })}
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>سند قبض</span>
                    </Link>
                  </>
                )}

                <button
                  type="button"
                  disabled={busyId === doc.id}
                  onClick={() => handleDuplicate(doc.id)}
                  title="تكرار لعميل جديد"
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold text-ink-secondary hover:border-navy hover:text-navy cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>تكرار</span>
                </button>

                {doc.status !== "ARCHIVED" && (
                  <button
                    type="button"
                    disabled={busyId === doc.id}
                    onClick={() => handleArchive(doc.id)}
                    title="أرشفة"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-navy cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
