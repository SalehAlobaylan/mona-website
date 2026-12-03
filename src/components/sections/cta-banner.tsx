import Link from "next/link";
import { FIRM } from "@/data/firm";
import { buttonVariants } from "@/components/ui/button";

export function CtaBanner({
  title = "هل لديك استشارة قانونية أو ملف يحتاج إلى مراجعة؟",
  description = "تواصل مباشرة مع مكتب المحامية منى عبدالرحمن العلي لحجز موعد استشارة أو طلب دراسة مستندات وتقديم عرض أتعاب واضح.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-[26px] border border-sand/20 bg-gradient-to-l from-navy-deep to-navy p-8 sm:p-12 text-white lg:flex-row lg:items-center">
          <div className="absolute inset-y-0 right-0 w-1.5 bg-gold" />
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug mb-2">
              {title}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-7">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/consultation"
              className={buttonVariants({ variant: "sand", size: "lg" })}
            >
              احجز استشارة الآن
            </Link>
            <a
              href={`https://wa.me/${FIRM.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outlineLight", size: "lg" })}
            >
              تواصل عبر واتساب
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
