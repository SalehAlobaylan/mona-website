import { notFound } from "next/navigation";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { PrintToolbar } from "@/components/admin/print-toolbar";
import { ScaledA4Preview } from "@/components/admin/scaled-a4-preview";
import { FeeProposalPreview } from "@/components/admin/fee-proposal-preview";
import { FeeContractPreview } from "@/components/admin/fee-contract-preview";
import { LetterheadPreview } from "@/components/admin/letterhead-preview";
import { ReceiptPreview } from "@/components/admin/receipt-preview";
import type {
  FeeContractPayload,
  FeeProposalPayload,
  LetterheadPayload,
  ReceiptPayload,
} from "@/lib/document-schemas";

export const dynamic = "force-dynamic";

export default async function PrintDocumentPage({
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
    <div className="min-h-screen bg-slate-200/80 print:bg-white">
      <PrintToolbar docId={doc.id} docNumber={doc.docNumber} />
      <div className="mx-auto max-w-[900px] px-3 sm:px-6 py-4 sm:py-6 print:max-w-none print:p-0">
        <ScaledA4Preview>
          {doc.type === "FEE_PROPOSAL" && (
            <FeeProposalPreview
              docNumber={doc.docNumber}
              clientName={doc.clientName}
              subject={doc.subject}
              issuedAt={doc.issuedAt}
              payload={doc.payload as unknown as FeeProposalPayload}
            />
          )}
          {doc.type === "FEE_CONTRACT" && (
            <FeeContractPreview
              docNumber={doc.docNumber}
              clientName={doc.clientName}
              clientPhone={doc.clientPhone || undefined}
              subject={doc.subject}
              issuedAt={doc.issuedAt}
              payload={doc.payload as unknown as FeeContractPayload}
            />
          )}
          {doc.type === "LETTERHEAD" && (
            <LetterheadPreview
              docNumber={doc.docNumber}
              clientName={doc.clientName}
              subject={doc.subject}
              issuedAt={doc.issuedAt}
              payload={doc.payload as unknown as LetterheadPayload}
            />
          )}
          {doc.type === "RECEIPT" && (
            <ReceiptPreview
              docNumber={doc.docNumber}
              clientName={doc.clientName}
              subject={doc.subject}
              issuedAt={doc.issuedAt}
              payload={doc.payload as unknown as ReceiptPayload}
            />
          )}
        </ScaledA4Preview>
      </div>
    </div>
  );
}
