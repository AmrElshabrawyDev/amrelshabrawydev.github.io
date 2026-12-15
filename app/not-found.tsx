import { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { TRAILING_SLASH_SCRIPT } from "@/lib/trailing-slash.mjs";

// The root layout says "index, follow"; this page must not contradict Next.js's own "noindex"
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

/** GitHub Pages serves this page (out/404.html) for any address it cannot find */
export default function NotFound() {
  return (
    <section className="bg-bg-base pb-24">
      {/* "/blog/" is not a file on GitHub Pages: send it to "/blog" before anything renders */}
      <script dangerouslySetInnerHTML={{ __html: TRAILING_SLASH_SCRIPT }} />
      <div className="container-custom">
        <PageHeader
          label="404"
          icon={<SearchX className="w-4 h-4" />}
          meta="PAGE NOT FOUND"
          title="This page doesn't exist"
          intro="The link may be old or mistyped. These pages are a good place to continue:"
        >
          <nav aria-label="Main pages" className="mt-8 flex flex-wrap gap-3">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="px-4 py-2 border border-border-default text-sm font-bold uppercase tracking-wider hover:border-primary hover:text-primary"
              >
                {label}
              </Link>
            ))}
          </nav>
        </PageHeader>
      </div>
    </section>
  );
}
