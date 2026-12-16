/** A post date in the post's language ("September 26, 2026" / "٢٦ سبتمبر ٢٠٢٦"). No file access, so cards rendered in the browser can use it. */
export function formatPostDate(date: string, lang: "en" | "ar" = "en") {
  return new Date(date).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
