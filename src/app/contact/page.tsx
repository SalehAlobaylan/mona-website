import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FIRM } from "@/data/firm";
import { PageHero } from "@/components/sections/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "اتصل بنا",
  description: `تواصل مع مكتب ${FIRM.shortNameAr} بالرياض — هاتف وواتساب ${FIRM.phoneDisplay}، البريد الرسمي ${FIRM.email}، ترخيص ${FIRM.licenseNumber}.`,
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumb="اتصل بنا"
        title={`التواصل مع مكتب ${FIRM.shortNameAr}`}
        description="يسعدنا استقبال استفساراتكم وطلبات الاستشارات القانونية عبر قنواتنا الرسمية في مدينة الرياض أو عن بُعد."
      />

      <section className="py-16">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-white p-6 space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
                <Phone className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-navy">الجوال والواتساب</h3>
              <a
                href={`tel:${FIRM.phoneHref}`}
                dir="ltr"
                className="block font-bold text-navy hover:underline"
              >
                {FIRM.phoneDisplay}
              </a>
              <a
                href={`https://wa.me/${FIRM.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs font-semibold text-gold-dark hover:underline"
              >
                فتح محادثة واتساب مباشرة ◂
              </a>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
                <Mail className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-navy">البريد الإلكتروني</h3>
              <a
                href={`mailto:${FIRM.email}`}
                dir="ltr"
                className="block font-bold text-navy hover:underline"
              >
                {FIRM.email}
              </a>
              <p className="text-xs text-muted">لإرسال المستندات والخطابات الرسمية</p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-navy">المقر الرئيسي</h3>
              <p className="font-bold text-navy text-sm">{FIRM.cityAr}</p>
              <p className="text-xs text-muted">استشارات حضورية وعن بُعد لجميع المناطق</p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sand-light text-navy">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-navy">أوقات العمل والترخيص</h3>
              <p className="font-bold text-navy text-sm">{FIRM.hoursAr}</p>
              <p className="text-xs text-muted">ترخيص المحاماة رقم: {FIRM.licenseNumber}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <ContactForm />

            <aside className="space-y-5">
              <div className="rounded-2xl bg-navy p-6 text-white shadow-lg">
                <Image
                  src="/images/logo-white.png"
                  alt={FIRM.nameAr}
                  width={200}
                  height={56}
                  className="h-14 w-auto object-contain mb-4"
                />
                <h3 className="text-base font-extrabold text-sand mb-2">
                  تنويه مهني مهم
                </h3>
                <p className="text-sm leading-7 text-white/82">
                  إرسال رسالة أو استفسار عبر الموقع الإلكتروني لا يُنشئ علاقة توكيل قانوني تلقائية؛ إذ تبدأ علاقة التوكيل والتمثيل القانوني رسمياً بعد دراسة الملف وتوقيع عقد الأتعاب وإصدار الوكالة الشرعية عند الحاجة.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-white p-6">
                <h3 className="text-base font-extrabold text-navy mb-2">
                  هل تبحث عن حجز موعد محدد؟
                </h3>
                <p className="text-sm text-muted leading-7 mb-4">
                  استخدم بوابة حجز الاستشارات لاختيار نوع الاستشارة والفترة الزمنية المناسبة لك مباشرة.
                </p>
                <Link
                  href="/consultation"
                  className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                >
                  الانتقال لبوابة حجز الاستشارات
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
