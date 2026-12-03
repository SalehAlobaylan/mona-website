"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { FIRM, NAV_LINKS } from "@/data/firm";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Utility Top Bar */}
      <div className="bg-navy-deep text-white/85 text-xs sm:text-[13px] border-b border-sand/15">
        <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="rounded-full border border-sand/25 bg-sand/12 px-3 py-0.5 text-xs font-semibold text-sand">
              ترخيص محاماة رقم: {FIRM.licenseNumber}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold" />
              {FIRM.cityAr}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gold" />
              {FIRM.hoursAr}
            </span>
          </div>
          <a
            href={`mailto:${FIRM.email}`}
            className="inline-flex items-center gap-1.5 hover:text-sand transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-gold" />
            <span dir="ltr">{FIRM.email}</span>
          </a>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-[78px] max-w-[1220px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="shrink-0"
            aria-label={`الرئيسية - ${FIRM.nameAr}`}
          >
            <Image
              src="/images/logo-navy.png"
              alt={FIRM.nameAr}
              width={210}
              height={54}
              priority
              className="h-12 sm:h-[54px] w-auto object-contain"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-2.5 text-[15px] font-medium transition-colors",
                    isActive
                      ? "font-bold text-navy after:absolute after:right-3.5 after:left-3.5 after:bottom-0.5 after:h-[2.5px] after:rounded-full after:bg-gold"
                      : "text-ink-secondary hover:bg-navy/5 hover:text-navy"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${FIRM.phoneHref}`}
              dir="ltr"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-sand-light transition-colors"
            >
              <Phone className="h-4 w-4 text-gold-dark" />
              {FIRM.phoneDisplay}
            </a>
            <Link
              href="/consultation"
              className={buttonVariants({ variant: "default", size: "default" })}
            >
              تواصل مباشر
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح القائمة"
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-border bg-white text-navy cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-deep/55 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="fixed inset-y-0 right-0 flex w-[min(320px,86vw)] flex-col gap-5 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Image
                src="/images/logo-navy.png"
                alt={FIRM.nameAr}
                width={170}
                height={44}
                className="h-11 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق القائمة"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-navy cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex flex-col gap-1.5">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-lg px-3.5 py-3 text-base font-medium",
                      isActive
                        ? "bg-sand-light font-bold text-navy"
                        : "text-ink-secondary hover:bg-navy/5"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-auto flex flex-col gap-2.5 border-t border-border pt-4">
              <a
                href={`tel:${FIRM.phoneHref}`}
                dir="ltr"
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                {FIRM.phoneDisplay}
              </a>
              <Link
                href="/consultation"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
              >
                احجز استشارة قانونية
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
