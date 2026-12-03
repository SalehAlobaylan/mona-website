import { MessageCircle } from "lucide-react";
import { FIRM } from "@/data/firm";

export function FloatingWhatsApp() {
  const defaultMsg = encodeURIComponent(
    "السلام عليكم، أرغب في حجز استشارة قانونية."
  );

  return (
    <a
      href={`https://wa.me/${FIRM.whatsappNumber}?text=${defaultMsg}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل مباشر عبر واتساب"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#1B7A43] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#1B7A43]/30 transition-all hover:bg-[#146335] hover:-translate-y-0.5"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">واتساب المكتب</span>
    </a>
  );
}
