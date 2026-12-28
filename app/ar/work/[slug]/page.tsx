import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CaseStudyView } from "@/components/Sections/CaseStudies/CaseStudyView";
import { getCaseStudy } from "@/data/projects";
import { AR_STUDY_SLUGS, localizedStudy } from "@/data/projects-ar";
import { buildMetadata, jsonLd } from "@/lib/seo";
import { arTitle, breadcrumbSchema, pageLanguages } from "@/lib/metadata";
import { absoluteUrl } from "@/lib/site";
import { UI } from "@/lib/i18n/ui";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Only the case studies with Arabic text get an Arabic page */
export const dynamicParams = false;

export function generateStaticParams() {
  return AR_STUDY_SLUGS.map((slug) => ({ slug }));
}

const arabicStudy = (slug: string) => {
  const study = getCaseStudy(slug);
  return study && AR_STUDY_SLUGS.includes(slug) ? localizedStudy(study, "ar") : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = arabicStudy(slug);
  if (!study) return { title: "Project Not Found", robots: { index: false } };

  return buildMetadata({
    title: arTitle(study.title),
    absoluteTitle: true,
    description: study.summary,
    path: `/ar/work/${study.slug}`,
    // Social networks (LinkedIn) don't render WebP previews — use the JPEG copy
    image: study.cover.replace(/\.webp$/, ".jpg"),
    imageAlt: study.coverAlt,
    imageSize: [1600, 1000],
    type: "article",
    locale: "ar_EG",
    languages: pageLanguages(`/ar/work/${study.slug}`),
  });
}

export default async function ArabicProjectPage({ params }: Props) {
  const { slug } = await params;
  const source = getCaseStudy(slug);
  const study = arabicStudy(slug);
  if (!source || !study) notFound();

  return (
    <div lang="ar" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: study.title,
          description: study.summary,
          url: absoluteUrl(`/ar/work/${study.slug}`),
          image: absoluteUrl(study.cover),
          dateCreated: study.year,
          inLanguage: "ar",
          creator: { "@id": absoluteUrl("/#person") },
          keywords: [...study.services, ...study.stack].join(", "),
        })}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: UI.ar.nav.home, path: "/ar" },
            { name: UI.ar.nav.work, path: "/ar/work" },
            { name: study.title, path: `/ar/work/${study.slug}` },
          ]),
        )}
      />
      <CaseStudyView study={source} lang="ar" />
    </div>
  );
}
