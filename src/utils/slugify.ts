/** Longest address segment generated from a title. */
export const MAX_SLUG_LENGTH = 60;

/**
 * Normalizes text into an ASCII slug without shortening it. Use for slugs
 * that are already stored, so existing public URLs never change.
 */
export const normalizeSlug = (text: string): string => {
  if (!text) return "";

  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD") // Split accents from letters (e.g. "ã" -> "a" + "~")
    .replace(/[\u0300-\u036f]/g, "") // Remove the accent marks
    .replace(/[^\w\s-]/g, "") // Remove all non-word characters (except space and hyphen)
    .replace(/[\s_]+/g, "-") // Replace spaces and underscores with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with a single one
    .replace(/^-+/, "") // Trim hyphens from the start
    .replace(/-+$/, ""); // Trim hyphens from the end
};

/**
 * Generates a new SEO-friendly slug: accents stripped (á -> a) and at most
 * 60 characters, cut at a word boundary.
 */
export const slugify = (text: string): string => {
  const slug = normalizeSlug(text);
  if (slug.length <= MAX_SLUG_LENGTH) return slug;
  const cut = slug.slice(0, MAX_SLUG_LENGTH + 1);
  const boundary = cut.lastIndexOf("-");
  return (boundary > 0 ? cut.slice(0, boundary) : slug.slice(0, MAX_SLUG_LENGTH)).replace(/-+$/, "");
};
