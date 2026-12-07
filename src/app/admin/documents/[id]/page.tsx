import { notFound } from "next/navigation";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { DocumentStudio } from "@/components/admin/document-studio";

export const dynamic = "force-dynamic";

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isDatabaseConfigured()) {
    notFound();
  }

  const doc = await prisma.legalDocument.findUnique({ where: { id } });
  if (!doc) {
    notFound();
  }

  return (
    <DocumentStudio
      initial={{
        id: doc.id,
        docNumber: doc.docNumber,
        type: doc.type,
        status: doc.status,
        clientName: doc.clientName,
        clientPhone: doc.clientPhone || "",
        subject: doc.subject,
        consultationId: doc.consultationId,
        issuedAt: doc.issuedAt.toISOString(),
        payload: doc.payload as Record<string, unknown>,
      }}
    />
  );
}
