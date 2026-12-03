import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { ServicesCatalog } from "@/components/sections/services-catalog";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "الخدمات القانونية",
  description:
    "استعرض خدمات مكتب المحامية منى عبدالرحمن العلي: القضايا العمالية والتنفيذ، استشارات الشركات، التقاضي، صياغة العقود، الأحوال الشخصية، والمنازعات العقارية.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumb="الخدمات القانونية"
        title="الخدمات القانونية والتخصصات"
        description="حزمة متكاملة من الخدمات القضائية والاستشارية والتنفيذية المصممة لحماية مصالح الأفراد والشركات وفق أحدث الأنظمة السعودية."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <ServicesCatalog detailed />
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20 border-t border-border">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              سياسة الأتعاب والتعاقد
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              شفافية كاملة في عروض الأتعاب قبل البدء
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted">
              نعتمد في مكتب المحامية منى عبدالرحمن العلي نموذج عرض أتعاب رسمي ومكتوب يضمن وضوح الالتزامات لكلا الطرفين.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-canvas/50 p-7 space-y-2.5">
              <span className="text-xs font-bold text-gold-dark">أولاً</span>
              <h3 className="text-lg font-extrabold text-navy">تحديد نطاق العمل بدقة</h3>
              <p className="text-sm leading-7 text-ink-secondary">
                يُدرج في عرض الأتعاب تفصيل دقيق لكل إجراء مشمول بالخدمة، مع توضيح الأعمال الخارجة عن النطاق بحيث لا توجد أي رسوم مفاجئة.
              </p>
            </div>
            <div className="rounded-2xl border border-navy bg-navy p-7 text-white shadow-xl space-y-2.5">
              <span className="text-xs font-bold text-sand">ثانياً</span>
              <h3 className="text-lg font-extrabold text-sand">آلية سداد مرحلية واضحة</h3>
              <p className="text-sm leading-7 text-white/85">
                تُقسم الأتعاب المهنية على دفعات مرتبطة بمراحل العمل الفعلية (مثلاً 50% عند التعاقد و50% عند إنجاز الإجراء أو إعادة تقديم الطلب)، مع توضيح استثناء الرسوم الحكومية الخارجية.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-canvas/50 p-7 space-y-2.5">
              <span className="text-xs font-bold text-gold-dark">ثالثاً</span>
              <h3 className="text-lg font-extrabold text-navy">صلاحية العرض وعقد رسمي</h3>
              <p className="text-sm leading-7 text-ink-secondary">
                يصدر عرض الأتعاب الرسمي بمدة صلاحية محددة (7 أيام عادةً)، ويُبرم عقد خدمات قانونية مكتوب يؤكد التزام المكتب ببذل العناية المهنية اللازمة.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="تحتاج إلى عرض أتعاب لملفك أو استشارة فورية؟"
        description="شاركنا ملخص موضوعك وسنتواصل معك لتقييم الملف وتقديم التوجيه المناسب."
      />
    </>
  );
}
