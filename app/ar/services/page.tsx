import type { Metadata } from "next";
import { arServicesMetadata, professionalServiceSchema, breadcrumbSchema, faqSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { localizedContent } from "@/data/ar";
import { UI } from "@/lib/i18n/ui";
import { ServicesSection } from "@/components/Sections/ServicesSection";
import { ProcessSection, FaqSection } from "@/components/Sections/Home/HomeSections";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { ClientReviews } from "@/components/Sections/Reviews/ClientReviews";

export const metadata: Metadata = arServicesMetadata;

export default function ArabicServicesPage() {
  const t = UI.ar;
  return (
    <div lang="ar" dir="rtl">
      {[
        professionalServiceSchema,
        faqSchema(localizedContent("ar").faq),
        breadcrumbSchema([
          { name: t.nav.home, path: "/ar" },
          { name: t.nav.services, path: "/ar/services" },
        ]),
      ].map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      ))}

      <ServicesSection lang="ar" />
      <ProcessSection lang="ar" />
      <ClientReviews lang="ar" />
      <FaqSection lang="ar" />

      <section className="pb-24 bg-bg-base">
        <div className="container-custom">
          <CtaBanner source="services_ar" lang="ar" title={t.services.ctaTitle} text={t.services.ctaText} />
        </div>
      </section>
    </div>
  );
}
