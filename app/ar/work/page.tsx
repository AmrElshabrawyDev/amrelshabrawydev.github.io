import type { Metadata } from "next";
import { arWorkMetadata, portfolioSchema, breadcrumbSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { caseStudies, featuredCaseStudies } from "@/data/projects";
import { UI } from "@/lib/i18n/ui";
import { PortfolioGrid } from "@/components/Sections/CaseStudies/PortfolioGrid";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { WorkHero } from "@/components/Sections/CaseStudies/WorkHero";

export const metadata: Metadata = arWorkMetadata;

/** The work page in Arabic: client case studies with Arabic text, the others in English (marked lang="en") */
export default function ArabicWorkPage() {
  const t = UI.ar.work;
  // Pass only what the cards need to the client component
  const items = caseStudies.map(
    ({ slug, title, type, industry, location, year, summary, stack, cover, coverAlt }) => ({
      slug, title, type, industry, location, year, summary, stack, cover, coverAlt,
    }),
  );

  const clientProjects = caseStudies.filter((study) => study.type === "Client project").length;
  const bestScore = Math.max(...caseStudies.map((study) => study.performance?.desktop ?? 0));
  const stats = [
    { value: String(caseStudies.length), label: t.stats.studies },
    { value: String(clientProjects), label: t.stats.clients },
    { value: String(bestScore), label: t.stats.score },
  ];

  return (
    <div lang="ar" dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(portfolioSchema)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: UI.ar.nav.home, path: "/ar" },
            { name: UI.ar.nav.work, path: "/ar/work" },
          ]),
        )}
      />

      <section className="bg-bg-base overflow-hidden">
        <div className="container-custom">
          <WorkHero total={caseStudies.length} stats={stats} showcase={featuredCaseStudies} lang="ar" />
        </div>
      </section>

      <section aria-label={t.gridAria} className="pb-20 bg-bg-base">
        <div className="container-custom">
          <PortfolioGrid items={items} lang="ar" />
        </div>
      </section>

      <section className="pb-24 bg-bg-base">
        <div className="container-custom">
          <CtaBanner source="work_ar" lang="ar" title={t.ctaTitle} whatsappText={t.ctaWhatsapp} />
        </div>
      </section>
    </div>
  );
}
