import { LegalToolsHub } from "@/components/admin/legal-tools-hub";

export default function AdminToolsPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          الأدوات والحاسبات القانونية السريعة
        </h1>
        <p className="text-sm text-muted mt-1">
          بطاقة التحويل البنكي، تفقيط المبالغ، حساب مدد الاعتراض، مكافأة نهاية الخدمة، وإعداد الختم والتوقيع الرقمي.
        </p>
      </div>
      <LegalToolsHub />
    </div>
  );
}
