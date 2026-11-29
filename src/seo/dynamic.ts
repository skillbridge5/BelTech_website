import type { Insight, Product } from "../api/client";
import type { PageSeo } from "./config";
import { SITE_NAME } from "./config";

const MAX_DESCRIPTION = 155;

function clip(value: string, max = MAX_DESCRIPTION) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

function slugFrom(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function imageMeta(imageUrl?: string) {
  if (!imageUrl || /^https?:\/\//.test(imageUrl)) return { image: imageUrl };
  return { image: imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}` };
}

export function blogSeoFromInsight(
  insight: Insight,
  requestedPath?: string,
): PageSeo {
  const id = insight.id || insight._id || slugFrom(insight.title);
  const path = requestedPath?.startsWith("/insights/")
    ? `/insights/${id}`
    : `/blog/${id}`;
  const description = clip(
    insight.description || stripHtml(insight.detail) || `${insight.title} — BelTech Solutions insights.`,
  );
  const publishedTime = insight.date || insight.createdAt;

  return {
    path,
    title: `${insight.title} | ${SITE_NAME}`,
    description,
    type: "article",
    ...imageMeta(insight.imageUrl),
    publishedTime,
    modifiedTime: insight.createdAt || publishedTime,
    author: "BelTech Editorial Team",
    section: "ERP & Digital Operations",
    tags: [insight.title, "Odoo", "ERPNext", "Ethiopia"].filter(Boolean),
  };
}

export function productSeoFromProduct(
  product: Product,
  requestedPath?: string,
): PageSeo {
  const id = product.id || product._id || slugFrom(product.title);
  const link = slugFrom(product.link || "");
  const path = requestedPath || `/products/${link || id}`;
  const isYesPos = /yes-?pos/i.test(`${path} ${product.title} ${product.link}`);

  return {
    path,
    noindex: isYesPos,
    title: `${product.title} | ${SITE_NAME}`,
    description: clip(
      product.description || product.kicker || `${product.title} from BelTech Solutions.`,
    ),
    type: "product",
    ...imageMeta(product.imageUrl),
    keywords: [product.title, "BelTech Solutions", "ERP software Ethiopia"],
    publishedTime: product.createdAt,
  };
}

function stripHtml(html = "") {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ");
}
