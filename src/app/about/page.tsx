import type { Metadata } from "next";
import Image from "next/image";
import { Award, Shield, Target, FileText, Lock, Activity, Scale } from "lucide-react";
import { FIRM } from "@/data/firm";
import { PageHero } from "@/components/sections/page-hero";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "عن المكتب",
  description: `تعرف على مكتب ${FIRM.nameAr} بالرياض (ترخيص ${FIRM.licenseNumber})، رسالتنا، قيمنا المهنية، وميثاق خدمة العملاء.`,
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="عن المكتب"
        title={`عن مكتب ${FIRM.shortNameAr}`}
        description="ممارسة قانونية سعودية راسخة تجمع بين الدقة النظامية، وضوح التواصل، وحماية مصالح الأفراد والشركات وفق أعلى معايير المسؤولية المهنية."
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              الهوية المهنية للمكتب
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy leading-snug mb-4">
              نهج يرتكز على الدقة والموثوقية والالتزام بالأنظمة
            </h2>
            <p className="text-base leading-8 text-ink-secondary mb-4">
              {FIRM.aboutAr}
            </p>
            <p className="text-base leading-8 text-ink-secondary mb-6">
              نحرص في المكتب على دراسة كل ملف بعمق قبل تقديم التوصية القانونية، وتوضيح الموقف النظامي بواقعية وشفافية تامة، مع صياغة خطط عمل واضحة النطاق تضمن للعميل معرفة حقوقه والتزاماته وخطواته المقبلة في كل مرحلة.
            </p>
            <div className="rounded-xl border-r-4 border-navy bg-sand-light p-5">
              <p
                dir="ltr"
                className="text-left text-sm font-medium leading-7 text-navy"
              >
                {FIRM.aboutEn}
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[20px] bg-navy p-8 sm:p-10 text-white shadow-xl">
            <div className="pointer-events-none absolute inset-3.5 rounded-[14px] border border-sand/18" />
            <Image
              src="/images/logo-beige.png"
              alt={FIRM.nameAr}
              width={240}
              height={72}
              className="h-16 w-auto object-contain mb-6 relative z-10"
            />
            <p className="relative z-10 text-base leading-9 text-white/90 mb-7">
              «نسعى إلى تقديم حلول قانونية مدروسة، وبناء علاقات مهنية قائمة على الثقة، وحماية مصالح العملاء وفق أعلى معايير المهنية والمسؤولية.»
            </p>
            <div className="relative z-10 grid grid-cols-2 gap-4 border-t border-sand/20 pt-5">
              <div>
                <span className="block text-xs text-sand/85">الترخيص المهني</span>
                <strong>مرخصة رقم {FIRM.licenseNumber}</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">الاختصاص الجغرافي</span>
                <strong>الرياض وكافة مناطق المملكة</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">قطاعات الخدمة</span>
                <strong>الأفراد والمنشآت التجارية</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">القيم الأساسية</span>
                <strong>الدقة • السرية • النزاهة</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              الرؤية والرسالة والقيم
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              المبادئ التي تحكم عملنا اليومي
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-white p-7 space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-sand">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-navy">الرؤية</h3>
              <p className="text-sm leading-7 text-ink-secondary">
                أن نكون الشريك القانوني الأكثر موثوقية للأفراد والشركات في الرياض والمملكة، عبر تقديم خدمات قانونية رفيعة المستوى تواكب التطورات التشريعية السعودية.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-7 space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-sand">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-navy">الرسالة</h3>
              <p className="text-sm leading-7 text-ink-secondary">
                تقديم حلول قانونية مدروسة ووقائية وعلاجية تحمي حقوق عملائنا، وتختصر عليهم تعقيدات الإجراءات القضائية والتنفيذية بوضوح ومهنية عالية.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-7 space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-sand">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-navy">ميثاق العناية المهنية</h3>
              <p className="text-sm leading-7 text-ink-secondary">
                نلتزم ببذل أقصى درجات العناية المهنية والالتزام بالسرية المطلقة والصدق في التقييم القانوني، وتجنّب أي تضارب في المصالح.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-gold/30 bg-sand-light py-16">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              ميثاق خدمة العميل
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              ماذا تتوقع عند التعامل مع مكتبنا؟
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                icon: <FileText className="h-5 w-5" />,
                title: "توثيق مكتوب للنطاق",
                desc: "قبل بدء أي إجراء، تحصل على عرض أتعاب يحدد البنود المشمولة وغير المشمولة بوضوح تام.",
              },
              {
                num: "02",
                icon: <Lock className="h-5 w-5" />,
                title: "سرية البيانات والوثائق",
                desc: "تُحفظ كافة المستندات والمراسلات في بيئة آمنة ولا يُطّلع عليها إلا الفريق المعني بملفك.",
              },
              {
                num: "03",
                icon: <Activity className="h-5 w-5" />,
                title: "تحديثات منتظمة",
                desc: "إشعارك بكل تطور جوهري أو ملاحظة إجرائية ترد على ملفك في المنصات العدلية أو التنفيذية.",
              },
              {
                num: "04",
                icon: <Scale className="h-5 w-5" />,
                title: "رأي قانوني موضوعي",
                desc: "تقديم تقييم أمين لنقاط القوة والمخاطر النظامية دون وعود مبالغ فيها لتمكينك من القرار السليم.",
              },
            ].map((item) => (
              <div key={item.num} className="rounded-2xl border border-gold/30 bg-white p-6 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sand-light text-navy">
                    {item.icon}
                  </span>
                  <span className="text-xl font-extrabold text-navy/15">{item.num}</span>
                </div>
                <h3 className="text-base font-bold text-navy">{item.title}</h3>
                <p className="text-sm leading-6 text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="جاهزون للاستماع لقضيتك وتقديم التوجيه القانوني السليم"
        description="احجز جلستك الاستشارية الأولى مع مكتب المحامية منى عبدالرحمن العلي بخطوات بسيطة."
      />
    </>
  );
}
