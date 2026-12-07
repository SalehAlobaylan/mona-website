import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  createDocumentSchema,
  generateDocNumber,
} from "@/lib/document-schemas";
import { getNextDocumentNumber } from "@/lib/document-numbering";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, documents: [], dbConfigured: false });
  }

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const where: Prisma.LegalDocumentWhereInput = {};
    if (type && type !== "ALL") {
      where.type = type as Prisma.EnumDocumentTypeFilter["equals"];
    }
    if (status && status !== "ALL") {
      where.status = status as Prisma.EnumDocumentStatusFilter["equals"];
    }
    if (q) {
      where.OR = [
        { clientName: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
        { docNumber: { contains: q, mode: "insensitive" } },
      ];
    }

    const documents = await prisma.legalDocument.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ ok: true, documents, dbConfigured: true });
  } catch (err) {
    console.error("[admin/documents] GET failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تحميل المستندات من قاعدة البيانات." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createDocumentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ?? "يرجى التحقق من بيانات المستند.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        ok: true,
        dbConfigured: false,
        document: {
          id: `local-${Date.now()}`,
          docNumber: generateDocNumber(data.type),
          ...data,
          issuedAt: new Date().toISOString(),
        },
      });
    }

    const docNumber = await getNextDocumentNumber(data.type);

    const created = await prisma.legalDocument.create({
      data: {
        docNumber,
        type: data.type,
        status: data.status,
        clientName: data.clientName,
        clientPhone: data.clientPhone || null,
        subject: data.subject,
        totalAmount:
          typeof data.totalAmount === "number" ? data.totalAmount : null,
        payload: data.payload as Prisma.InputJsonValue,
        consultationId: data.consultationId || null,
      },
    });

    return NextResponse.json({
      ok: true,
      dbConfigured: true,
      document: created,
    });
  } catch (err) {
    console.error("[admin/documents] POST failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر حفظ المستند في قاعدة البيانات." },
      { status: 500 }
    );
  }
}
