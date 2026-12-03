"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  FileCheck2,
  FilePenLine,
  HeartHandshake,
  Home,
  Scale,
} from "lucide-react";
import {
  LEGAL_SERVICES,
  type LegalService,
  type ServiceCategory,
} from "@/data/firm";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TABS: { value: ServiceCategory; label: string }[] = [
  { value: "all", label: "جميع الخدمات" },
  { value: "individuals", label: "الأفراد" },
  { value: "corporate", label: "الشركات" },
  { value: "execution", label: "التنفيذ والعقود" },
];

function ServiceIcon({ icon }: { icon: LegalService["icon"] }) {
  const cls = "h-6 w-6";
  switch (icon) {
    case "file-check":
      return <FileCheck2 className={cls} />;
    case "building":
      return <Building2 className={cls} />;
    case "scale":
      return <Scale className={cls} />;
    case "file-pen":
      return <FilePenLine className={cls} />;
    case "heart-handshake":
      return <HeartHandshake className={cls} />;
    case "home":
      return <Home className={cls} />;
  }
}

export function ServicesCatalog({
  detailed = false,
}: {
  detailed?: boolean;
}) {
  const [active, setActive] = React.useState<ServiceCategory>("all");

  const filtered =
    active === "all"
      ? LEGAL_SERVICES
      : LEGAL_SERVICES.filter((s) => s.categories.includes(active));

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
            {detailed ? "دليل الخدمات التفصيلي" : "مجالات الممارسة القانونية"}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
            {detailed
              ? "اختر القطاع أو مجال الخدمة"
              : "خدمات قانونية شاملة للأفراد والشركات"}
          </h2>
          {!detailed && (
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-muted">
              نغطي أبرز المسارات القضائية والاستشارية وفق أحدث التشريعات والأنظمة المعمول بها في المملكة العربية السعودية.
            </p>
          )}
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-white p-1.5"
          role="tablist"
        >
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active === tab.value}
              onClick={() => setActive(tab.value)}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-semibold transition-all cursor-pointer",
                active === tab.value
                  ? "bg-navy text-white"
                  : "text-ink-secondary hover:bg-navy/5 hover:text-navy"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => (
          <article
            key={service.id}
            id={detailed ? service.id : undefined}
            className="group relative flex flex-col gap-3.5 overflow-hidden rounded-2xl border border-border bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-gold/45 hover:shadow-lg hover:shadow-navy/8"
          >
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-l from-navy to-gold opacity-0 transition-opacity group-hover:opacity-100" />
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-sand">
                <ServiceIcon icon={service.icon} />
              </div>
              <Badge variant="sand">{service.tag}</Badge>
            </div>

            <h3 className="text-lg font-extrabold text-navy leading-snug">
              {service.title}
            </h3>
            <p className="text-sm text-ink-secondary leading-7">
              {service.summary}
            </p>

            <ul className="mt-1 flex flex-col gap-2 border-t border-dashed border-border pt-3.5">
              {(detailed ? service.bullets : service.bullets.slice(0, 3)).map(
                (item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-[13px] text-muted"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>

            <div className="mt-auto pt-4">
              {detailed ? (
                <Link
                  href="/consultation"
                  className={cn(buttonVariants({ variant: "default" }), "w-full")}
                >
                  اطلب هذه الخدمة الآن
                </Link>
              ) : (
                <Link
                  href={`/services#${service.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:text-gold-dark transition-colors"
                >
                  <span>تفاصيل الخدمة</span>
                  <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
