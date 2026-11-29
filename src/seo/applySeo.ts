import {
  DEFAULT_OG_IMAGE,
  SITE_LOCALE,
  SITE_NAME,
  TWITTER_SITE,
  absoluteUrl,
  type PageSeo,
} from "./config";
import { canonicalPathFor } from "./pages";
import { buildJsonLdGraph } from "./structuredData";

const META_ATTR = "data-beltech-seo";
const LD_ATTR = "data-beltech-jsonld";

function metaSelector(selector: { name?: string; property?: string }) {
  return selector.name
    ? `meta[name="${selector.name}"]`
    : `meta[property="${selector.property}"]`;
}

function upsertMeta(
  selector: { name?: string; property?: string },
  content: string | undefined,
) {
  const attr = metaSelector(selector);
  let el = document.head.querySelector(attr) as HTMLMetaElement | null;

  if (!content) {
    el?.remove();
    return;
  }

  if (!el) {
    el = document.createElement("meta");
    if (selector.name) el.setAttribute("name", selector.name);
    if (selector.property) el.setAttribute("property", selector.property);
    el.setAttribute(META_ATTR, "true");
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertMetaAll(
  selector: { name?: string; property?: string },
  values: string[] | undefined,
) {
  document.head
    .querySelectorAll(metaSelector(selector))
    .forEach((el) => el.remove());
  values?.forEach((value) => upsertMeta(selector, value));
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(
    `link[rel="${rel}"]`,
  ) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    el.setAttribute(META_ATTR, "true");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function upsertJsonLd(data: object) {
  // Prerendered pages ship a JSON-LD block. Reuse it so the page never ends up
  // with two conflicting graphs after hydration.
  let el = document.head.querySelector(
    'script[type="application/ld+json"]',
  ) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.setAttribute(LD_ATTR, "true");
  el.textContent = JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Applies a complete metadata set. Blog/product pages call this again once
 * their API data has loaded so dynamic content gets correct SEO too.
 */
export function applyPageSeo(page: PageSeo, pathname?: string) {
  const resolvedPath = pathname || page.path || "/";
  const canonicalPath = canonicalPathFor(resolvedPath, page.path);
  const canonical = absoluteUrl(canonicalPath);
  const image = page.image ? absoluteUrl(page.image) : DEFAULT_OG_IMAGE;
  const imageAlt = page.imageAlt || page.title;
  const robots = page.noindex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const isArticle = page.type === "article";

  document.title = page.title;

  upsertMeta({ name: "description" }, page.description);
  upsertMeta({ name: "robots" }, robots);
  upsertMeta({ name: "googlebot" }, robots);
  upsertMeta({ name: "author" }, page.author || SITE_NAME);
  upsertMeta({ name: "keywords" }, page.keywords?.join(", "));

  upsertLink("canonical", canonical);

  upsertMeta({ property: "og:type" }, isArticle ? "article" : "website");
  upsertMeta({ property: "og:site_name" }, SITE_NAME);
  upsertMeta(
    { property: "og:locale" },
    SITE_LOCALE === "en" ? "en_US" : SITE_LOCALE,
  );
  upsertMeta({ property: "og:title" }, page.title);
  upsertMeta({ property: "og:description" }, page.description);
  upsertMeta({ property: "og:url" }, canonical);
  upsertMeta({ property: "og:image" }, image);
  upsertMeta({ property: "og:image:alt" }, imageAlt);
  upsertMeta({ property: "og:image:width" }, String(page.imageWidth || 1280));
  upsertMeta({ property: "og:image:height" }, String(page.imageHeight || 720));

  upsertMeta({ name: "twitter:card" }, "summary_large_image");
  if (TWITTER_SITE) upsertMeta({ name: "twitter:site" }, TWITTER_SITE);
  upsertMeta({ name: "twitter:title" }, page.title);
  upsertMeta({ name: "twitter:description" }, page.description);
  upsertMeta({ name: "twitter:image" }, image);
  upsertMeta({ name: "twitter:image:alt" }, imageAlt);

  upsertMeta({ property: "article:published_time" }, page.publishedTime);
  upsertMeta({ property: "article:modified_time" }, page.modifiedTime);
  upsertMeta({ property: "article:author" }, page.author);
  upsertMeta({ property: "article:section" }, page.section);
  upsertMetaAll({ property: "article:tag" }, page.tags);

  upsertJsonLd(
    buildJsonLdGraph(canonicalPath, { ...page, path: canonicalPath }),
  );

  document.documentElement.lang = SITE_LOCALE;
}
