import { WhatsAppRepliesHub } from "@/components/admin/whatsapp-replies-hub";

export default function AdminRepliesPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          رسائل واتساب الجاهزة وتعليمات وكالة ناجز
        </h1>
        <p className="text-sm text-muted mt-1">
          ردود رسمية جاهزة بنقرة واحدة لتوفير الوقت في محادثات العملاء وتسهيل إصدار الوكالات الإلكترونية.
        </p>
      </div>
      <WhatsAppRepliesHub />
    </div>
  );
}
