import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/layout/site-chrome";
import { FIRM } from "@/data/firm";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `مكتب ${FIRM.shortNameAr} | للمحاماة والاستشارات القانونية`,
    template: `%s | مكتب ${FIRM.shortNameAr}`,
  },
  description: `مكتب ${FIRM.nameAr} بالرياض (ترخيص رقم ${FIRM.licenseNumber}). خدمات محاماة، تقاضي، قضايا عمالية وتنفيذ، واستشارات قانونية للأفراد والشركات وفق الأنظمة السعودية.`,
  icons: {
    icon: "/images/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={ibmArabic.variable}>
      <body className="min-h-screen antialiased">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
