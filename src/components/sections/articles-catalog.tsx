"use client";

import * as React from "react";
import Link from "next/link";
import {
  LEGAL_ARTICLES,
  type ArticleCategory,
  type LegalArticle,
} from "@/data/firm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TABS: { value: ArticleCategory; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "labor", label: "العمالي والتنفيذ" },
  { value: "corporate", label: "الشركات والعقود" },
  { value: "family", label: "الأحوال الشخصية" },
  { value: "guides", label: "إرشاد العملاء" },
];

export function ArticlesCatalog() {
  const [active, setActive] = React.useState<ArticleCategory>("all");
  const [selected, setSelected] = React.useState<LegalArticle | null>(null);

  const filtered =
    active === "all"
      ? LEGAL_ARTICLES
      : LEGAL_ARTICLES.filter((a) => a.category === active);

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
            مكتبة المعرفة القانونية
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
            تصفح المقالات حسب المجال
          </h2>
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
        {filtered.map((article) => (
          <article
            key={article.slug}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/8"
          >
            <div className="flex items-center justify-between border-b-[3px] border-gold bg-gradient-to-l from-navy to-navy-mid px-6 py-5">
              <span className="rounded-full bg-sand/15 px-3 py-1 text-xs font-bold text-sand">
                {article.categoryLabel}
              </span>
              <span className="text-xs text-white/75">{article.readTime}</span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-6">
              <h3 className="text-[17px] font-extrabold leading-snug text-navy">
                {article.title}
              </h3>
              <p className="text-sm leading-7 text-muted">{article.excerpt}</p>
              <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
                <span>فريق المكتب القانوني</span>
                <button
                  type="button"
                  onClick={() => setSelected(article)}
                  className="text-sm font-bold text-navy hover:text-gold-dark transition-colors cursor-pointer"
                >
                  قراءة المقال كاملاً ◂
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          title={selected?.title ?? "مقال قانوني"}
          className="w-[min(92vw,740px)]"
        >
          {selected && (
            <div className="space-y-4 text-sm leading-8 text-ink-secondary">
              {selected.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2.5">
                  {sec.heading && (
                    <h4 className="text-base font-extrabold text-navy pt-1">
                      {sec.heading}
                    </h4>
                  )}
                  {sec.paragraphs?.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {sec.bullets && (
                    <ul className="space-y-2">
                      {sec.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              <p className="text-xs text-muted pt-2 border-t border-border">
                * هذا المحتوى للتوعية القانونية العامة ولا يُغني عن الاستشارة القانونية الخاصة بملفك.
              </p>
              <div className="pt-1">
                <Link
                  href="/consultation"
                  onClick={() => setSelected(null)}
                  className={buttonVariants({ variant: "default" })}
                >
                  {selected.ctaText}
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
