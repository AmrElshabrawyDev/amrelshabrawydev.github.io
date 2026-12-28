"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  FileText,
  Rss,
} from "lucide-react";
import { personalInfo, socialLinks } from "@/data";
import { localizedContent, serviceAnchor } from "@/data/ar";
import { localizedStudy } from "@/data/projects-ar";
import { featuredCaseStudies, shortTitle } from "@/data/projects";
import { SOCIAL, phoneDisplay, whatsappLink } from "@/lib/site";
import { isArabicPath, localizedHref } from "@/lib/i18n/locale.mjs";
import { UI } from "@/lib/i18n/ui";
import { trackLead } from "@/lib/analytics";
import { LogoIcon } from "@/components/ui/LogoIcon";


function FooterColumn({
  title,
  links,
  more,
}: {
  title: string;
  links: { label: string; href: string }[];
  more?: { label: string; href: string };
}) {
  return (
    <nav aria-label={title}>
      <h2 className="font-mono text-xs! font-bold uppercase tracking-[0.2em] text-secondary mb-5">
        {title}
      </h2>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-sm text-text-secondary hover:text-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
        {more && (
          <li>
            <Link
              href={more.href}
              className="text-sm font-semibold text-primary hover:text-secondary"
            >
              {more.label} <span className="inline-block rtl:rotate-180">→</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();
  const lang = isArabicPath(usePathname()) ? "ar" : "en";
  const t = UI[lang].footer;
  const { services, availability } = localizedContent(lang);
  const serviceLinks = services.slice(0, 4).map((service, index) => ({
    label: service.title,
    href: localizedHref(lang, `/services#${serviceAnchor(index)}`),
  }));
  const workLinks = featuredCaseStudies.slice(0, 4).map((study) => ({
    // "Kosovo Travels — Travel & Booking…" → "Kosovo Travels"
    label: shortTitle(localizedStudy(study, lang)),
    href: localizedHref(lang, `/work/${study.slug}`),
  }));

  return (
    <footer className="w-full bg-bg-base border-t border-border-default font-[family-name:var(--font-inter)]">
      <div className="container-custom pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-12 lg:gap-10">
          {/* Brand */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-1">
            <Link
              href={localizedHref(lang, "/")}
              className="inline-flex items-center gap-3"
              aria-label={t.homeAria}
            >
              <LogoIcon className="w-11 h-11" />
              <span className="text-lg font-bold text-text-primary">
                {personalInfo.name}
              </span>
            </Link>
            <p className="text-sm! leading-relaxed text-text-secondary max-w-xs">
              {t.about}
            </p>
            <p className="inline-flex items-center gap-2 border border-success/30 bg-success/10 px-3 py-1.5 text-xs! font-semibold text-success!">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              {availability}
            </p>
          </div>

          <FooterColumn
            title={t.services}
            links={serviceLinks}
            more={{ label: t.allServices, href: localizedHref(lang, "/services") }}
          />
          <FooterColumn
            title={t.work}
            links={workLinks}
            more={{ label: t.allWork, href: localizedHref(lang, "/work") }}
          />

          {/* Contact */}
          <div>
            <h2 className="font-mono text-xs! font-bold uppercase tracking-[0.2em] text-secondary mb-5">
              {t.contact}
            </h2>
            <ul className="space-y-4 text-sm">
              <li>
                <a
                  href={`mailto:${SOCIAL.email}`}
                  onClick={() => trackLead("email_footer")}
                  className="flex items-center gap-3 text-text-primary hover:text-primary break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-primary" />
                  {SOCIAL.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink(UI[lang].whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackLead("whatsapp_footer")}
                  className="flex items-center gap-3 text-text-primary hover:text-success"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-success" />
                  <span dir="ltr">{phoneDisplay}</span>
                </a>
              </li>
              <li className="flex items-center gap-3 text-text-secondary">
                <MapPin className="w-4 h-4 shrink-0" />
                {t.location}
              </li>
              <li className="flex items-center gap-3 text-text-secondary">
                <Clock className="w-4 h-4 shrink-0" />
                {t.replies}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar — extra bottom padding keeps the icons clear of the floating WhatsApp button */}
      <div className="border-t border-border-subtle">
        <div className="container-custom py-6 pb-24 sm:pb-6 flex flex-col-reverse sm:flex-row items-center justify-between gap-5">
          <p className="text-xs! text-text-tertiary text-center sm:text-start rtl:sm:mr-36">
            © {currentYear} {personalInfo.name}. {t.rights}
          </p>

          <div className="flex items-center gap-5 sm:mr-36 rtl:sm:mr-0">
            <Link
              href="/blog"
              className="text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-primary"
            >
              {t.blog}
            </Link>
            <a
              href="/rss.xml"
              aria-label={t.rss}
              title={t.rss}
              className="text-text-tertiary hover:text-warning"
            >
              <Rss className="w-4 h-4" />
            </a>
            <a
              href={personalInfo.resume}
              download
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-primary"
            >
              <FileText className="w-4 h-4" /> CV
            </a>
            <span aria-hidden className="w-px h-5 bg-border-default" />
            {socialLinks
              .filter((social) =>
                ["GitHub", "LinkedIn"].includes(social.platform),
              )
              .map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.platform}
                  title={social.platform}
                  className="text-text-tertiary hover:text-primary"
                >
                  {social.icon}
                </a>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
