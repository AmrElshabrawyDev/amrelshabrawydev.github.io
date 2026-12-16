import { Metadata } from "next";
import { BookOpen, Rss } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { blogMetadata, breadcrumbSchema } from "@/lib/metadata";
import { jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { getAllPosts, toPostMeta } from "@/lib/blog";
import { BlogList } from "@/components/Blog/BlogList";

export const metadata: Metadata = blogMetadata;

export default function BlogPage() {
  const posts = getAllPosts();
  // The list runs in the browser: send the card data, not every article's full text
  const cards = posts.map(toPostMeta);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Amr Elshabrawy — Blog",
          url: absoluteUrl("/blog"),
          author: { "@id": absoluteUrl("/#person") },
          blogPost: posts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: absoluteUrl(`/blog/${post.slug}`),
            datePublished: post.date,
            inLanguage: post.lang,
            articleSection: post.track === "engineering" ? "Engineering notes" : "For business owners",
          })),
        })}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        )}
      />

      <section className="bg-bg-base">
        <div className="container-custom">
          <PageHeader
            label="BLOG"
            icon={<BookOpen className="w-4 h-4" />}
            meta={`${posts.length} ARTICLES · EN / AR`}
            title="Guides for building a website that brings clients"
            intro={
              <>
                Plain-language articles on Next.js, online stores, SEO and speed —
                for business owners deciding what to build, and developers building it.{" "}
                {/* a plain <a>: the feed is a file, not a page next/link can prefetch */}
                <a
                  href="/rss.xml"
                  className="inline-flex items-center gap-1.5 text-warning hover:text-primary font-semibold"
                >
                  <Rss className="w-4 h-4" /> RSS
                </a>
              </>
            }
          />
        </div>
      </section>

      <section aria-label="Articles" className="pb-24 bg-bg-base">
        <div className="container-custom">
          <BlogList posts={cards} />
        </div>
      </section>
    </>
  );
}
