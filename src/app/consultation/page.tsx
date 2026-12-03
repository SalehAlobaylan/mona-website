import type { Metadata } from "next";
import { FIRM } from "@/data/firm";
import { PageHero } from "@/components/sections/page-hero";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "حجز استشارة قانونية",
  description:
    "احجز استشارتك القانونية حضورياً في الرياض أو عن بُعد مع مكتب المحامية منى عبدالرحمن العلي، أو اطلب دراسة ملف وعرض أتعاب مكتوب.",
};

export default function ConsultationPage() {
  return (
    <>
      <PageHero
        crumb="حجز استشارة قانونية"
        title="بوابة حجز الاستشارات القانونية"
        description="اختر طريقة الاستشارة والفترة المناسبة لك، وأرفق ملخص موضوعك ليقوم مكتب المحامية منى عبدالرحمن العلي بتوثيق الطلب والتواصل لتأكيد الموعد."
      />

      <section className="py-16">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[1.28fr_0.72fr]">
          <ConsultationForm variant="full" sourcePage="consultation" />

          <aside className="space-y-5">
            <div className="rounded-2xl bg-navy p-6 text-white shadow-lg">
              <h3 className="text-lg font-extrabold text-sand mb-2">
                تواصل فوري مع المكتب
              </h3>
              <p className="text-sm text-white/80 leading-7 mb-5">
                للحالات العاجلة أو المواعيد القريبة، يمكنك التواصل مباشرة خلال أوقات العمل الرسمية:
              </p>
              <div className="flex flex-col gap-2.5">
                <a
                  href={`tel:${FIRM.phoneHref}`}
                  dir="ltr"
                  className={cn(buttonVariants({ variant: "sand" }), "w-full")}
                >
                  {FIRM.phoneDisplay}
                </a>
                <a
                  href={`https://wa.me/${FIRM.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "outlineLight" }), "w-full")}
                >
                  محادثة واتساب مباشرة
                </a>
                <a
                  href={`mailto:${FIRM.email}`}
                  dir="ltr"
                  className={cn(buttonVariants({ variant: "outlineLight" }), "w-full")}
                >
                  {FIRM.email}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6">
              <h3 className="text-base font-extrabold text-navy mb-3">
                كيف تجهّز نفسك للاستشارة؟
              </h3>
              <ul className="space-y-2.5 text-sm text-muted">
                {[
                  "تجهيز نسخة واضحة من العقود أو الصكوك أو محاضر التسوية الودية.",
                  "تدوين التواريخ الأساسية للواقعة أو أي طلبات سابقة في منصة ناجز.",
                  "كتابة أهم 3 أسئلة ترغب في الحصول على إجابة نظامية حاسمة بشأنها.",
                  "توضيح وجود أي مهل نظامية قريبة (مثل مدة الاعتراض أو الجلسة).",
                ].map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6">
              <h3 className="text-base font-extrabold text-navy mb-2">
                ضمان الخصوصية والسرية
              </h3>
              <p className="text-sm leading-7 text-muted">
                يلتزم مكتب {FIRM.shortNameAr} (ترخيص رقم {FIRM.licenseNumber}) بالمحافظة التامة على سرية كافة المعلومات والوثائق التي يطلع عليها سواء تم التعاقد اللاحق أم لا.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
