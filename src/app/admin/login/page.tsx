"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FIRM } from "@/data/firm";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, remember }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "كلمة المرور غير صحيحة.");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      const target =
        next && next.startsWith("/admin") && !next.startsWith("/admin/login")
          ? next
          : "/admin";

      router.push(target);
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-bl from-navy-deep via-navy to-navy-mid px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-sand/20 bg-white shadow-2xl">
        <div className="border-b border-border bg-sand-light/70 px-7 py-6 text-center">
          <Image
            src="/images/logo-navy.png"
            alt={FIRM.nameAr}
            width={190}
            height={52}
            className="mx-auto h-13 w-auto object-contain mb-3"
          />
          <h1 className="text-lg font-extrabold text-navy">
            دخول أدوات المكتب الرقمية
          </h1>
          <p className="text-xs text-muted mt-1">
            منطقة خاصة لإصدار عروض الأتعاب والورق الرسمي ومتابعة طلبات الموقع
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-bold text-navy mb-1.5"
            >
              كلمة المرور
            </label>
            <Input
              id="admin-password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              autoFocus
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 accent-navy"
            />
            <span>تذكرني على هذا الجهاز لمدة 30 يوماً</span>
          </label>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جارٍ التحقق...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>تسجيل الدخول</span>
              </>
            )}
          </Button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-muted hover:text-navy"
            >
              العودة إلى الموقع الرئيسي
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
