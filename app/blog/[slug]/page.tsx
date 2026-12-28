import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { MarkdownAsync, type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import type { ThemeRegistrationRaw } from "shiki";
import codeTheme from "@/lib/code-theme.json";
import { rehypeCollectHeadings } from "@/lib/headings.mjs";
import { getAllPosts, getPost, formatPostDate } from "@/lib/blog";
import { getTranslations } from "@/lib/i18n/translations";
import { languageAlternates } from "@/lib/i18n/pairs.mjs";
import { localizedHref } from "@/lib/i18n/locale.mjs";
import { relatedPosts } from "@/lib/blog-tracks.mjs";
import { buildMetadata, jsonLd } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/metadata";
import { absoluteUrl, PROFILE_IMAGE, SITE_NAME } from "@/lib/site";
import { PostCard } from "@/components/Blog/PostCard";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { CodeBlock } from "@/components/Blog/CodeBlock";
import { TableOfContents, TableOfContentsMobile, type Heading } from "@/components/Blog/TableOfContents";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article Not Found", robots: { index: false } };

  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    image: post.image,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated ?? post.date,
    locale: post.lang === "ar" ? "ar_EG" : "en_US",
    languages: languageAlternates(`/blog/${post.slug}`, post.lang, getTranslations()[`/blog/${post.slug}`]),
  });
}

/** Code colors come from the Rich Dark theme (github.com/AmrElshabrawyDev/rich-black-theme); the background from the site */
const richDark: ThemeRegistrationRaw = { ...codeTheme, type: "dark", settings: codeTheme.tokenColors };

const prettyCodeOptions: PrettyCodeOptions = { theme: richDark, keepBackground: false };

/** react-markdown passes its syntax-tree node as a prop; it must not reach the DOM */
function withoutNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

/** Business guides end with an offer; engineering notes speak to developers and the people who hire them */
const BUSINESS_CTA = {
  en: { title: "Need help with your website?", text: undefined },
  ar: {
    title: "لديك مشروع؟ لنتحدث",
    text: "أخبرني عن مشروعك، وسأرد عليك خلال 24 ساعة بنصيحة صريحة وعرض سعر ثابت.",
  },
};

const ENGINEERING_CTA = {
  en: {
    title: "Want this kind of care on your project?",
    text: "I build React and Next.js sites in Arabic and English, with tests and checks like the ones in this article. Tell me about your project, or your team.",
  },
  ar: {
    title: "تحب نفس الاهتمام بالتفاصيل في مشروعك؟",
    text: "أبني مواقع React وNext.js بالعربي والإنجليزي، مع اختبارات وفحوصات زي اللي في المقال. احكيلي عن مشروعك أو فريقك.",
  },
};

/** A table of contents only helps when the article has at least this many sections */
const MIN_SECTIONS_FOR_TOC = 3;

const ANCHOR_LABEL = { en: "Link to this section", ar: "رابط هذا القسم" };

/** h2 and h3 with a "#" link to their own section, so readers can share it */
function headingWithAnchor(Tag: "h2" | "h3", lang: "en" | "ar"): Components["h2"] {
  return function HeadingWithAnchor(props) {
    const { id, children, ...rest } = withoutNode(props);
    return (
      <Tag id={id} {...rest}>
        {id && (
          <a href={`#${id}`} className="heading-anchor" aria-label={ANCHOR_LABEL[lang]}>
            #
          </a>
        )}
        {children}
      </Tag>
    );
  };
}

