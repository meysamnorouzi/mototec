import sanitizeHtml from "sanitize-html";

import { site } from "./site";

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "ul",
    "ol",
    "li",
    "h2",
    "h3",
    "h4",
    "a",
    "blockquote",
    "span",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "img",
    "figure",
    "figcaption",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    // Links to other sites open in a new tab; links inside Mototec stay in the same tab.
    a: (tagName, attribs) => {
      const rest = { ...attribs };
      delete rest.target;
      delete rest.rel;
      if (!isExternal(rest.href ?? "")) return { tagName, attribs: rest };
      return { tagName, attribs: { ...rest, target: "_blank", rel: "noopener noreferrer" } };
    },
  },
};

function isExternal(href: string) {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    return host !== new URL(site.url).hostname.replace(/^www\./, "");
  } catch {
    return true;
  }
}

export function sanitizeRichText(html: string) {
  return sanitizeHtml(html, options);
}
