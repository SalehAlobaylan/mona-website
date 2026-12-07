import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  DocumentStudio,
  type StudioInitialDocument,
} from "@/components/admin/document-studio";
import {
  createDefaultFeeContract,
  createDefaultReceipt,
} from "@/lib/document-presets";
import type { FeeProposalPayload } from "@/lib/document-schemas";

export const dynamic = "force-dynamic";

export default async function NewDocumentPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    consultationId?: string;
    fromProposalId?: string;
  }>;
}) {
  const sp = await searchParams;
  const rawType = sp.type;
  const docType: StudioInitialDocument["type"] =
    rawType === "LETTERHEAD" ||
    rawType === "RECEIPT" ||
    rawType === "FEE_CONTRACT"
      ? rawType
      : "FEE_PROPOSAL";

  const initial: StudioInitialDocument = {
    type: docType,
  };

  if (isDatabaseConfigured()) {
    try {
      // Lead -> Quote / Contract pre-fill bridge
      if (sp.consultationId) {
        const lead = await prisma.consultationRequest.findUnique({
          where: { id: sp.consultationId },
        });
        if (lead) {
          initial.clientName = lead.fullName;
          initial.clientPhone = lead.phone;
          initial.subject = lead.serviceType;
          initial.consultationId = lead.id;
        }
      }

      // Fee Proposal -> Receipt pre-fill bridge
      if (docType === "RECEIPT" && sp.fromProposalId) {
        const proposal = await prisma.legalDocument.findUnique({
          where: { id: sp.fromProposalId },
        });
        if (proposal) {
          const half = proposal.totalAmount
            ? Number(proposal.totalAmount) / 2
            : 1000;
          initial.clientName = proposal.clientName;
          initial.clientPhone = proposal.clientPhone || "";
          initial.subject = `سند قبض — ${proposal.subject}`;
          initial.payload = createDefaultReceipt(
            proposal.clientName,
            half,
            `دفعة من أتعاب: ${proposal.subject}`,
            proposal.docNumber
          ) as unknown as Record<string, unknown>;
        }
      }

      // Fee Proposal -> Fee Contract pre-fill bridge
      if (docType === "FEE_CONTRACT" && sp.fromProposalId) {
        const proposal = await prisma.legalDocument.findUnique({
          where: { id: sp.fromProposalId },
        });
        if (proposal) {
          const proposalPayload =
            proposal.payload as unknown as Partial<FeeProposalPayload>;
          initial.clientName = proposal.clientName;
          initial.clientPhone = proposal.clientPhone || "";
          initial.subject = proposal.subject;
          initial.consultationId = proposal.consultationId;
          initial.payload = createDefaultFeeContract({
            ...proposalPayload,
            subject: proposal.subject,
          }) as unknown as Record<string, unknown>;
        }
      }
    } catch (err) {
      console.error("[admin/documents/new] pre-fill failed:", err);
    }
  }

  return <DocumentStudio initial={initial} />;
}