/** Internal links use client-side navigation; external links open in a new tab */
const articleComponents = (lang: "en" | "ar"): Components => ({
  h2: headingWithAnchor("h2", lang),
  h3: headingWithAnchor("h3", lang),
  pre: (props) => <CodeBlock uiLang={lang} {...withoutNode(props)} />,
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  // A paragraph holding only an image becomes a <figure>, which is not allowed inside <p>
  p: ({ node, children }) => {
    const only = node?.children.length === 1 ? node.children[0] : undefined;
    return only?.type === "element" && only.tagName === "img" ? <>{children}</> : <p>{children}</p>;
  },
  // Markdown image: ![alt](/blog/<slug>/name.webp#1200x710 "caption").
  // The size after # lets the browser reserve the space before the image loads (no layout shift).
  img: ({ src, alt = "", title }) => {
    const [path, size = ""] = String(src ?? "").split("#");
    const [width, height] = size.split("x").map(Number);
    return (
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export: images are already sized WebP */}
        <img
          src={path}
          alt={alt}
          width={width || undefined}
          height={height || undefined}
          loading="lazy"
          decoding="async"
        />
        {title && <figcaption>{title}</figcaption>}
      </figure>
    );
  },
});

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const isArabic = post.lang === "ar";
  const headings: Heading[] = [];
  const content = await MarkdownAsync({
    children: post.content,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions], [rehypeCollectHeadings, { into: headings }]],
    components: articleComponents(post.lang),
  });
  const sections = headings.filter((heading) => heading.depth === 2);
  const showToc = sections.length >= MIN_SECTIONS_FOR_TOC;
  const related = relatedPosts(post, getAllPosts(), 2);
  const isEngineering = post.track === "engineering";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          url: absoluteUrl(`/blog/${post.slug}`),
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
          inLanguage: post.lang,
          articleSection: isEngineering ? "Engineering notes" : "For business owners",
          keywords: post.tags.join(", "),
          image: absoluteUrl(post.image),
          author: {
            "@type": "Person",
            "@id": absoluteUrl("/#person"),
            name: SITE_NAME,
            url: absoluteUrl("/about"),
          },
          publisher: { "@id": absoluteUrl("/#person") },
        })}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        )}
      />

      <article className="bg-bg-base pt-12 pb-16">
        <div className="container-custom max-w-3xl!">
          <nav aria-label="Breadcrumb" className="mb-10">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-text-secondary hover:text-primary"
            >
              <ArrowLeft className="w-4 h-4" /> All articles
            </Link>
          </nav>

          <div dir={isArabic ? "rtl" : "ltr"} lang={post.lang} className="relative">
            {/* Wide screens: the list sits in the empty space beside the article (the right side in Arabic) */}
            {showToc && (
              <aside className="hidden xl:block absolute top-0 bottom-0 end-full me-10 w-48">
                <TableOfContents headings={sections} lang={post.lang} />
              </aside>
            )}

            <header className="mb-10 pb-8 border-b border-border-subtle">
              <div className="flex flex-wrap gap-2 mb-5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border border-border-default text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1
                className={`heading-natural text-3xl md:text-5xl font-extrabold leading-tight mb-6 ${isArabic ? "font-arabic" : ""}`}
              >
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-text-tertiary font-mono">
                <span className="flex items-center gap-2">
                  <Image
                    src={PROFILE_IMAGE.src}
                    alt={PROFILE_IMAGE.alt}
                    width={32}
                    height={32}
                    className="rounded-full object-cover w-8 h-8"
                  />
                  <Link href={localizedHref(post.lang, "/about")} className="text-text-secondary">
                    {SITE_NAME}
                  </Link>
                </span>
                <time dateTime={post.date}>{formatPostDate(post.date, post.lang)}</time>
                {post.updated && post.updated !== post.date && (
                  <span className="text-success">
                    {isArabic ? "آخر تحديث " : "Updated "}
                    <time dateTime={post.updated}>{formatPostDate(post.updated, post.lang)}</time>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {isArabic ? `${post.readingMinutes} دقائق قراءة` : `${post.readingMinutes} min read`}
                </span>
              </div>
            </header>

            {showToc && (
              <div className="xl:hidden">
                <TableOfContentsMobile headings={sections} lang={post.lang} />
              </div>
            )}

            <div className="prose-article">{content}</div>
          </div>

          <div className="mt-16">
            <CtaBanner
              source={`blog_${post.slug}`}
              lang={post.lang}
              {...(isEngineering ? ENGINEERING_CTA[post.lang] : BUSINESS_CTA[post.lang])}
              whatsappText={`Hi Amr! I read your article "${post.title}" and I have a question about my project.`}
            />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-bg-base pb-24">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-8">
              <h2 className="heading-natural text-2xl md:text-3xl font-bold">Keep reading</h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wider"
              >
                All articles <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} headingLevel="h3" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
