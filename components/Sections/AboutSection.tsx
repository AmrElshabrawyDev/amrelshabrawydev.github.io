"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  FileCheck2,
  Gauge,
  Handshake,
  User,
} from "lucide-react";
import { personalInfo } from "@/data";
import { localizedAbout } from "@/data/ar";
import { getCaseStudy, shortTitle } from "@/data/projects";
import { localizedStudy } from "@/data/projects-ar";
import { UI } from "@/lib/i18n/ui";
import { localizedHref } from "@/lib/i18n/locale.mjs";
import type { Lang } from "@/lib/i18n/pairs.mjs";
import { formatIndex } from "@/lib/utils";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSectionReveal } from "@/lib/hooks/useSectionReveal";
import { trackLead } from "@/lib/analytics";

/** One icon per promise in UI.<lang>.about.promises, same order */
const promiseIcons = [
  <Handshake key="handshake" className="w-6 h-6" />,
  <FileCheck2 key="file" className="w-6 h-6" />,
  <Gauge key="gauge" className="w-6 h-6" />,
];

const whoami = [
  ["name", personalInfo.name],
  ["role", "React & Next.js developer"],
  ["based", `${personalInfo.location} · remote`],
  ["speaks", "Arabic, English"],
  ["status", personalInfo.availability],
];

