/*
 * Arabic content for the pages that exist in both languages.
 * Each list follows the order of its English list in data/index.tsx; icons,
 * numbers and links come from the English data, so only words are kept here.
 */

import type { FaqItem, HeroData, ProcessStep, ServiceData } from "@/data";
import { aboutData, faqData, heroData, personalInfo, processData, serviceData, statsData } from "@/data";
import type { Lang } from "@/lib/i18n/pairs.mjs";
import { generateSlug } from "@/lib/utils";

type ServiceText = Pick<ServiceData, "title" | "description" | "idealFor" | "deliverables">;

const servicesAr: ServiceText[] = [
  {
    title: "مواقع الشركات بـ Next.js",
    description:
      "موقع سريع وحديث يظهر في جوجل، ويسهّل على الزائر أن يتصل بك أو يراسلك على واتساب أو يحجز موعدًا.",
    idealFor: "الشركات والعيادات والوكالات والأنشطة المحلية",
    deliverables: [
      "تصميم خاص، أو تحويل تصميم Figma إلى كود بدقة",
      "دعم العربية (من اليمين لليسار) والإنجليزية",
      "تهيئة الصفحات لمحركات البحث، وخريطة الموقع، والبيانات المنظمة",
      "نماذج تواصل وواتساب وأدوات قياس الزيارات جاهزة",
    ],
  },
  {
    title: "متاجر إلكترونية (Next.js وسلة)",
    description:
      "متاجر شكلها فاخر وتبيع فعلًا: متجر Next.js مبني خصيصًا لك، أو تخصيص ثيم سلة للتجار في السعودية والخليج.",
    idealFor: "العلامات التجارية التي تبيع منتجات مادية أو رقمية",
    deliverables: [
      "تخصيص ثيم سلة (رائد / Twilight)",
      "واجهة متجر وسلة ودفع مبنية بـ Next.js",
      "ربط بوابات الدفع",
      "استيراد كتالوج المنتجات وتنظيفه",
    ],
  },
  {
    title: "نقل موقعك من ووردبريس إلى Next.js",
    description: "انقل موقع ووردبريس البطيء أو المعطّل إلى Next.js دون أن تخسر ترتيبك في جوجل.",
    idealFor: "المواقع التي عليها زيارات ومقالات وترتيب في جوجل",
    deliverables: [
      "حصر كامل للروابط، والإبقاء على كل رابط كما هو",
      "نقل المحتوى مع العناوين والأوصاف كما هي",
      "تحويلات للروابط فقط عندما لا يوجد حل آخر",
      "متابعة Search Console بعد الإطلاق",
    ],
  },
  {
    title: "تطبيقات ويب ولوحات تحكم",
    description: "لوحات إدارة، ولوحات للعملاء، وواجهات SaaS مبنية بـ React و Next.js و TypeScript.",
    idealFor: "الشركات الناشئة والفرق التي تحتاج واجهة يمكن الاعتماد عليها",
    deliverables: [
      "تسجيل دخول وصلاحيات للمستخدمين",
      "ربط بالـ API أو Supabase أو قاعدة البيانات",
      "جداول بيانات ورسوم بيانية ونماذج",
      "كود واضح وموثّق، وملكك بالكامل",
    ],
  },
  {
    title: "تسريع الموقع و Core Web Vitals",
    description: "اجعل موقع React أو Next.js الحالي سريعًا: ترتيب أفضل، وزوّار يبقون أكثر، ومبيعات أكثر.",
    idealFor: "المواقع البطيئة أو التي لا تجتاز Core Web Vitals",
    deliverables: [
      "فحص Lighthouse و Core Web Vitals",
      "تحسين الصور والخطوط وحجم الكود",
      "تقسيم الكود وتحميل الأجزاء عند الحاجة",
      "تقرير بالأداء قبل التحسين وبعده",
    ],
  },
  {
    title: "SEO تقني لمواقع React",
    description:
      "أصلح ما يمنع جوجل من فهم موقعك: العناوين والأوصاف، والروابط الأساسية، والبيانات المنظمة، وخريطة الموقع، والأرشفة.",
    idealFor: "مواقع React و Next.js التي لا تظهر في جوجل",
    deliverables: [
      "عنوان ووصف ورابط أساسي لكل صفحة",
      "بيانات منظمة من Schema.org",
      "خريطة الموقع و robots وإعداد Search Console",
      "SEO بالعربية والإنجليزية",
    ],
  },
];

