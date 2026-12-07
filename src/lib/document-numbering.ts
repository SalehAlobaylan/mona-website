import { prisma } from "@/lib/prisma";
import { generateDocNumber, type DocTypeValue } from "@/lib/document-schemas";

export async function getNextDocumentNumber(
  type: DocTypeValue
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix =
    type === "FEE_PROPOSAL"
      ? "QT"
      : type === "FEE_CONTRACT"
      ? "CNT"
      : type === "LETTERHEAD"
      ? "REF"
      : "REC";
  const keyPrefix = `${prefix}-${year}-`;

  const existing = await prisma.legalDocument.findMany({
    where: {
      docNumber: {
        startsWith: keyPrefix,
      },
    },
    select: { docNumber: true },
  });

  let maxSeq = 0;
  for (const row of existing) {
    const suffix = row.docNumber.slice(keyPrefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed > maxSeq) {
      maxSeq = parsed;
    }
  }

  return generateDocNumber(type, maxSeq + 1);
}
