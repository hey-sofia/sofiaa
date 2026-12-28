/**
 * Splits simple HTML/Markdown content into plain-text paragraphs, for places
 * that can't render HTML (i.e. the PDF CV).
 */
export const toParagraphs = (content = "") =>
  content
    .split(/<br\s*\/?>|<\/p>|\n\s*\n/i)
    .map((paragraph) =>
      paragraph
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean);
