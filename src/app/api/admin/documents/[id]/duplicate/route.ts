import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getNextDocumentNumber } from "@/lib/document-numbering";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "قاعدة البيانات غير مهيأة بعد." },
      { status: 503 }
    );
  }

  try {
    const source = await prisma.legalDocument.findUnique({ where: { id } });
    if (!source) {
      return NextResponse.json(
        { ok: false, error: "المستند الأصلي غير موجود." },
        { status: 404 }
      );
    }

    const docNumber = await getNextDocumentNumber(source.type);

    const duplicated = await prisma.legalDocument.create({
      data: {
        docNumber,
        type: source.type,
        status: "DRAFT",
        clientName: `${source.clientName} (نسخة)`,
        clientPhone: source.clientPhone,
        subject: source.subject,
        totalAmount: source.totalAmount,
        currency: source.currency,
        payload: source.payload as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ ok: true, document: duplicated });
  } catch (err) {
    console.error("[admin/documents/[id]/duplicate] POST failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تكرار المستند." },
      { status: 500 }
    );
  }
}
