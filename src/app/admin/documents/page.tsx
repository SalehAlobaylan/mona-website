import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  DocumentsArchive,
  type ArchiveDocRow,
} from "@/components/admin/documents-archive";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {
  const dbReady = isDatabaseConfigured();
  let rows: ArchiveDocRow[] = [];

  if (dbReady) {
    try {
      const docs = await prisma.legalDocument.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      rows = docs.map((d) => ({
        id: d.id,
        docNumber: d.docNumber,
        type: d.type,
        status: d.status,
        clientName: d.clientName,
        clientPhone: d.clientPhone,
        subject: d.subject,
        totalAmount: d.totalAmount ? d.totalAmount.toString() : null,
        issuedAt: d.issuedAt.toISOString(),
      }));
    } catch (err) {
      console.error("[admin/documents] fetch failed:", err);
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">أرشيف المستندات</h1>
          <p className="text-sm text-muted mt-1">
            جميع عروض الأتعاب والخطابات الرسمية وسندات القبض الصادرة من المكتب.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/documents/new?type=FEE_PROPOSAL"
            className={buttonVariants({ variant: "default" })}
          >
            <Plus className="h-4 w-4" />
            <span>عرض أتعاب جديد</span>
          </Link>
          <Link
            href="/admin/documents/new?type=LETTERHEAD"
            className={buttonVariants({ variant: "outline" })}
          >
            <span>خطاب رسمي</span>
          </Link>
        </div>
      </div>

      <DocumentsArchive initialDocs={rows} dbConfigured={dbReady} />
    </div>
  );
}
