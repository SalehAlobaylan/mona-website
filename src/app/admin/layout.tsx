import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: "أدوات المكتب الرقمية",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col print:block print:min-h-0 print:bg-white">
      <AdminNav />
      <div className="flex-1 print:block">{children}</div>
    </div>
  );
}
