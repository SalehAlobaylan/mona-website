"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plus,
} from "lucide-react";
import { FIRM } from "@/data/firm";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ADMIN_LINKS = [
  { href: "/admin", label: "الرئيسية", icon: LayoutDashboard, exact: true },
  { href: "/admin/documents", label: "المستندات", icon: FileText, exact: false },
  { href: "/admin/leads", label: "طلبات الموقع", icon: Inbox, exact: false },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = React.useState(false);

  if (pathname === "/admin/login" || pathname.endsWith("/print")) {
    return null;
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-navy/15 bg-navy text-white shadow-md">
      <div className="mx-auto max-w-[1320px] px-3.5 sm:px-6">
        {/* Top Row: Brand + Desktop Nav + Actions */}
        <div className="flex items-center justify-between gap-2 py-2.5 sm:py-3">
          <div className="flex items-center gap-4 min-w-0">
            <Link href="/admin" className="flex items-center gap-2.5 shrink-0">
              <Image
                src="/images/logo-white.png"
                alt={FIRM.nameAr}
                width={150}
                height={40}
                className="h-8 sm:h-10 w-auto object-contain"
              />
              <span className="hidden lg:inline-block rounded-full border border-sand/25 bg-sand/12 px-2.5 py-0.5 text-xs font-bold text-sand">
                أدوات المكتب
              </span>
            </Link>

            <nav
              className="hidden md:flex items-center gap-1"
              aria-label="تنقل لوحة المكتب"
            >
              {ADMIN_LINKS.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                      active
                        ? "bg-sand text-navy"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/admin/documents/new?type=FEE_PROPOSAL"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gold px-3 sm:px-3.5 text-xs sm:text-sm font-bold text-navy-deep hover:bg-sand transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>مستند جديد</span>
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white/85 hover:bg-white/10 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>الموقع</span>
            </Link>
            <Button
              type="button"
              variant="outlineLight"
              size="sm"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="تسجيل الخروج"
              className="h-9 px-2.5 sm:px-3 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </Button>
          </div>
        </div>

        {/* Mobile-Only 3-Tab Navigation Row (Zero Clipping/Wrapping) */}
        <nav
          className="grid grid-cols-3 gap-1.5 border-t border-white/10 py-2 md:hidden"
          aria-label="تنقل لوحة المكتب للجوال"
        >
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold whitespace-nowrap transition-colors",
                  active
                    ? "bg-sand text-navy shadow-2xs"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