/** Links to the case studies where a group of tools was used */
function UsedIn({
  slugs,
  lang,
  className = "",
}: {
  slugs: string[];
  lang: Lang;
  className?: string;
}) {
  const projects = slugs
    .map((slug) => getCaseStudy(slug))
    .filter((study) => study !== undefined)
    .map((study) => localizedStudy(study, lang));
  if (projects.length === 0) return null;
  return (
    <div className={className}>
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-secondary mb-2">
        {UI[lang].about.usedIn}
      </p>
      <ul className="flex flex-col gap-1.5">
        {projects.map((study) => (
          <li key={study.slug}>
            <Link
              href={localizedHref(lang, `/work/${study.slug}`)}
              lang={study.lang === lang ? undefined : study.lang}
              className="group inline-flex items-center gap-1 text-sm text-text-secondary hover:text-primary"
            >
              {shortTitle(study)}
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60 transition-transform rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "50+" → { value: 50, suffix: "+" } so the number can count up */
const parseStat = (raw: string) => {
  const match = raw.match(/^(\d+)(.*)$/);
  return match ? { value: Number(match[1]), suffix: match[2] } : null;
};

export function AboutSection({ lang = "en" }: { lang?: Lang }) {
  const container = useRef<HTMLDivElement>(null);
  const t = UI[lang].about;
  const about = localizedAbout(lang);
  const featuredSkills = about.skillCategories.filter((c) => c.featured);
  const gridSkills = about.skillCategories.filter((c) => !c.featured);

  useSectionReveal(container, ".gsap-reveal", {
    stagger: 0.1,
    y: 20,
    scale: 0.99,
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".about-photo", {
          clipPath: "inset(100% 0 0 0)",
          duration: 1.1,
          ease: "power3.inOut",
        });
        gsap.from(".about-whoami > *", {
          opacity: 0,
          x: -12,
          duration: 0.4,
          stagger: 0.08,
          delay: 0.7,
        });

        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const counter = { value: 0 };
          gsap.to(counter, {
            value: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => {
              el.textContent = Math.round(counter.value).toLocaleString(
                "en-US",
              );
            },
          });
        });
      });
    },
    { scope: container },
  );

  return (
    <section
      ref={container}
      className="pb-24 bg-bg-base relative overflow-hidden"
    >
      <div className="container-custom relative z-10">
        {/* Hero: intro + photo */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-12 lg:gap-16 items-center pb-16">
          <PageHeader
            className="pb-0! md:pb-0!"
            label={t.label}
            icon={<User className="w-4 h-4" />}
            meta={t.meta}
            title={t.title}
            intro={about.bio}
          >
            <div className="mt-10 flex flex-col sm:flex-row gap-3 font-[family-name:var(--font-inter)]">
              <Link
                href={localizedHref(lang, "/contact")}
                className="btn-primary"
                onClick={() => trackLead("contact_about")}
              >
                {t.startProject} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <a href={personalInfo.resume} download className="btn-outline">
                <Download className="w-4 h-4" /> {t.downloadCv}
              </a>
            </div>
          </PageHeader>

          <div className="relative lg:mt-12 max-w-md w-full mx-auto lg:mx-0 lg:justify-self-end pb-16 sm:pb-10">
            <div className="about-photo relative aspect-4/5 overflow-hidden border border-border-default bg-bg-elevated">
              <Image
                src="/amr-elshabrawy-frontend-developer-cairo.jpg"
                alt={t.photoAlt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 90vw, 28rem"
              />
            </div>

            {/* whoami card overlapping the photo (a terminal, so English and left to right on every page) */}
            <div lang="en" dir="ltr" className="absolute -left-4 sm:-left-10 right-8 sm:right-auto bottom-0 sm:w-80 terminal-card shadow-2xl shadow-black/50">
              <div className="terminal-header flex items-center justify-between">
                <span className="flex gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-accent/80" />
                  <span className="w-2 h-2 rounded-full bg-warning/80" />
                  <span className="w-2 h-2 rounded-full bg-success/80" />
                </span>
                <span className="font-mono text-[10px] text-text-tertiary">
                  ~/amr
                </span>
              </div>
              <dl className="about-whoami p-4 font-mono text-xs space-y-1.5">
                <p className="text-text-tertiary mb-2">
                  <span className="text-success">$</span> whoami
                </p>
                {whoami.map(([key, value]) => (
                  <div key={key} className="flex gap-3">
                    <dt className="w-14 shrink-0 text-secondary">{key}</dt>
                    <dd
                      className={
                        key === "status" ? "text-success" : "text-text-primary"
                      }
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Stats */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px border border-border-subtle bg-border-subtle font-[family-name:var(--font-inter)]">
          {about.stats.map((stat) => {
            const parsed = parseStat(stat.value);
            return (
              <div
                key={stat.label}
                className="flex flex-col-reverse p-6 md:p-8 bg-bg-elevated"
              >
                <dt className="text-sm text-text-tertiary mt-2">
                  {stat.label}
                </dt>
                <dd dir="ltr" className="text-4xl md:text-5xl font-extrabold text-primary tabular-nums">
                  {parsed ? (
                    <>
                      <span data-count={parsed.value}>
                        {parsed.value.toLocaleString("en-US")}
                      </span>
                      {parsed.suffix}
                    </>
                  ) : (
                    stat.value
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        {/* How I work */}
        <div className="mt-24">
          <SectionHeader
            eyebrow={t.promisesEyebrow}
            title={t.promisesTitle}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-[family-name:var(--font-inter)]">
            {t.promises.map((item, index) => (
              <article
                key={item.title}
                className="terminal-card p-6 md:p-8 gsap-reveal opacity-0"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="flex items-center justify-center w-12 h-12 border border-success/40 bg-success/10 text-success">
                    {promiseIcons[index]}
                  </span>
                  <span className="font-mono text-sm text-text-tertiary">
                    {formatIndex(index + 1)}
                  </span>
                </div>
                <h3 className="heading-natural font-[inherit]! text-lg! font-bold mb-2">
                  {item.title}
                </h3>
                <p className="text-sm! leading-relaxed">{item.text}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="mt-24">
          <SectionHeader
            eyebrow={t.skillsEyebrow}
            title={t.skillsTitle}
            text={t.skillsText}
          />

          {featuredSkills.map((category) => (
            <article
              key={category.title}
              className="terminal-card mb-6 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-[1fr_1.6fr_0.7fr] gap-8 items-center border-s-2! border-s-primary! font-[family-name:var(--font-inter)] gsap-reveal opacity-0"
            >
              <div>
                <span className="flex items-center justify-center w-12 h-12 mb-5 border border-primary/40 bg-primary/10 text-primary">
                  {category.icon}
                </span>
                <h3 className="heading-natural font-[inherit]! text-xl! md:text-2xl! font-bold mb-2">
                  {category.title}
                </h3>
                <p className="text-sm! leading-relaxed">{category.benefit}</p>
              </div>

              <ul
                className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3"
                aria-label={t.tools(category.title)}
              >
                {category.skills.map((skill) => {
                  const [name, detail] = skill.split(" (");
                  return (
                    <li
                      key={skill}
                      className="flex flex-col justify-center min-h-16 px-4 py-3 border border-border-default bg-bg-base/40"
                    >
                      <span className="font-bold text-text-primary">
                        {name}
                      </span>
                      {detail && (
                        <span className="font-mono text-[10px] text-text-tertiary">
                          {detail.replace(")", "")}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <UsedIn slugs={category.projects} lang={lang} />
            </article>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-[family-name:var(--font-inter)]">
            {gridSkills.map((category, index) => {
              return (
                <article
                  key={category.title}
                  className="terminal-card p-6 md:p-7 flex flex-col gap-5 gsap-reveal opacity-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex items-center justify-center w-12 h-12 border border-primary/40 bg-primary/10 text-primary">
                      {category.icon}
                    </span>
                    <span className="font-mono text-sm text-text-tertiary">
                      {formatIndex(index + 1)}
                    </span>
                  </div>

                  <div>
                    <h3 className="heading-natural font-[inherit]! text-lg! font-bold mb-1.5">
                      {category.title}
                    </h3>
                    <p className="text-sm! leading-relaxed">
                      {category.benefit}
                    </p>
                  </div>

                  <ul
                    className="flex flex-wrap gap-2"
                    aria-label={t.tools(category.title)}
                  >
                    {category.skills.map((skill) => (
                      <li
                        key={skill}
                        className="px-2.5 py-1 text-xs font-mono border border-border-default text-text-secondary"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>

                  <UsedIn
                    slugs={category.projects}
                    lang={lang}
                    className="mt-auto pt-4 border-t border-border-subtle"
                  />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
