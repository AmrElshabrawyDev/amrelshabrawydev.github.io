import Link from "next/link";
import { Plus } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { heroData } from "@/data";
import { localizedContent } from "@/data/ar";
import { UI } from "@/lib/i18n/ui";
import { localizedHref } from "@/lib/i18n/locale.mjs";
import type { Lang } from "@/lib/i18n/pairs.mjs";
import { featuredCaseStudies } from "@/data/projects";
import type { PostMeta } from "@/lib/blog";
import { CaseStudyCard } from "@/components/Sections/CaseStudies/CaseStudyCard";
import { PostCard } from "@/components/Blog/PostCard";

export function StatsBar({ lang = "en" }: { lang?: Lang }) {
  const t = UI[lang].stats;
  const stats = [
    { value: heroData.stats.yearsOfExperience, label: t.years },
    { value: heroData.stats.projectsCompleted, label: t.projects },
    { value: heroData.stats.happyClients, label: t.clients },
    { value: "AR · EN", label: t.bilingual },
  ];

  return (
    <section
      aria-label={t.aria}
      className="bg-bg-base border-y border-border-subtle"
    >
      <dl className="container-custom grid grid-cols-2 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="py-8 px-4 text-center flex flex-col-reverse justify-center border-border-subtle not-last:border-e max-md:nth-2:border-e-0 max-md:nth-[n+3]:border-t"
          >
            <dt className="text-[11px] uppercase tracking-widest text-text-tertiary mt-2">
              {stat.label}
            </dt>
            <dd dir="ltr" className="text-3xl md:text-4xl font-black text-primary font-heading">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ServicesPreview({ lang = "en" }: { lang?: Lang }) {
  const t = UI[lang].home;
  const { services } = localizedContent(lang);
  return (
    <section className="py-24 bg-bg-base">
      <div className="container-custom">
        <SectionHeader
          eyebrow={t.servicesEyebrow}
          title={t.servicesTitle}
          text={t.servicesText}
          link={{ href: localizedHref(lang, "/services"), label: t.allServices }}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Link
              key={service.title}
              href={localizedHref(lang, "/services")}
              className="terminal-card group p-6 flex flex-col gap-4 text-text-secondary hover:text-text-secondary"
            >
              <div className="text-info">{service.icon}</div>
              <h3 className="heading-natural text-xl font-bold text-text-primary group-hover:text-secondary transition-colors">
                {service.title}
              </h3>
              <p className="font-[family-name:var(--font-inter)] text-sm leading-relaxed">
                {service.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedWork({ lang = "en" }: { lang?: Lang }) {
  const t = UI[lang].home;
  return (
    <section className="py-24 bg-bg-base border-t border-border-subtle">
      <div className="container-custom">
        <SectionHeader
          eyebrow={t.workEyebrow}
          title={t.workTitle}
          text={t.workText}
          link={{ href: "/work", label: t.allWork }}
        />
        {/* Case studies are in English for now; lang tells readers and search engines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8" lang={lang === "en" ? undefined : "en"} dir={lang === "en" ? undefined : "ltr"}>
          {featuredCaseStudies.slice(0, 4).map((study) => (
            <CaseStudyCard key={study.slug} study={study} headingLevel="h3" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProcessSection({ lang = "en" }: { lang?: Lang }) {
  const t = UI[lang].home;
  const { process } = localizedContent(lang);
  return (
    <section className="py-24 bg-bg-base border-t border-border-subtle">
      <div className="container-custom">
        <SectionHeader
          eyebrow={t.processEyebrow}
          title={t.processTitle}
          text={t.processText}
        />
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {process.map((item) => (
            <li key={item.step} className="terminal-card p-6">
              <div className="text-4xl font-black font-heading text-primary/60 mb-4">
                {item.step}
              </div>
              <h3 className="heading-natural text-lg font-bold mb-2">
                {item.title}
              </h3>
              <p className="font-[family-name:var(--font-inter)] text-sm leading-relaxed">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Renders only once real testimonials are added in data/index.tsx */
export function LatestPosts({ posts, lang = "en" }: { posts: PostMeta[]; lang?: Lang }) {
  if (posts.length === 0) return null;
  const t = UI[lang].home;

  return (
    <section className="py-24 bg-bg-base border-t border-border-subtle">
      <div className="container-custom">
        <SectionHeader
          eyebrow={t.blogEyebrow}
          title={t.blogTitle}
          link={{ href: "/blog", label: t.allArticles }}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} headingLevel="h3" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ lang = "en" }: { lang?: Lang }) {
  const t = UI[lang].home;
  const { faq } = localizedContent(lang);
  return (
    <section className="py-24 bg-bg-base border-t border-border-subtle">
      <div className="container-custom max-w-4xl!">
        <SectionHeader eyebrow={t.faqEyebrow} title={t.faqTitle} />
        <div className="divide-y divide-border-default border-y border-border-default">
          {faq.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-[family-name:var(--font-inter)] text-lg font-semibold text-text-primary [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus className="w-5 h-5 shrink-0 text-primary transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 font-[family-name:var(--font-inter)] leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
