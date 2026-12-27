// ====================================
// 🏷️ Page titles: add the brand only when it fits
// ====================================
// Search results cut long titles from the end, so " | Amr Elshabrawy" on a
// long title is the part that gets cut. 60 characters is the usual guide for
// what fits; a longer title keeps its own words and drops the brand.

export const TITLE_LIMIT = 60;
export const BRAND_SEPARATOR = " | ";

/**
 * The title search engines and social cards should show.
 * @param {string} title the page's own title
 * @param {string} brand the site name
 * @param {number} [limit]
 * @returns {{ text: string, withBrand: boolean }}
 */
export function pageTitle(title, brand, limit = TITLE_LIMIT) {
  const branded = `${title}${BRAND_SEPARATOR}${brand}`;
  return branded.length <= limit ? { text: branded, withBrand: true } : { text: title, withBrand: false };
}
