import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { ArticlesCatalog } from "@/components/sections/articles-catalog";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "المدونة القانونية",
  description:
    "مقالات وتوعية قانونية حول الأنظمة السعودية: تنفيذ محاضر التسوية العمالية، العقود التجارية، الأحوال الشخصية، وإرشادات العملاء.",
};

export default function ArticlesPage() {
  return (
    <>
      <PageHero
        crumb="المدونة القانونية"
        title="المدونة والتوعية القانونية"
        description="مقالات وإرشادات عملية مكتوبة بلغة واضحة حول الأنظمة السعودية، لمساعدة الأفراد وأصحاب المنشآت على فهم حقوقهم والإجراءات النظامية الصحيحة."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <ArticlesCatalog />
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
