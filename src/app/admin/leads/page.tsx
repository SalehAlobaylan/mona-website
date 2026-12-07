import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  LeadsInbox,
  type ConsultationRow,
  type ContactRow,
} from "@/components/admin/leads-inbox";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const dbReady = isDatabaseConfigured();
  let consultations: ConsultationRow[] = [];
  let messages: ContactRow[] = [];

  if (dbReady) {
    try {
      const [cRows, mRows] = await Promise.all([
        prisma.consultationRequest.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
        prisma.contactMessage.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
      ]);

      consultations = cRows.map((c) => ({
        id: c.id,
        referenceNumber: c.referenceNumber,
        fullName: c.fullName,
        phone: c.phone,
        serviceType: c.serviceType,
        consultMode: c.consultMode,
        preferredTime: c.preferredTime,
        details: c.details,
        status: c.status,
        createdAt: c.createdAt.toISOString(),
      }));

      messages = mRows.map((m) => ({
        id: m.id,
        referenceNumber: m.referenceNumber,
        fullName: m.fullName,
        phone: m.phone,
        subject: m.subject,
        message: m.message,
        status: m.status,
        createdAt: m.createdAt.toISOString(),
      }));
    } catch (err) {
      console.error("[admin/leads] fetch failed:", err);
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          طلبات الاستشارة والرسائل
        </h1>
        <p className="text-sm text-muted mt-1">
          جميع الطلبات الواردة من الموقع مع إمكانية الرد الفوري عبر واتساب أو تحويل الطلب مباشرة إلى عرض أتعاب.
        </p>
      </div>

      <LeadsInbox
        initialConsultations={consultations}
        initialMessages={messages}
        dbConfigured={dbReady}
      />
    </div>
  );
}
