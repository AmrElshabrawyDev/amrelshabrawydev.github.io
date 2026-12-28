/*
 * Arabic text for the client case studies that have an Arabic page at
 * /ar/work/<slug>. Only words live here: images, scores, links and the tech
 * stack come from the English entry in data/projects.ts. Every fact is the
 * English one in Arabic; nothing is added.
 */

import type { CaseStudy, PortfolioCardData, ProjectType } from "@/data/projects";
import { caseStudies } from "@/data/projects";
import type { Lang } from "@/lib/i18n/pairs.mjs";
import { AR_PAGES } from "@/lib/i18n/locale.mjs";

type StudyText = Pick<
  CaseStudy,
  | "title"
  | "client"
  | "industry"
  | "location"
  | "role"
  | "period"
  | "summary"
  | "challenge"
  | "solution"
  | "highlights"
  | "services"
  | "coverAlt"
  | "note"
>;

const studiesAr: Record<string, StudyText> = {
  "kosovo-travels": {
    title: "Kosovo Travels — تثبيت منصة سفر وحجوزات",
    client: "Kosovo Travels",
    industry: "السفر والحجوزات",
    location: "دولي",
    role: "مطوّر Full-Stack / استقرار المنصة",
    period: "2026 (مساهمة)",
    summary:
      "ثبّتُّ منصة دولية للسفر والحجوزات: أصلحت جلسات الدفع على Cloudflare Edge، وأخطاء SSR والـ hydration، ومشاكل في الأمان والـ SEO.",
    challenge:
      "تجمع المنصة بين البحث وتخطيط الرحلات وإدارة الحجوزات والدفع الإلكتروني. كانت جلسات الدفع تفشل على بيئة Cloudflare Edge، وأخطاء SSR والـ hydration في Next.js تعطّل بعض الصفحات، والمكونات التفاعلية تتصرف بشكل مختلف على كل مقاس شاشة، والأمان والـ SEO يحتاجان إلى اهتمام.",
    solution:
      "أعدت تنظيم منطق الدفع مع مسارات بديلة لـ Stripe و PayPal، وأصلحت الحدود بين Server Components و Client Components التي كانت وراء أخطاء الـ hydration، وبنيت carousel واحدًا متجاوبًا لكل المقاسات، وأضفت HSTS وروابط canonical وتحسينات في سهولة الوصول والـ SEO، فأصبحت المنصة أكثر استقرارًا وأسهل في الصيانة.",
    highlights: [
      "Stripe و PayPal يعملان بثبات على بيئة Edge",
      "إصلاح SSR والـ hydration دون كسر مسار الحجز",
      "carousel واحد متجاوب للجوال والتابلت وسطح المكتب",
      "ترويسات أمان HSTS، وروابط canonical، و SEO تقني",
    ],
    services: ["إصلاح أخطاء في منصة تعمل", "ربط بوابات الدفع", "الأداء", "SEO تقني"],
    coverAlt: "منصة الحجز Kosovo Travels — لقطات شاشة على سطح المكتب والجوال",
  },
  "al-amal-furniture-moving-kuwait": {
    title: "شركة الأمل لنقل العفش — موقع عربي يجلب العملاء في الكويت",
    client: "شركة الأمل",
    industry: "خدمات محلية",
    location: "الكويت",
    role: "مطوّر Full-Stack",
    period: "14 يونيو – 4 أغسطس 2026",
    summary:
      "موقع عربي سريع لشركة نقل عفش كويتية، أعدت بناءه بعد انهيار موقع ووردبريس، مع حاسبة أسعار ونماذج طلب و SEO محلي.",
    challenge:
      "توقف موقع الشركة على ووردبريس بينما كانت مقالاته العربية ما تزال تظهر في جوجل، وهي المصدر الأساسي للمكالمات ورسائل واتساب. كان على الموقع الجديد أن يعود بسرعة على نفس الروابط، وأن يكون واضحًا وسريعًا بالعربية، وأن يحسب الأسعار بقواعد متعددة، وأن يوصل كل طلب دون أن يضيع.",
    solution:
      "أعدت بناء الموقع بـ Next.js و Supabase SSR، واسترجعت المحتوى على روابطه العربية الأصلية، وأضفت حاسبة أسعار تفاعلية تساعد الزائر على أن يقرر ويرسل بياناته بسرعة. كل طلب يصل بإشعار بالبريد عبر Resend، وكل المدخلات والمحتوى منقّاة، ولكل صفحة خدمة SEO محلي وبيانات منظمة. ولوحة تحكم خاصة تتيح للمالك نشر المقالات.",
    highlights: [
      "حاسبة تفاعلية لتكلفة النقل بقواعد متعددة",
      "الروابط العربية القديمة تعمل على عناوينها الأصلية",
      "إشعارات الطلبات بالبريد (Resend) وزر واتساب",
      "تنقية المدخلات والمحتوى للأمان",
      "SEO محلي وبيانات منظمة وإعداد Search Console",
    ],
    services: ["إعادة بناء موقع", "جلب العملاء", "SEO محلي", "لوحة تحكم"],
    coverAlt: "موقع شركة الأمل لنقل العفش في الكويت بالعربية — سطح المكتب والجوال",
  },
  "tonextstep-digital-marketplace": {
    title: "ToNextStep — متجر للمنتجات الرقمية",
    client: "ToNextStep",
    industry: "تجارة إلكترونية / منتجات رقمية",
    location: "عن بُعد",
    role: "مطوّر Full-Stack ومهندس منتج",
    period: "24 يوليو – 22 أغسطس 2026",
    summary:
      "متجر متكامل للأصول الرقمية: كتالوج، وسلة، ودفع، وتراخيص، وتحميل آمن فوري، ولوحة إدارة، مبني بـ Next.js 16.",
    challenge:
      "احتاج العميل متجرًا فاخرًا وسريعًا للقوالب والمنتجات الرقمية، بعملية شراء حقيقية وآمنة: بحث وفلاتر، وصلاحيات على البيانات، ودفع، وتسليم رقمي، ورسائل بريد، وسلة وطلبات لا تفقد البيانات ولا تحسب أحداث التحليلات مرتين.",
    solution:
      "بنيت المنصة على Next.js App Router مع Prisma و PostgreSQL و Supabase، وتحققت من كل نموذج بـ Zod و React Hook Form، وربطت Paddle للدفع و Resend للبريد. مكونات الواجهة منفصلة عن منطق العمل، ومسار الطلب والتسليم مؤمّن على الخادم، والتحليلات والـ SEO مضبوطة.",
    highlights: [
      "نموذج بيانات للمنتجات والطلبات والتراخيص",
      "تسجيل دخول وصلاحيات آمنة",
      "دفع يُتحقق منه على الخادم وتسليم رقمي فوري",
      "أحداث تحليلات بلا تكرار",
      "واجهة سريعة متعددة الصفحات مع فلاتر وبحث في الكتالوج",
    ],
    services: ["تطوير Full-Stack", "ربط بوابات الدفع", "تصميم قاعدة البيانات"],
    coverAlt: "متجر ToNextStep للمنتجات الرقمية — سطح المكتب والجوال",
  },
  "luxellia-parfums-salla-store": {
    title: "Luxellia Parfums — تخصيص ثيم متجر على سلة",
    client: "Luxellia Parfums",
    industry: "عطور فاخرة",
    location: "السعودية",
    role: "مطوّر واجهات أمامية",
    period: "سبتمبر 2026",
    summary:
      "مظهر عربي فاخر من اليمين لليسار لمتجر عطور على سلة: تخصيص ثيم رائد، ومعاينة تفاعلية، وأدوات للكتالوج جاهزة لبيانات المورّد.",
    challenge:
      "أرادت علامة عطور تبيع على سلة أن يبدو متجرها كبوتيك فاخر لا كقالب افتراضي، بالعربية، وسريعًا على الجوال، وجاهزًا لاستيراد المنتجات من المورّد.",
    solution:
      "خصّصت ثيم رائد من سلة بهوية كلاسيكية فاخرة، وبنيت معاينة عربية تفاعلية ليعتمد العميل التصميم قبل أن يُلمس المتجر الحقيقي. وكتبت أدوات بـ Node.js تنظّف كتالوج المنتجات وتفلتره وتجهّز البيانات لواجهة سلة البرمجية للتجار، مع أدلة للفحص والتثبيت والتراجع لإطلاق آمن.",
    highlights: [
      "تنسيق مخصص لثيم رائد بأكواد CSS و JavaScript معزولة وقابلة للتراجع",
      "معاينة عربية تفاعلية لسطح المكتب والجوال",
      "سكربتات لتوحيد الكتالوج وتصفيته حسب قائمة العلامات التجارية",
      "توثيق الإطلاق: قائمة فحص، ودليل تثبيت، وخطة تراجع",
    ],
    services: ["تخصيص ثيم سلة", "واجهة متجر إلكتروني", "أدوات الكتالوج"],
    coverAlt: "ثيم متجر Luxellia Parfums العربي على سلة — معاينة على سطح المكتب والجوال",
    note: "الصور من المعاينة قبل الإطلاق، بمنتجات تجريبية.",
  },
};

