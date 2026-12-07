import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  getClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";

const loginSchema = z.object({
  password: z.string().min(1, "يرجى إدخال كلمة المرور"),
  remember: z.boolean().optional().default(true),
});

function formatLockoutMessage(retryAfterSeconds: number): string {
  const mins = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  return `تم تجاوز الحد المسموح لمحاولات الدخول. يرجى المحاولة بعد ${mins} ${
    mins === 1 ? "دقيقة" : mins === 2 ? "دقيقتين" : mins <= 10 ? "دقائق" : "دقيقة"
  }.`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  // Enforce brute-force rate limit before verifying credentials
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: formatLockoutMessage(limit.retryAfterSeconds) },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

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
      const outcome = recordFailedLogin(ip);
      // Small server-side throttle against automated guessing
      await new Promise((r) => setTimeout(r, 450));

      if (outcome.locked) {
        return NextResponse.json(
          { ok: false, error: formatLockoutMessage(outcome.retryAfterSeconds) },
          {
            status: 429,
            headers: { "Retry-After": String(outcome.retryAfterSeconds) },
          }
        );
      }

      return NextResponse.json(
        {
          ok: false,
          error: `كلمة المرور غير صحيحة. (متبقي ${outcome.remainingAttempts} محاولات)`,
        },
        { status: 401 }
      );
    }

    clearLoginFailures(ip);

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
