import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { generateReferenceNumber } from "@/lib/utils";
import { FIRM } from "@/data/firm";

const consultationSchema = z.object({
  fullName: z.string().trim().min(2, "يرجى إدخال الاسم الكامل"),
  phone: z.string().trim().min(8, "يرجى إدخال رقم جوال صحيح"),
  email: z.string().trim().email("بريد إلكتروني غير صالح").optional().or(z.literal("")),
  serviceType: z.string().trim().min(2),
  consultMode: z.enum(["REMOTE", "IN_PERSON", "FEE_PROPOSAL"]).default("REMOTE"),
  preferredTime: z.string().trim().optional(),
  details: z.string().trim().max(3000).optional(),
  sourcePage: z.string().trim().default("home"),
});

const MODE_LABELS: Record<"REMOTE" | "IN_PERSON" | "FEE_PROPOSAL", string> = {
  REMOTE: "استشارة عن بُعد (مرئية / هاتفية)",
  IN_PERSON: "استشارة حضورية في الرياض",
  FEE_PROPOSAL: "دراسة مستندات وعرض أتعاب",
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = consultationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "يرجى التحقق من الحقول المطلوبة.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const referenceNumber = generateReferenceNumber("MA");
    let savedToDb = false;

    if (isDatabaseConfigured()) {
      try {
        await prisma.consultationRequest.create({
          data: {
            referenceNumber,
            fullName: data.fullName,
            phone: data.phone,
            email: data.email || null,
            serviceType: data.serviceType,
            consultMode: data.consultMode,
            preferredTime: data.preferredTime || null,
            details: data.details || null,
            sourcePage: data.sourcePage,
          },
        });
        savedToDb = true;
      } catch (dbErr) {
        console.error("[consultations] Prisma insert failed:", dbErr);
      }
    }

    const modeLabel = MODE_LABELS[data.consultMode];
    const summaryLines = [
      "السلام عليكم ورحمة الله،",
      `طلب استشارة قانونية عبر الموقع الإلكتروني (مرجع: ${referenceNumber})`,
      `• الاسم: ${data.fullName}`,
      `• الجوال: ${data.phone}`,
      `• نوع الخدمة: ${data.serviceType}`,
      `• طريقة الاستشارة: ${modeLabel}`,
      data.preferredTime ? `• الفترة المفضلة: ${data.preferredTime}` : null,
      data.details ? `• التفاصيل: ${data.details}` : null,
    ].filter(Boolean);

    const encodedMessage = encodeURIComponent(summaryLines.join("\n"));

    return NextResponse.json({
      ok: true,
      referenceNumber,
      savedToDb,
      modeLabel,
      whatsappUrl: `https://wa.me/${FIRM.whatsappNumber}?text=${encodedMessage}`,
      mailtoUrl: `mailto:${FIRM.email}?subject=${encodeURIComponent(
        `طلب استشارة قانونية - ${referenceNumber}`
      )}&body=${encodedMessage}`,
    });
  } catch (err) {
    console.error("[consultations] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "حدث خطأ غير متوقع أثناء معالجة الطلب." },
      { status: 500 }
    );
  }
}
