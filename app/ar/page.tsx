import type { Metadata } from "next";
import { arHomeMetadata, personSchema, websiteSchema, professionalServiceSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { getAllPosts, toPostMeta } from "@/lib/blog";
import { UI } from "@/lib/i18n/ui";
import { HeroSection } from "@/components/Sections/HeroSection";
import {
  StatsBar,
  ServicesPreview,
  FeaturedWork,
  ProcessSection,
  LatestPosts,
  FaqSection,
} from "@/components/Sections/Home/HomeSections";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { ClientReviews } from "@/components/Sections/Reviews/ClientReviews";

export const metadata: Metadata = arHomeMetadata;

/** The home page in Arabic: same sections as /, Arabic text, right to left */
export default function ArabicHomePage() {
  const latestPosts = getAllPosts()
    .filter((post) => post.lang === "ar")
    .slice(0, 3)
    .map(toPostMeta);

  return (
    <div lang="ar" dir="rtl">
      {[personSchema, websiteSchema, professionalServiceSchema].map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      ))}

      <HeroSection lang="ar" />
      <StatsBar lang="ar" />
      <ServicesPreview lang="ar" />
      <FeaturedWork lang="ar" />
      <ProcessSection lang="ar" />
      <ClientReviews lang="ar" />
      <LatestPosts posts={latestPosts} lang="ar" />
      <FaqSection lang="ar" />

      <section className="pb-24 bg-bg-base">
        <div className="container-custom">
          <CtaBanner source="home_ar" lang="ar" title={UI.ar.home.ctaTitle} text={UI.ar.contact.intro} />
        </div>
      </section>
    </div>
  );
}