const processAr: Pick<ProcessStep, "title" | "description">[] = [
  {
    title: "مكالمة تعارف مجانية",
    description: "نتحدث عن نشاطك وأهدافك وميزانيتك. تحصل على نصيحة صادقة، حتى لو كان الحل الأنسب أبسط مما تتوقع.",
  },
  {
    title: "عرض واضح",
    description: "نطاق العمل والمدة والسعر مكتوبة وثابتة، فتعرف بالضبط ماذا ستحصل عليه قبل أن نبدأ.",
  },
  {
    title: "التصميم والتنفيذ",
    description: "ترى التقدم كل أسبوع على رابط معاينة مباشر، وتعطي ملاحظاتك أولًا بأول، فلا مفاجآت في النهاية.",
  },
  {
    title: "الإطلاق والدعم",
    description: "أطلق الموقع، وأربط أدوات القياس و Search Console، وأسلّمك كل ما هو ملكك، وأبقى متاحًا للدعم.",
  },
];

const faqAr: FaqItem[] = [
  {
    question: "كم تكلفة الموقع؟",
    answer:
      "تعتمد على حجم المشروع. صفحة هبوط أو موقع صغير لنشاط تكلّف أقل بكثير من متجر أو تطبيق ويب مبني خصيصًا. بعد مكالمة قصيرة أرسل لك سعرًا ثابتًا مكتوبًا، فلا توجد مفاجآت.",
  },
  {
    question: "كم يستغرق المشروع؟",
    answer:
      "صفحة الهبوط عادة من أسبوع إلى أسبوعين، وموقع الشركة من أسبوعين إلى 4 أسابيع، والمتجر أو تطبيق الويب من 4 إلى 8 أسابيع، حسب المحتوى وسرعة الملاحظات.",
  },
  {
    question: "هل تبني مواقع عربية (من اليمين لليسار)؟",
    answer:
      "نعم. أبني مواقع ومتاجر عربية أولًا، أو بالعربية والإنجليزية معًا، ومنها ثيمات سلة، باتجاه صحيح من اليمين لليسار وبتهيئة عربية لمحركات البحث.",
  },
  {
    question: "هل يمكنك نقل موقعي من ووردبريس إلى Next.js دون أن أخسر ترتيبي في جوجل؟",
    answer:
      "نعم. أحافظ على روابطك وعناوينك ومحتواك كما هي، وأحوّل فقط ما يجب تغييره، وأتابع Search Console بعد الإطلاق. فعلت هذا بالضبط لشركة كويتية لديها 182 صفحة عربية مؤرشفة في جوجل.",
  },
  {
    question: "هل سيكون موقعي متوافقًا مع محركات البحث؟",
    answer:
      "كل موقع يُسلَّم بعناوين وأوصاف سليمة، وروابط أساسية، وبيانات منظمة، وخريطة موقع، وسرعة جيدة في Core Web Vitals، مع إعداد Search Console: الأساس التقني الذي يحتاجه جوجل.",
  },
  {
    question: "هل تقدم دعمًا بعد الإطلاق؟",
    answer:
      "نعم. كل مشروع يشمل فترة دعم بعد الإطلاق، وأقدم صيانة مستمرة للتحديثات والميزات الجديدة وفحص الأداء.",
  },
];

const heroAr: Pick<HeroData, "description" | "primaryCTA" | "secondaryCTA"> = {
  description:
    "أساعد الشركات في الحصول على مواقع سريعة تظهر في جوجل وتحوّل الزوّار إلى عملاء: مواقع للشركات، ومتاجر إلكترونية (Next.js أو سلة)، ولوحات تحكم، ونقل المواقع من ووردبريس إلى Next.js مع الحفاظ على ترتيبك.",
  primaryCTA: "شاهد أعمالي",
  secondaryCTA: "ابدأ مشروعك",
};

/** Anchor of a service card on /services; the same in both languages, so #links keep working */
export const serviceAnchor = (index: number) => generateSlug(serviceData[index].title);

