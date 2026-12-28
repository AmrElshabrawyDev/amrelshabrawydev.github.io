import type { Metadata } from "next";
import { arContactMetadata, arContactPageSchema, breadcrumbSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { UI } from "@/lib/i18n/ui";
import { ContactSection } from "@/components/Sections/ContactSection";

export const metadata: Metadata = arContactMetadata;

export default function ArabicContactPage() {
  return (
    <div lang="ar" dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(arContactPageSchema)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: UI.ar.nav.home, path: "/ar" },
            { name: UI.ar.nav.contact, path: "/ar/contact" },
          ]),
        )}
      />
      <ContactSection lang="ar" />
    </div>
  );
}
