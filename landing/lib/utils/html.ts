import sanitizeHtml from "sanitize-html";

const allowedTags = sanitizeHtml.defaults.allowedTags.concat([
  "h1",
  "h2",
  "h3",
  "img",
  "figure",
  "figcaption",
  "iframe",
]);

export function sanitizeRichText(value: FormDataEntryValue | null) {
  return sanitizeHtml(String(value ?? ""), {
    allowedTags,
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      iframe: ["src", "width", "height", "allow", "allowfullscreen"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  }).trim();
}

export function plainText(value: string, max = 180) {
  const stripped = sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
  return stripped.length > max ? `${stripped.slice(0, max - 3)}...` : stripped;
}
