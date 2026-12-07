import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

const patchLeadSchema = z.object({
  kind: z.enum(["consultation", "contact"]).default("consultation"),
  status: z.enum(["NEW", "REVIEWING", "SCHEDULED", "COMPLETED", "ARCHIVED"]),
});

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
    const parsed = patchLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "حالة الطلب غير صالحة." },
        { status: 400 }
      );
    }

    if (parsed.data.kind === "contact") {
      const updated = await prisma.contactMessage.update({
        where: { id },
        data: { status: parsed.data.status },
      });
      return NextResponse.json({ ok: true, lead: updated });
    }

    const updated = await prisma.consultationRequest.update({
      where: { id },
      data: { status: parsed.data.status },
    });
    return NextResponse.json({ ok: true, lead: updated });
  } catch (err) {
    console.error("[admin/leads/[id]] PATCH failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تحديث حالة الطلب." },
      { status: 500 }
    );
  }
}
