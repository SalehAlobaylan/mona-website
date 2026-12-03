import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileSearch,
  FileText,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  ENGAGEMENT_MODELS,
  FIRM,
  LEGAL_ARTICLES,
  WORKFLOW_STEPS,
} from "@/data/firm";
import { buttonVariants } from "@/components/ui/button";
import { ConsultationForm } from "@/components/forms/consultation-form";
import { ServicesCatalog } from "@/components/sections/services-catalog";
import { FaqSection } from "@/components/sections/faq-section";
import { CtaBanner } from "@/components/sections/cta-banner";
import { cn } from "@/lib/utils";

function WorkflowIcon({ icon }: { icon: string }) {
  const cls = "h-5 w-5";
  switch (icon) {
    case "calendar":
      return <Calendar className={cls} />;
    case "file-search":
      return <FileSearch className={cls} />;
    case "message-square":
      return <MessageSquare className={cls} />;
    default:
      return <ShieldCheck className={cls} />;
  }
}

export default function HomePage() {
  return (
    <>
      {/* Design #3 Signature Hero: Executive Banner + Floating Quick Consultation Card */}
      <section className="hero-portal-bg relative overflow-hidden pt-10">
        <div className="hero-pattern pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[64%]" />
        <Image
          src="/images/emblem-white.png"
          alt=""
          width={430}
          height={430}
          aria-hidden="true"
          className="pointer-events-none absolute right-[34%] top-1/2 hidden -translate-y-1/2 w-[420px] opacity-[0.055] select-none lg:block"
        />

        <div className="relative z-10 mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-10 px-4 sm:px-6 pb-14 lg:grid-cols-[1.15fr_0.9fr]">
          <div className="text-white lg:pl-4">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sand/30 bg-sand/12 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-sand">
              <span className="h-2 w-2 rounded-full bg-gold" />
              بوابة الاستشارات والخدمات القانونية — الرياض
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.28] mb-4">
              مكتب المحامية
              <span className="block text-sand mt-1">منى عبدالرحمن العلي</span>
            </h1>

            <p className="max-w-xl text-base leading-8 text-white/85 mb-7">
              {FIRM.aboutAr}
            </p>

            <div className="grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2 mb-8">
              <div className="flex items-center gap-2.5 rounded-[10px] border border-sand/18 bg-white/6 px-3.5 py-2.5 text-sm text-white/95">
                <ShieldCheck className="h-4 w-4 text-gold shrink-0" />
                <span>مرخصة من وزارة العدل ({FIRM.licenseNumber})</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-[10px] border border-sand/18 bg-white/6 px-3.5 py-2.5 text-sm text-white/95">
                <Lock className="h-4 w-4 text-gold shrink-0" />
                <span>سرية مهنية تامة لكافة الملفات</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-[10px] border border-sand/18 bg-white/6 px-3.5 py-2.5 text-sm text-white/95">
                <FileText className="h-4 w-4 text-gold shrink-0" />
                <span>عروض أتعاب واضحة ومكتوبة</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-[10px] border border-sand/18 bg-white/6 px-3.5 py-2.5 text-sm text-white/95">
                <Users className="h-4 w-4 text-gold shrink-0" />
                <span>خدمة متكاملة للأفراد والشركات</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/services"
                className={buttonVariants({ variant: "sand", size: "lg" })}
              >
                استعراض الخدمات القانونية
              </Link>
              <Link
                href="/about"
                className={buttonVariants({ variant: "outlineLight", size: "lg" })}
              >
                التعرف على المكتب
              </Link>
            </div>
          </div>

          <ConsultationForm variant="compact" sourcePage="home" />
        </div>
      </section>

      {/* 4-Step Workflow Strip */}
      <section className="border-y border-border bg-white py-10">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-6 px-4 sm:px-6 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div
              key={step.number}
              className={cn(
                "relative flex flex-col gap-2.5 px-2 py-1",
                idx < WORKFLOW_STEPS.length - 1 &&
                  "lg:after:absolute lg:after:left-[-12px] lg:after:top-6 lg:after:h-3/5 lg:after:w-px lg:after:bg-border"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gold/35 bg-sand-light text-navy">
                  <WorkflowIcon icon={step.icon} />
                </div>
                <span className="text-2xl font-extrabold text-navy/15">
                  {step.number}
                </span>
              </div>
              <h3 className="text-base font-bold text-navy">{step.title}</h3>
              <p className="text-sm leading-6 text-muted">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Practice Areas */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <ServicesCatalog />
        </div>
      </section>

      {/* Brand Ethos Split Section */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.08fr]">
          <div className="relative overflow-hidden rounded-[20px] bg-navy p-8 sm:p-10 text-white shadow-xl">
            <div className="pointer-events-none absolute inset-3.5 rounded-[14px] border border-sand/18" />
            <Image
              src="/images/logo-white.png"
              alt={FIRM.nameAr}
              width={240}
              height={72}
              className="h-16 w-auto object-contain mb-6 relative z-10"
            />
            <p className="relative z-10 text-base leading-9 text-white/90 mb-7">
              «{FIRM.aboutAr}»
            </p>
            <div className="relative z-10 grid grid-cols-2 gap-4 border-t border-sand/20 pt-5">
              <div>
                <span className="block text-xs text-sand/85">رقم الترخيص الرسمي</span>
                <strong className="text-base">{FIRM.licenseNumber}</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">المقر الرئيسي</span>
                <strong className="text-base">الرياض، السعودية</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">نطاق الخدمة</span>
                <strong className="text-base">الأفراد والشركات</strong>
              </div>
              <div>
                <span className="block text-xs text-sand/85">التواصل المباشر</span>
                <strong className="text-base" dir="ltr">{FIRM.phoneDisplay}</strong>
              </div>
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              لماذا يختارنا العملاء
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy leading-snug">
              مهنية دقيقة ووضوح كامل في كل مرحلة
            </h2>
            <p className="mt-3 text-sm sm:text-base text-muted leading-7">
              نؤمن بأن الثقة القانونية تُبنى بالشفافية منذ الجلسة الأولى، عبر تشخيص واقعي للموقف النظامي وخطة عمل محددة النطاق والتكلفة.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-canvas/60 p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                  <Clock className="h-4 w-4 text-gold-dark" />
                  الدقة والالتزام الإجرائي
                </h4>
                <p className="text-xs sm:text-sm text-muted leading-6">
                  متابعة دقيقة للمواعيد النظامية والرد على الملاحظات الإجرائية لتفادي أي تعثر في مسار الملف.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-canvas/60 p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                  <FileText className="h-4 w-4 text-gold-dark" />
                  شفافية عروض الأتعاب
                </h4>
                <p className="text-xs sm:text-sm text-muted leading-6">
                  توضيح مكتوب لنطاق الخدمات والأتعاب وآلية السداد وما يشمله أو لا يشمله العرض قبل البدء.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-canvas/60 p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                  <Lock className="h-4 w-4 text-gold-dark" />
                  سرية وموثوقية تامة
                </h4>
                <p className="text-xs sm:text-sm text-muted leading-6">
                  التعامل مع كافة الوثائق والمعلومات الشخصية والتجارية بأعلى درجات الخصوصية المهنية.
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-canvas/60 p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                  <CheckCircle2 className="h-4 w-4 text-gold-dark" />
                  حلول قانونية مدروسة
                </h4>
                <p className="text-xs sm:text-sm text-muted leading-6">
                  تركيز عملي على حماية مصلحة العميل واختيار المسار الأنسب سواء بالتسوية أو التقاضي.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/about"
                className={buttonVariants({ variant: "outline" })}
              >
                قراءة المزيد عن منهجية المكتب
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Engagement Models */}
      <section className="border-y border-gold/30 bg-sand-light py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
              مرونة ووضوح في التعاقد
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
              مسارات العمل والتعاقد القانوني
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted">
              سواء كنت تحتاج رأياً قانونياً سريعاً أو متابعة إجراء تنفيذي محدد أو مظلة قانونية لشركتك، نوفر مساراً واضحاً يناسب احتياجك.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {ENGAGEMENT_MODELS.map((model) => (
              <div
                key={model.title}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border p-7",
                  model.featured
                    ? "border-navy bg-navy text-white shadow-xl shadow-navy/15"
                    : "border-border bg-white text-ink"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-bold",
                    model.featured ? "text-sand" : "text-gold-dark"
                  )}
                >
                  {model.badge}
                </span>
                <h3
                  className={cn(
                    "text-xl font-extrabold",
                    model.featured ? "text-sand" : "text-navy"
                  )}
                >
                  {model.title}
                </h3>
                <p
                  className={cn(
                    "text-sm leading-7",
                    model.featured ? "text-white/85" : "text-ink-secondary"
                  )}
                >
                  {model.description}
                </p>
                <ul className="my-2 flex flex-col gap-2.5 text-sm">
                  {model.features.map((feat) => (
                    <li
                      key={feat}
                      className={cn(
                        "flex items-start gap-2",
                        model.featured ? "text-white/90" : "text-ink-secondary"
                      )}
                    >
                      <Check className="h-4 w-4 text-gold shrink-0 mt-1" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={model.ctaHref}
                  className={cn(
                    buttonVariants({
                      variant: model.featured ? "sand" : "outline",
                    }),
                    "mt-auto w-full"
                  )}
                >
                  {model.ctaLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Articles Preview */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-gold-dark mb-2 before:block before:h-0.5 before:w-5 before:rounded-full before:bg-gold">
                التوعية القانونية
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
                أحدث المقالات والإرشادات النظامية
              </h2>
            </div>
            <Link
              href="/articles"
              className={buttonVariants({ variant: "outline" })}
            >
              تصفح جميع المقالات
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {LEGAL_ARTICLES.slice(0, 3).map((article) => (
              <article
                key={article.slug}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-navy/8"
              >
                <div className="flex items-center justify-between border-b-[3px] border-gold bg-gradient-to-l from-navy to-navy-mid px-6 py-4">
                  <span className="rounded-full bg-sand/15 px-3 py-1 text-xs font-bold text-sand">
                    {article.categoryLabel}
                  </span>
                  <span className="text-xs text-white/75">{article.readTime}</span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <h3 className="text-base font-extrabold leading-snug text-navy">
                    {article.title}
                  </h3>
                  <p className="text-sm leading-7 text-muted">{article.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
                    <span>فريق المكتب القانوني</span>
                    <Link
                      href="/articles"
                      className="text-sm font-bold text-navy hover:text-gold-dark"
                    >
                      قراءة المقال ◂
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FaqSection />
      <CtaBanner />
    </>
  );
}
