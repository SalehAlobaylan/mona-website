import Link from "next/link";
import Image from "next/image";

export function PageHero({
  crumb,
  title,
  description,
}: {
  crumb: string;
  title: string;
  description: string;
}) {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-gold bg-gradient-to-bl from-navy-deep via-navy to-navy-mid py-14 text-white">
      <div className="hero-pattern pointer-events-none absolute inset-0" />
      <Image
        src="/images/emblem-white.png"
        alt=""
        width={240}
        height={240}
        aria-hidden="true"
        className="pointer-events-none absolute left-[5%] top-1/2 -translate-y-1/2 w-56 opacity-[0.06] select-none"
      />
      <div className="relative z-10 mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="mb-3.5 inline-flex items-center gap-2 text-sm text-sand">
            <Link href="/" className="hover:underline">
              الرئيسية
            </Link>
            <span>/</span>
            <span>{crumb}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-3">
            {title}
          </h1>
          <p className="text-base text-white/85 leading-8">{description}</p>
        </div>
      </div>
    </section>
  );
}
