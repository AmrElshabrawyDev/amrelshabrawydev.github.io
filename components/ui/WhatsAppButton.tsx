"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { trackLead } from "@/lib/analytics";
import { isArabicPath } from "@/lib/i18n/locale.mjs";
import { UI } from "@/lib/i18n/ui";

/** Floating WhatsApp button — most clients in Egypt & the Gulf prefer WhatsApp */
export function WhatsAppButton() {
  const t = UI[isArabicPath(usePathname()) ? "ar" : "en"];
  return (
    <a
      href={whatsappLink(t.whatsappText)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappAria}
      onClick={() => trackLead("whatsapp_floating")}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-success text-bg-base font-bold text-sm px-4 h-12 shadow-[0_0_20px] shadow-success/30 hover:brightness-110 hover:text-bg-base transition-all"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
