import Link from "next/link";
import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { FIRM, NAV_LINKS } from "@/data/firm";

export function SiteFooter() {
  return (
    <footer className="bg-navy-deep text-white/85 pt-16 border-t-4 border-gold">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 pb-12 border-b border-sand/15 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.9fr_1fr_1.15fr]">
          <div>
            <Image
              src="/images/logo-white.png"
              alt={FIRM.nameAr}
              width={220}
              height={58}
              className="h-14 w-auto object-contain mb-4"
            />
            <p className="text-sm leading-8 text-white/75 mb-5">
              مكتب محاماة واستشارات قانونية في الرياض يقدّم حلولاً قانونية مدروسة للأفراد والشركات وفق أعلى معايير الدقة والموثوقية والالتزام بالأنظمة السعودية.
            </p>
            <span className="inline-flex items-center rounded-lg border border-sand/20 bg-sand/10 px-3.5 py-1.5 text-xs font-semibold text-sand">
              رقم الترخيص: {FIRM.licenseNumber}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-sand mb-4">روابط سريعة</h3>
            <ul className="flex flex-col gap-2.5 text-sm text-white/75">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-sand transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-bold text-sand mb-4">الخدمات الرئيسية</h3>
            <ul className="flex flex-col gap-2.5 text-sm text-white/75">
              <li><Link href="/services#labor-execution" className="hover:text-sand">القضايا العمالية والتنفيذ</Link></li>
              <li><Link href="/services#corporate" className="hover:text-sand">استشارات الشركات</Link></li>
              <li><Link href="/services#litigation" className="hover:text-sand">التقاضي والتمثيل القضائي</Link></li>
              <li><Link href="/services#contracts" className="hover:text-sand">صياغة ومراجعة العقود</Link></li>
              <li><Link href="/services#family" className="hover:text-sand">الأحوال الشخصية والتركات</Link></li>
              <li><Link href="/services#realestate" className="hover:text-sand">المنازعات العقارية</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-base font-bold text-sand mb-4">بيانات التواصل</h3>
            <ul className="flex flex-col gap-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold shrink-0 mt-1" />
                <span>{FIRM.cityAr}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-gold shrink-0 mt-1" />
                <a href={`tel:${FIRM.phoneHref}`} dir="ltr" className="hover:text-sand">
                  {FIRM.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-gold shrink-0 mt-1" />
                <a href={`mailto:${FIRM.email}`} dir="ltr" className="hover:text-sand">
                  {FIRM.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-gold shrink-0 mt-1" />
                <span>{FIRM.hoursAr}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-white/60">
          <span>© 2026 مكتب {FIRM.nameAr}. جميع الحقوق محفوظة.</span>
          <span dir="ltr">{FIRM.nameEn}</span>
        </div>
      </div>
    </footer>
  );
}
