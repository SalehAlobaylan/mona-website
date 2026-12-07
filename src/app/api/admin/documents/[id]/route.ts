import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { updateDocumentSchema } from "@/lib/document-schemas";

export async function GET(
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
    const document = await prisma.legalDocument.findUnique({ where: { id } });
    if (!document) {
      return NextResponse.json(
        { ok: false, error: "المستند غير موجود." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, document });
  } catch (err) {
    console.error("[admin/documents/[id]] GET failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تحميل المستند." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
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
    const body = await request.json();
    const parsed = updateDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "بيانات التحديث غير صالحة.",
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.legalDocument.update({
      where: { id },
      data: {
        ...(d.status ? { status: d.status } : {}),
        ...(d.clientName ? { clientName: d.clientName } : {}),
        ...(d.clientPhone !== undefined
          ? { clientPhone: d.clientPhone || null }
          : {}),
        ...(d.subject ? { subject: d.subject } : {}),
        ...(d.totalAmount !== undefined ? { totalAmount: d.totalAmount } : {}),
        ...(d.payload
          ? { payload: d.payload as Prisma.InputJsonValue }
          : {}),
      },
    });

    return NextResponse.json({ ok: true, document: updated });
  } catch (err) {
    console.error("[admin/documents/[id]] PATCH failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تحديث المستند." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    // Soft-archive legal records instead of hard-deleting
    const archived = await prisma.legalDocument.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
    return NextResponse.json({ ok: true, document: archived });
  } catch (err) {
    console.error("[admin/documents/[id]] DELETE failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر أرشفة المستند." },
      { status: 500 }
    );
  }
}
