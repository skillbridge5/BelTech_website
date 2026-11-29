import seoContent from "../../scripts/seo-content.json";
import type { PageSeo } from "./config";
import { SITE_NAME, SITE_TAGLINE } from "./config";

const title = (page: string) => `${page} | ${SITE_NAME}`;

type SeoContentRoute = {
  title: string;
  description: string;
  type: string;
  keywords?: string[];
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
};

/**
 * Single source of truth: every prerendered route, metadata block, FAQ and
 * sitemap entry is driven by scripts/seo-content.json.
 */
export const STATIC_PAGE_SEO: Record<string, PageSeo> = Object.fromEntries(
  (Object.entries(seoContent.routes) as [string, SeoContentRoute][]).map(([path, route]) => [
    path,
    {
      path,
      title: route.title,
      description: route.description,
      type: route.type as PageSeo["type"],
      keywords: route.keywords,
      image: route.image,
      imageWidth: route.imageWidth,
      imageHeight: route.imageHeight,
      imageAlt: route.imageAlt,
      publishedTime: route.publishedTime,
      modifiedTime: route.modifiedTime,
      author: route.author,
      section: route.section,
      tags: route.tags,
    },
  ]),
);

/** Legacy paths that should canonicalize to a primary URL. */
export const CANONICAL_ALIASES: Record<string, string> = {
  "/Contact": "/contact",
  "/Solutions": "/solutions",
  "/ERPDetail": "/projects/diligent-trade",
  "/CharityPlatform": "/projects/skillbridge",
  "/RetailAuto": "/projects/eyoha-digitals",
  "/insights": "/blog",
  "/DigitalMarketingDetail": "/solutions",
};

export const INDEXABLE_PATHS = Object.keys(seoContent.routes);

/**
 * Resolve legacy aliases, including dynamic article paths such as
 * /insights/<id> -> /blog/<id>, before writing canonical/OG URLs.
 */
export function canonicalPathFor(pathname: string, pagePath = pathname) {
  const normalized = pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
  if (CANONICAL_ALIASES[normalized]) return CANONICAL_ALIASES[normalized];
  if (normalized.startsWith("/insights/")) {
    return normalized.replace(/^\/insights\//, "/blog/");
  }
  return pagePath || normalized || "/";
}

export function resolvePageSeo(pathname: string): PageSeo {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  if (normalized.startsWith("/admin")) {
    return {
      path: normalized,
      title: `Admin | ${SITE_NAME}`,
      description: "BelTech Solutions administration.",
      noindex: true,
    };
  }

  const aliasTarget = CANONICAL_ALIASES[normalized];
  const lookup = aliasTarget || normalized;

  if (STATIC_PAGE_SEO[lookup]) {
    return { ...STATIC_PAGE_SEO[lookup] };
  }

  if (lookup.startsWith("/insights/")) {
    const articlePath = lookup.replace(/^\/insights\//, "/blog/");
    if (STATIC_PAGE_SEO[articlePath]) {
      return { ...STATIC_PAGE_SEO[articlePath], path: articlePath };
    }
  }

  if (lookup === "/yes-pos" || lookup === "/products/yes-pos") {
    return {
      path: lookup,
      title: `Yes POS | ${SITE_NAME}`,
      description: "This product page is not part of the BelTech Solutions website.",
      noindex: true,
    };
  }

  if (lookup.startsWith("/products/")) {
    return {
      path: lookup,
      title: title("Products"),
      description:
        "Explore BelTech software products for HR, healthcare, and schools built on Odoo.",
      type: "product",
    };
  }

  return {
    path: normalized || "/",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: STATIC_PAGE_SEO["/"].description,
    noindex: true,
  };
}
