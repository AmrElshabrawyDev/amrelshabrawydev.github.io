import type { Metadata } from "next";
import { arAboutMetadata, personSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { UI } from "@/lib/i18n/ui";
import { AboutSection } from "@/components/Sections/AboutSection";
import { CtaBanner } from "@/components/ui/CtaBanner";

export const metadata: Metadata = arAboutMetadata;

export default function ArabicAboutPage() {
  return (
    <div lang="ar" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl("/ar/about"),
          inLanguage: "ar",
          mainEntity: personSchema,
        })}
      />
      <AboutSection lang="ar" />
      <section className="pb-24 bg-bg-base">
        <div className="container-custom">
          <CtaBanner source="about_ar" lang="ar" title={UI.ar.about.ctaTitle} />
        </div>
      </section>
    </div>
  );
}
