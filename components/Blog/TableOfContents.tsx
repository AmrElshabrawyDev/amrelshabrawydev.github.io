"use client";

import { useEffect, useMemo, useState } from "react";

export interface Heading {
  depth: 2 | 3;
  id: string;
  text: string;
}

const TITLE = { en: "On this page", ar: "في هذا المقال" };

/** The section the reader is in: the last heading above the top third of the screen */
function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight / 3;
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      setActive(passed.at(-1) ?? ids[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  return active;
}

/** Reading font, not the mono UI font: Arabic is hard to read in a monospace face */
const FONT = { en: "font-[family-name:var(--font-inter)]", ar: "font-arabic" };

function Links({ headings, lang, active }: { headings: Heading[]; lang: "en" | "ar"; active?: string }) {
  return (
    <ol className={`space-y-2.5 text-sm ${FONT[lang]}`}>
      {headings.map(({ depth, id, text }) => (
        <li key={id} className={depth === 3 ? "ps-4" : ""}>
          <a
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            className={`block border-s-2 ps-3 -ms-px leading-snug no-underline ${
              active === id
                ? "border-primary text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Sticky list beside the article on wide screens */
export function TableOfContents({ headings, lang }: { headings: Heading[]; lang: "en" | "ar" }) {
  // Same array between renders, so the scroll listener is added once
  const ids = useMemo(() => headings.map((heading) => heading.id), [headings]);
  const active = useActiveHeading(ids);
  return (
    <nav
      aria-label={TITLE[lang]}
      className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto border-s border-border-default"
    >
      <p className="ps-3 mb-4 font-mono text-xs font-bold uppercase tracking-widest text-text-tertiary">
        {TITLE[lang]}
      </p>
      <Links headings={headings} lang={lang} active={active} />
    </nav>
  );
}

/** Collapsed list above the article on phones */
export function TableOfContentsMobile({ headings, lang }: { headings: Heading[]; lang: "en" | "ar" }) {
  return (
    <details className="mb-10 border border-border-default bg-bg-elevated p-4">
      <summary className="cursor-pointer font-mono text-xs font-bold uppercase tracking-widest text-text-secondary">
        {TITLE[lang]}
      </summary>
      <nav aria-label={TITLE[lang]} className="mt-4 border-s border-border-default">
        <Links headings={headings} lang={lang} />
      </nav>
    </details>
  );
}
