import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/admin-auth";

const loginSchema = z.object({
  password: z.string().min(1, "يرجى إدخال كلمة المرور"),
  remember: z.boolean().optional().default(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "يرجى إدخال كلمة المرور." },
        { status: 400 }
      );
    }

    const valid = await verifyAdminPassword(parsed.data.password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "كلمة المرور غير صحيحة." },
        { status: 401 }
      );
    }

    const days = parsed.data.remember ? 30 : 1;
    const token = await createSessionToken(days);

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: days * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذر تسجيل الدخول، يرجى المحاولة مرة أخرى." },
      { status: 500 }
    );
  }
}
