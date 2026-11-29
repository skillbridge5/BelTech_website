import seoContent from "../../scripts/seo-content.json";

/** Canonical site identity used for meta tags, sitemap URLs, and JSON-LD. */
export const SITE_NAME = "BelTech Solutions";
export const SITE_TAGLINE = "Odoo & ERPNext Implementation in Addis Ababa, Ethiopia";

/** Override in .env with the live marketing domain (no trailing slash). */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || seoContent.siteUrl
).replace(/\/$/, "");

export const SITE_LOCALE = "en";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;
export const TWITTER_SITE = import.meta.env.VITE_TWITTER_SITE || "";

/** Company identity comes from the same file that drives prerender and sitemap. */
export const COMPANY = {
  ...seoContent.organization,
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.png`,
  image: `${SITE_URL}/og-default.jpg`,
  telephone: seoContent.organization.telephone,
  areaServed: ["Addis Ababa", "Ethiopia", "East Africa"],
} as const;

export type PageSeo = {
  title: string;
  description: string;
  path: string;
  /** Relative to SITE_URL, e.g. /og-default.jpg */
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  type?: "website" | "article" | "product";
  noindex?: boolean;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
};

export const absoluteUrl = (path: string) => {
  if (!path || path === "/") return SITE_URL;
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};