/** The words of the shared pages in one language; icons and numbers come from the English data */
export function localizedContent(lang: Lang) {
  if (lang === "en") {
    return { hero: heroData, services: serviceData, process: processData, faq: faqData, availability: personalInfo.availability };
  }
  return {
    hero: { ...heroData, ...heroAr },
    services: serviceData.map((service, index) => ({ ...service, ...servicesAr[index] })),
    process: processData.map((step, index) => ({ ...step, ...processAr[index] })),
    faq: faqAr,
    availability: "متاح لمشاريع جديدة",
  };
}

/** Review details shown in Arabic (the review text itself is already Arabic) */
export const REVIEW_SERVICE_AR: Record<string, string> = {
  "Fixing React, JavaScript, CSS & HTML bugs": "إصلاح أخطاء React و JavaScript و CSS و HTML",
  "Technical system review & audit": "مراجعة وفحص تقني للنظام",
  "Landing page development": "تطوير صفحة هبوط",
};

const MONTHS_AR: Record<string, string> = {
  Jan: "يناير", Feb: "فبراير", Mar: "مارس", Apr: "أبريل", May: "مايو", Jun: "يونيو",
  Jul: "يوليو", Aug: "أغسطس", Sep: "سبتمبر", Oct: "أكتوبر", Nov: "نوفمبر", Dec: "ديسمبر",
};

/** "Oct 2026" → "أكتوبر 2026" */
export const reviewDateAr = (date: string) => {
  const [month, year] = date.split(" ");
  return MONTHS_AR[month] ? `${MONTHS_AR[month]} ${year}` : date;
};

// Every Arabic list must have one entry per English entry, or the build stops
if (servicesAr.length !== serviceData.length || processAr.length !== processData.length) {
  throw new Error("data/ar.ts: the Arabic services or process steps do not match data/index.tsx one to one");
}

// ── About page ─────────────────────────────────────────────────────────────

const aboutAr = {
  bio: "أنا عمرو، مطوّر واجهات أمامية مستقل من القاهرة. أبني مواقع وتطبيقات ويب بـ React و Next.js للشركات التي تهتم بالسرعة والظهور في جوجل وتجربة مستخدم متقنة: من متاجر عربية على سلة إلى منصات متكاملة. تتعامل معي مباشرة، من أول مكالمة حتى الإطلاق وما بعده.",
  /** One label per entry of statsData, same order */
  stats: ["سنوات خبرة", "مشروع منجز", "عميل راضٍ", "commit في الكود"],
  /** One entry per aboutData.skillCategories, same order; tool names stay as they are */
  skillCategories: [
    {
      title: "منصات التجارة الإلكترونية",
      benefit:
        "متاجر Next.js مبنية خصيصًا، أو متاجر على المنصات التي يستخدمها التجار في السعودية والخليج والعالم: تخصيص الثيمات والإعداد والسرعة والـ SEO.",
    },
    { title: "أطر العمل واللغات", benefit: "كود حديث ومكتوب بأنواع واضحة، سهل الصيانة والتطوير." },
    { title: "الواجهات والتنسيق والحركة", benefit: "واجهات دقيقة ومتجاوبة، والعربية من اليمين لليسار ضمنها." },
    { title: "منطق التطبيق والبيانات", benefit: "لوحات تحكم ونماذج وواجهات برمجية وقواعد بيانات تعمل كما يجب." },
    { title: "الدفع والربط بالخدمات", benefit: "الدفع وتسجيل الدخول والبريد والذكاء الاصطناعي، مربوطة من البداية للنهاية." },
    { title: "الأداء و SEO", benefit: "صفحات سريعة تجتاز Core Web Vitals وتظهر في جوجل." },
    { title: "طريقة العمل والتسليم", benefit: "سجل Git نظيف، ومعاينات، وتسليم تستطيع صيانته." },
  ],
};

if (aboutAr.stats.length !== statsData.length || aboutAr.skillCategories.length !== aboutData.skillCategories.length) {
  throw new Error("data/ar.ts: the Arabic about stats or skill groups do not match data/index.tsx one to one");
}

/** The about page's words in one language; icons, numbers, tools and project links come from the English data */
export function localizedAbout(lang: Lang) {
  if (lang === "en") return { bio: aboutData.bio, stats: statsData, skillCategories: aboutData.skillCategories };
  return {
    bio: aboutAr.bio,
    stats: statsData.map((stat, index) => ({ ...stat, label: aboutAr.stats[index] })),
    skillCategories: aboutData.skillCategories.map((category, index) => ({ ...category, ...aboutAr.skillCategories[index] })),
  };
}
