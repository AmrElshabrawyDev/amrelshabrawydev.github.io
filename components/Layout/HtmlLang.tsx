"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isArabicPath } from "@/lib/i18n/locale.mjs";

/**
 * Keeps lang and dir on <html> right after client-side navigation between an
 * English and an Arabic page (the inline <head> script covers the first load).
 */
export function HtmlLang() {
  const pathname = usePathname();
  useEffect(() => {
    const arabic = isArabicPath(pathname);
    document.documentElement.lang = arabic ? "ar" : "en";
    if (arabic) document.documentElement.dir = "rtl";
    else document.documentElement.removeAttribute("dir");
  }, [pathname]);
  return null;
}
