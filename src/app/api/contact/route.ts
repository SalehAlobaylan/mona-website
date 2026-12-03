import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { generateReferenceNumber } from "@/lib/utils";
import { FIRM } from "@/data/firm";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "يرجى إدخال الاسم الكامل"),
  phone: z.string().trim().min(8, "يرجى إدخال رقم جوال صحيح"),
  email: z.string().trim().email("بريد إلكتروني غير صالح").optional().or(z.literal("")),
  subject: z.string().trim().min(2),
  message: z.string().trim().min(4, "يرجى كتابة نص الرسالة").max(3000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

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
    const referenceNumber = generateReferenceNumber("MSG");
    let savedToDb = false;

    if (isDatabaseConfigured()) {
      try {
        await prisma.contactMessage.create({
          data: {
            referenceNumber,
            fullName: data.fullName,
            phone: data.phone,
            email: data.email || null,
            subject: data.subject,
            message: data.message,
          },
        });
        savedToDb = true;
      } catch (dbErr) {
        console.error("[contact] Prisma insert failed:", dbErr);
      }
    }

    const text = [
      "السلام عليكم ورحمة الله،",
      `رسالة تواصل عبر الموقع (مرجع: ${referenceNumber})`,
      `• الاسم: ${data.fullName}`,
      `• الجوال: ${data.phone}`,
      `• الموضوع: ${data.subject}`,
      `• الرسالة: ${data.message}`,
    ].join("\n");

    const encoded = encodeURIComponent(text);

    return NextResponse.json({
      ok: true,
      referenceNumber,
      savedToDb,
      whatsappUrl: `https://wa.me/${FIRM.whatsappNumber}?text=${encoded}`,
      mailtoUrl: `mailto:${FIRM.email}?subject=${encodeURIComponent(
        `رسالة تواصل - ${referenceNumber}`
      )}&body=${encoded}`,
    });
  } catch (err) {
    console.error("[contact] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "حدث خطأ غير متوقع أثناء إرسال الرسالة." },
      { status: 500 }
    );
  }
}
