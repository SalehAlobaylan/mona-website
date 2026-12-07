import Link from "next/link";
import {
  Calculator,
  FileCheck2,
  FilePenLine,
  FileSignature,
  FileText,
  Inbox,
  MessageCircle,
  Printer,
  Receipt,
} from "lucide-react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
  type DocTypeValue,
} from "@/lib/document-schemas";
import { formatGregorianAr, formatSar } from "@/lib/date-utils";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const dbReady = isDatabaseConfigured();
  let totalDocs = 0;
  let newLeads = 0;
  let pendingProposals = 0;
  let recentDocs: {
    id: string;
    docNumber: string;
    type: DocTypeValue;
    status: "DRAFT" | "SENT" | "ACCEPTED" | "PAID" | "ARCHIVED";
    clientName: string;
    subject: string;
    totalAmount: string | null;
    issuedAt: string;
  }[] = [];

  if (dbReady) {
    try {
      const [docsCount, leadsCount, proposalsCount, latest] = await Promise.all([
        prisma.legalDocument.count(),
        prisma.consultationRequest.count({ where: { status: "NEW" } }),
        prisma.legalDocument.count({
          where: { type: "FEE_PROPOSAL", status: { in: ["DRAFT", "SENT"] } },
        }),
        prisma.legalDocument.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);
      totalDocs = docsCount;
      newLeads = leadsCount;
      pendingProposals = proposalsCount;
      recentDocs = latest.map((d) => ({
        id: d.id,
        docNumber: d.docNumber,
        type: d.type,
        status: d.status,
        clientName: d.clientName,
        subject: d.subject,
        totalAmount: d.totalAmount ? d.totalAmount.toString() : null,
        issuedAt: d.issuedAt.toISOString(),
      }));
    } catch (err) {
      console.error("[admin/page] Prisma fetch failed:", err);
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
          أدوات المكتب الرقمية
        </h1>
        <p className="text-sm text-muted mt-1">
          أصدري عروض وعقود الأتعاب والخطابات الرسمية وسندات القبض، واستخدمي ردود واتساب والحاسبات القانونية من جوالك خلال ثوانٍ.
        </p>
      </div>

      {/* Quick Create Studio Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/admin/documents/new?type=FEE_PROPOSAL"
          className="group flex flex-col gap-3 rounded-2xl border-2 border-navy bg-navy p-5 text-white shadow-lg transition-all hover:-translate-y-0.5"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand text-navy">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <h2 className="text-base font-extrabold text-sand">
            عرض أتعاب جديد
          </h2>
          <p className="text-xs text-white/80 leading-6">
            قوالب جاهزة لنطاق الخدمات، حساب الدفعات والضريبة، وتصدير فوري على الورق الرسمي A4.
          </p>
        </Link>

        <Link
          href="/admin/documents/new?type=FEE_CONTRACT"
          className="group flex flex-col gap-3 rounded-2xl border border-gold/50 bg-sand-light/60 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-navy"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-sand">
            <FileSignature className="h-5 w-5" />
          </div>
          <h2 className="text-base font-extrabold text-navy">
            عقد أتعاب محاماة
          </h2>
          <p className="text-xs text-ink-secondary leading-6">
            عقد رسمي متكامل بالبنود والالتزامات والتفقيط التلقائي والختم الرقمي جاهز للتوقيع.
          </p>
        </Link>

        <Link
          href="/admin/documents/new?type=LETTERHEAD"
          className="group flex flex-col gap-3 rounded-2xl border border-border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-gold"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy border border-gold/35">
            <FilePenLine className="h-5 w-5" />
          </div>
          <h2 className="text-base font-extrabold text-navy">
            خطاب على الورق الرسمي
          </h2>
          <p className="text-xs text-muted leading-6">
            كتابة الخطابات الرسمية والإنذارات والمذكرات الإيضاحية بتنسيق رسمي وترقيم تلقائي.
          </p>
        </Link>

        <Link
          href="/admin/documents/new?type=RECEIPT"
          className="group flex flex-col gap-3 rounded-2xl border border-border bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-gold"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy border border-gold/35">
            <Receipt className="h-5 w-5" />
          </div>
          <h2 className="text-base font-extrabold text-navy">
            سند قبض مالي
          </h2>
          <p className="text-xs text-muted leading-6">
            توثيق استلام الدفعات المهنية بالتفقيط التلقائي وربطها بعرض الأتعاب لإرسالها للعميل.
          </p>
        </Link>
      </div>

      {/* Phase 2 WhatsApp & Legal Tools Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link
          href="/admin/replies"
          className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 transition-all hover:-translate-y-0.5 hover:border-emerald-400"
        >
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
            <MessageCircle className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-navy">
              رسائل واتساب الجاهزة + تعليمات وكالة ناجز
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary leading-6">
              ردود رسمية جاهزة لتأكيد الاستشارات وطلب المستندات، ومنشئ فوري لرسالة تعليمات إصدار الوكالة الإلكترونية حسب نوع القضية.
            </p>
          </div>
        </Link>

        <Link
          href="/admin/tools"
          className="flex items-start gap-4 rounded-2xl border border-gold/45 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-navy"
        >
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-sand shadow-xs">
            <Calculator className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-navy">
              بطاقة الآيبان والحاسبات القانونية والختم الرقمي
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary leading-6">
              بطاقة تحويل بنكي احترافية، تفقيط المبالغ، حاسبة مدد الاعتراض (هجري وميلادي)، وحاسبة مكافأة نهاية الخدمة.
            </p>
          </div>
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/admin/leads"
          className="flex items-center justify-between rounded-2xl border border-border bg-white p-5 hover:border-navy/40 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-muted">
              طلبات استشارة جديدة
            </span>
            <p className="text-3xl font-extrabold text-navy mt-1">{newLeads}</p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
            <Inbox className="h-5 w-5" />
          </span>
        </Link>

        <Link
          href="/admin/documents"
          className="flex items-center justify-between rounded-2xl border border-border bg-white p-5 hover:border-navy/40 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-muted">
              إجمالي المستندات المحفوظة
            </span>
            <p className="text-3xl font-extrabold text-navy mt-1">{totalDocs}</p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
            <FileText className="h-5 w-5" />
          </span>
        </Link>

        <Link
          href="/admin/documents"
          className="flex items-center justify-between rounded-2xl border border-border bg-white p-5 hover:border-navy/40 transition-colors"
        >
          <div>
            <span className="text-xs font-bold text-muted">
              عروض أتعاب قيد المتابعة
            </span>
            <p className="text-3xl font-extrabold text-navy mt-1">
              {pendingProposals}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
            <FileCheck2 className="h-5 w-5" />
          </span>
        </Link>
      </div>

      {/* Recent Documents */}
      <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-navy">أحدث المستندات</h2>
          <Link
            href="/admin/documents"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            عرض كامل الأرشيف
          </Link>
        </div>

        {recentDocs.length === 0 ? (
          <p className="text-sm text-muted py-4">
            {dbReady
              ? "لم يتم حفظ أي مستند بعد. ابدئي بإنشاء أول عرض أتعاب أو عقد أتعاب من الأعلى."
              : "يمكنك البدء مباشرة بتجربة إنشاء وطباعة المستندات واستخدام ردود واتساب والحاسبات القانونية بدون قاعدة بيانات."}
          </p>
        ) : (
          <div className="divide-y divide-border">
            {recentDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span dir="ltr" className="font-mono font-bold text-navy">
                      {doc.docNumber}
                    </span>
                    <span className="text-gold-dark font-bold">
                      {DOC_TYPE_LABELS[doc.type]}
                    </span>
                    <span className="text-muted">
                      • {DOC_STATUS_LABELS[doc.status]}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-navy mt-0.5">
                    {doc.clientName} —{" "}
                    <span className="font-normal text-ink-secondary">
                      {doc.subject}
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    {formatGregorianAr(doc.issuedAt)}
                    {doc.totalAmount ? ` • ${formatSar(doc.totalAmount)}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/documents/${doc.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    تعديل
                  </Link>
                  <Link
                    href={`/admin/documents/${doc.id}/print`}
                    target="_blank"
                    className={buttonVariants({ variant: "default", size: "sm" })}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
