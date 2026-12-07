import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      dbConfigured: false,
      consultations: [],
      messages: [],
    });
  }

  try {
    const [consultations, messages] = await Promise.all([
      prisma.consultationRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      dbConfigured: true,
      consultations,
      messages,
    });
  } catch (err) {
    console.error("[admin/leads] GET failed:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تحميل طلبات الموقع." },
      { status: 500 }
    );
  }
}