// Every Arabic case study must have an English one, or the build stops
for (const slug of Object.keys(studiesAr)) {
  if (!caseStudies.some((study) => study.slug === slug)) {
    throw new Error(`data/projects-ar.ts: "${slug}" is not a case study in data/projects.ts`);
  }
}

/** Slugs of the case studies that have an Arabic page */
export const AR_STUDY_SLUGS = Object.keys(studiesAr);

// Links from Arabic pages follow AR_PAGES, so it must list exactly these case studies
const workPaths = AR_PAGES.filter((path) => path.startsWith("/work/"));
if (workPaths.length !== AR_STUDY_SLUGS.length || AR_STUDY_SLUGS.some((slug) => !workPaths.includes(`/work/${slug}`))) {
  throw new Error("AR_PAGES in lib/i18n/locale.mjs and the case studies in data/projects-ar.ts do not match");
}

export const PROJECT_TYPE_AR: Record<ProjectType, string> = {
  "Client project": "مشروع لعميل",
  "Personal project": "مشروع شخصي",
  "Concept study": "دراسة تصميم",
};

/** A case study in `lang`: its Arabic words when it has an Arabic page, otherwise the English entry as is */
export function localizedStudy<T extends Pick<PortfolioCardData, "slug">>(study: T, lang: Lang): T & { lang: Lang } {
  const arabic = lang === "ar" ? studiesAr[study.slug] : undefined;
  return arabic ? { ...study, ...arabic, lang: "ar" } : { ...study, lang: "en" };
}
