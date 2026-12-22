import type { Lang } from "@/lib/i18n/pairs.mjs";

/**
 * The language button's text, keyed by the language it leads to.
 * Each label is written in that language, so a reader finds their own.
 */
export const LANGUAGE_LINK: Record<Lang, { label: string; ariaLabel: string }> = {
  ar: { label: "العربية", ariaLabel: "اقرأ هذه الصفحة بالعربية" },
  en: { label: "English", ariaLabel: "Read this page in English" },
};
