/**
 * Post-build prerender for the BelTech Vite SPA.
 *
 * Vite ships a single index.html whose head and body are identical for every
 * route. This script writes one static HTML file per indexable route after
 * `vite build`, with unique metadata, a single JSON-LD graph, crawlable body
 * copy, real internal links, and a sitemap generated from the same data file.
 *
 * Run automatically as part of `npm run build`.
 */
import "dotenv/config";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(
  readFileSync(join(root, "scripts", "seo-content.json"), "utf8"),
);
const siteUrl = (process.env.VITE_SITE_URL || data.siteUrl).replace(/\/$/, "");
const apiBase = (process.env.VITE_API_BASE || "https://api.beltechsolns.et/api").replace(/\/$/, "");
const templatePath = join(root, "dist", "index.html");

if (!existsSync(templatePath)) {
  console.error("[prerender] dist/index.html not found. Run `vite build` first.");
  process.exit(1);
}
const template = readFileSync(templatePath, "utf8");

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const absolute = (path) => {
  if (!path || path === "/") return siteUrl;
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
};

const sitePath = (path) => `${siteUrl}${path === "/" ? "" : path}`;

const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const clip = (value, max = 155) => {
  const clean = String(value || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

const labelFor = (segment) =>
  ({
    "": "Home",
    about: "About",
    services: "Services",
    solutions: "Projects",
    industries: "Industries",
    blog: "Blog",
    insights: "Blog",
    contact: "Contact",
    projects: "Projects",
    products: "Products",
    "diligent-trade": "Diligent Trade",
    skillbridge: "SkillBridge",
    "eyoha-digitals": "Eyoha Digitals",
    "ethiopian-hrms": "Ethiopian HRMS",
    carecentral: "CareCentral",
    school360: "School360",
    "yes-pos": "Yes POS",
    "insight-erp-ethiopia": "ERP in Ethiopia",
    "odoo-vs-erpnext-ethiopian-companies": "Odoo vs ERPNext",
    "automate-ethiopian-payroll-pension-odoo": "Payroll Automation",
    "biometric-attendance-zkteco-ethiopia": "ZKTeco Attendance",
  })[segment] || segment.replace(/-/g, " ");

function breadcrumbs(path) {
  const parts = path.split("/").filter(Boolean);
  const items = [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl }];
  let cumulative = "";
  parts.forEach((part, index) => {
    cumulative += `/${part}`;
    items.push({
      "@type": "ListItem",
      position: index + 2,
      name: labelFor(part),
      item: absolute(cumulative),
    });
  });
  return { "@type": "BreadcrumbList", itemListElement: items };
}

function jsonLd(path, route) {
  const org = data.organization;
  const canonical = absolute(path);
  const graph = [
    {
      "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
      "@id": `${siteUrl}/#organization`,
      name: org.name,
      legalName: org.legalName,
      url: siteUrl,
      logo: org.logo,
      image: org.image,
      email: org.email,
      telephone: org.telephone,
      priceRange: org.priceRange,
      openingHours: org.openingHours,
      foundingDate: org.foundingDate,
      description: org.description,
      address: { "@type": "PostalAddress", ...org.address },
      geo: { "@type": "GeoCoordinates", ...org.geo },
      sameAs: org.sameAs,
      areaServed: ["Addis Ababa", "Ethiopia", "East Africa"].map((name) => ({
        "@type": "Place",
        name,
      })),
      contactPoint: org.telephone.map((telephone, index) => ({
        "@type": "ContactPoint",
        telephone,
        contactType: index === 0 ? "sales" : "customer service",
        areaServed: "ET",
        availableLanguage: ["English", "Amharic"],
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: org.name,
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: route.title,
      description: route.description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": `${canonical}#breadcrumb` },
    },
    { "@id": `${canonical}#breadcrumb`, ...breadcrumbs(path) },
  ];

  if (path === "/") {
    graph.push({
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#localservice`,
      name: org.name,
      url: siteUrl,
      image: org.image,
      email: org.email,
      telephone: org.telephone[0],
      priceRange: org.priceRange,
      openingHours: org.openingHours,
      description: org.description,
      address: { "@type": "PostalAddress", ...org.address },
      geo: { "@type": "GeoCoordinates", ...org.geo },
      areaServed: ["Addis Ababa", "Ethiopia"].map((name) => ({
        "@type": "City",
        name,
      })),
      sameAs: org.sameAs,
      parentOrganization: { "@id": `${siteUrl}/#organization` },
    });
  }

  if (route.faq?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonical}#faq`,
      mainEntity: route.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  if (route.type === "product") {
    graph.push({
      "@type": "SoftwareApplication",
      "@id": `${canonical}#product`,
      name: route.h1,
      description: route.description,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: canonical,
      image: absolute(route.image || "/og-default.jpg"),
      provider: { "@id": `${siteUrl}/#organization` },
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/InStock",
        url: `${siteUrl}/contact`,
      },
    });
  }

  if (route.type === "article") {
    graph.push({
      "@type": "BlogPosting",
      "@id": `${canonical}#article`,
      headline: route.h1,
      description: route.description,
      image: absolute(route.image || "/og-default.jpg"),
      datePublished: route.publishedTime,
      dateModified: route.modifiedTime || route.publishedTime,
      author: {
        "@type": "Organization",
        name: route.author || "BelTech Editorial Team",
        url: siteUrl,
      },
      publisher: { "@id": `${siteUrl}/#organization` },
      mainEntityOfPage: { "@id": `${canonical}#webpage` },
      articleSection: route.section || "ERP & Digital Operations",
      keywords: (route.tags || route.keywords || []).join(", "),
      inLanguage: "en",
    });
  }

  if (path === "/services") {
    const services = route.services || [];
    graph.push({
      "@type": "ItemList",
      "@id": `${canonical}#services`,
      name: "BelTech Solutions services",
      itemListElement: services.map((service, index) => ({
        "@type": "Service",
        position: index + 1,
        name: service.name,
        description: service.description,
        provider: { "@id": `${siteUrl}/#organization` },
        areaServed: "Ethiopia",
        url: absolute(service.url),
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

function bodyHtml(path, route) {
  const navLinks = [
    ["/", "Home"],
    ["/services", "Services"],
    ["/about", "About"],
    ["/solutions", "Projects"],
    ["/industries", "Industries"],
    ["/blog", "Blog"],
    ["/contact", "Contact"],
  ]
    .map(([href, label]) => `<a href="${href}">${label}</a>`)
    .join(" · ");

  const productLinks = [
    ["/products/ethiopian-hrms", "Ethiopian HRMS"],
    ["/products/carecentral", "CareCentral"],
    ["/products/school360", "School360"],
    ["/products/yes-pos", "Yes POS"],
  ]
    .map(([href, label]) => `<a href="${href}">${label}</a>`)
    .join(" · ");

  const sections = (route.sections || [])
    .map((section) => {
      const paragraphs = (section.paragraphs || [])
        .map((p) => `<p>${esc(p)}</p>`)
        .join("");
      const bullets = section.bullets?.length
        ? `<ul>${section.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
        : "";
      return `<section><h2>${esc(section.h2)}</h2>${paragraphs}${bullets}</section>`;
    })
    .join("");

  const faq = route.faq?.length
    ? `<section><h2>Frequently asked questions</h2>${route.faq
        .map(
          (item) =>
            `<h3>${esc(item.q)}</h3><p>${esc(item.a)}</p>`,
        )
        .join("")}</section>`
    : "";

  const breadcrumb = breadcrumbs(path)
    .itemListElement.map((item, index) =>
      index > 0 ? ` / <a href="${absolute(item.item).replace(siteUrl, "") || "/"}">${esc(item.name)}</a>` : `<a href="/">${esc(item.name)}</a>`,
    )
    .join("");

  return `<div id="root"><main class="seo-static" style="max-width:960px;margin:0 auto;padding:110px 20px 60px;font-family:Arial,sans-serif;color:#1f2937;line-height:1.7">
<nav aria-label="Breadcrumb" style="font-size:0.9rem;color:#6b7280">${breadcrumb}</nav>
<nav aria-label="Primary" style="margin:16px 0;padding:12px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb">${navLinks}</nav>
<h1>${esc(route.h1)}</h1>
<p style="font-size:1.1rem;color:#374151">${esc(route.lead || route.description)}</p>
<p><a href="/services">ERP implementation services</a> · <a href="/contact">Request a quotation</a> · <a href="/blog">Read our ERP guides</a></p>
${sections}${faq}
<section><h2>Work with BelTech Solutions</h2><p>Based in Bole Sub-City, Addis Ababa. Call +251 955 935 455 or email beltechsolns@gmail.com to discuss ERP implementation, training or custom software.</p></section>
<nav aria-label="Products" style="margin-top:24px;padding-top:16px;border-top:1px solid #e5e7eb">${productLinks}</nav>
<footer style="margin-top:24px;font-size:0.9rem;color:#6b7280"><p>© ${new Date().getFullYear()} BelTech Solutions. ERP implementation, automation and custom software in Ethiopia and Africa.</p></footer>
</main></div>`;
}

function setMeta(html, attr, key, content) {
  if (content === undefined || content === null || content === "") return html;
  const meta = `<meta ${attr}="${key}" content="${esc(content)}" />`;
  const pattern = new RegExp(`<meta\\s+${attr}="${key}"[^>]*\\/?>`);
  if (pattern.test(html)) return html.replace(pattern, meta);
  return html.replace("<head>", `<head>\n    ${meta}`);
}

function setLink(html, rel, href) {
  const link = `<link rel="${rel}" href="${esc(href)}" />`;
  const pattern = new RegExp(`<link\\s+rel="${rel}"[^>]*\\/?>`);
  if (pattern.test(html)) return html.replace(pattern, link);
  return html.replace("<head>", `<head>\n    ${link}`);
}

function buildHtml(path, route) {
  let html = template;
  const canonical = absolute(path);
  const image = absolute(route.image || "/og-default.jpg");
  const imageAlt = route.imageAlt || route.h1 || route.title;
  const verification = process.env.VITE_GSC_VERIFICATION
    ? `<meta name="google-site-verification" content="${esc(process.env.VITE_GSC_VERIFICATION)}" />`
    : "";

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`);
  html = setMeta(html, "name", "description", route.description);
  html = setMeta(html, "name", "keywords", (route.keywords || []).join(", "));
  html = setMeta(html, "name", "author", route.author || "BelTech Solutions");
  html = setMeta(
    html,
    "name",
    "robots",
    "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  );
  html = setLink(html, "canonical", canonical);

  html = setMeta(html, "property", "og:type", route.type || "website");
  html = setMeta(html, "property", "og:site_name", "BelTech Solutions");
  html = setMeta(html, "property", "og:locale", "en_US");
  html = setMeta(html, "property", "og:title", route.title);
  html = setMeta(html, "property", "og:description", route.description);
  html = setMeta(html, "property", "og:url", canonical);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "property", "og:image:alt", imageAlt);
  html = setMeta(html, "property", "og:image:width", String(route.imageWidth || 1280));
  html = setMeta(html, "property", "og:image:height", String(route.imageHeight || 720));

  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  if (process.env.VITE_TWITTER_SITE) {
    html = setMeta(html, "name", "twitter:site", process.env.VITE_TWITTER_SITE);
  }
  html = setMeta(html, "name", "twitter:title", route.title);
  html = setMeta(html, "name", "twitter:description", route.description);
  html = setMeta(html, "name", "twitter:image", image);
  html = setMeta(html, "name", "twitter:image:alt", imageAlt);

  if (route.type === "article") {
    html = setMeta(html, "property", "article:published_time", route.publishedTime);
    html = setMeta(html, "property", "article:modified_time", route.modifiedTime || route.publishedTime);
    html = setMeta(html, "property", "article:author", route.author || "BelTech Editorial Team");
    html = setMeta(html, "property", "article:section", route.section || "ERP & Digital Operations");
    html = setMeta(html, "property", "article:tag", (route.tags || route.keywords || []).join(", "));
  }

  // Match tagged scripts and already-prerendered roots too, so this script is
  // safe to rerun without a fresh Vite build.
  html = html.replace(
    /<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/,
    `<script type="application/ld+json" data-beltech-jsonld="true">${JSON.stringify(jsonLd(path, route)).replace(/</g, "\\u003c")}</script>`,
  );
  html = html.replace(/<div id="root"[^>]*>[\s\S]*?<\/div>/, bodyHtml(path, route));

  if (verification) {
    html = html.replace(/(<meta charset="UTF-8" \/>)/, `$1\n    ${verification}`);
  }
  return html;
}

function buildNotFoundHtml() {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>Page not found | BelTech Solutions</title>`);
  html = setMeta(html, "name", "description", "The BelTech Solutions page you requested could not be found.");
  html = setMeta(html, "name", "robots", "noindex, nofollow");
  html = setLink(html, "canonical", siteUrl);
  html = html.replace(
    /<div id="root"><\/div>/,
    `<div id="root"><main style="max-width:720px;margin:0 auto;padding:120px 20px 80px;font-family:Arial,sans-serif"><h1>Page not found</h1><p>The page you requested does not exist.</p><p><a href="/">Return to the BelTech Solutions homepage</a> · <a href="/contact">Contact us</a></p></main></div>`,
  );
  return html;
}

function sitemapXml(routes) {
  const urls = Object.entries(routes)
    .map(([path, route]) => {
      const priority =
        path === "/" ? "1.0" : path.split("/").length === 2 ? "0.8" : "0.6";
      const changefreq = route.changefreq || (path.startsWith("/blog/") ? "monthly" : "weekly");
      return `  <url>\n    <loc>${esc(sitePath(path))}</loc>\n    <lastmod>${esc(route.lastmod || "2026-11-29")}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadDynamicRoutes() {
  const extra = {};

  try {
    const payload = await fetchJson(`${apiBase}/insights?full=1`);
    const insights =
      payload?.data?.insights || payload?.insights || payload?.data || [];
    if (Array.isArray(insights)) {
      for (const insight of insights) {
        const id = insight.id || insight._id || slugify(insight.title);
        const path = `/blog/${id}`;
        if (!id || data.routes[path] || extra[path]) continue;
        extra[path] = {
          title: `${insight.title} | BelTech Solutions`,
          description: clip(insight.description || insight.detail || "BelTech Solutions insight."),
          h1: insight.title,
          lead: insight.description || "A practical guide from the BelTech Solutions team.",
          type: "article",
          image: insight.imageUrl || "/assets/insightpage/blog-intro.jpg",
          imageWidth: 1280,
          imageHeight: 720,
          imageAlt: insight.title,
          publishedTime: insight.date || insight.createdAt,
          modifiedTime: insight.createdAt || insight.date,
          author: "BelTech Editorial Team",
          section: "ERP & Digital Operations",
          tags: [insight.title, "Odoo", "ERPNext", "Ethiopia"],
          keywords: [insight.title, "ERP Ethiopia", "Odoo Ethiopia"],
          lastmod: String(insight.createdAt || "2026-11-29").slice(0, 10),
          sections: [],
          faq: [],
        };
      }
    }
  } catch (error) {
    console.warn(`[prerender] insight API unavailable: ${error.message}`);
  }

  try {
    const payload = await fetchJson(`${apiBase}/products`);
    const products =
      payload?.data?.products || payload?.products || payload?.data || [];
    if (Array.isArray(products)) {
      for (const product of products) {
        const id = product.id || product._id || slugify(product.title);
        const link = slugify(String(product.link || "").replace(/^\/?products\//, ""));
        const path = `/products/${link || id}`;
        if (!id || data.routes[path] || extra[path]) continue;
        extra[path] = {
          title: `${product.title} | BelTech Solutions`,
          description: clip(product.description || product.kicker || "BelTech Solutions product."),
          h1: product.title,
          lead: product.description || product.kicker || "Enterprise software from BelTech Solutions.",
          type: "product",
          image: product.imageUrl || "/assets/homepage/business-operations.jpg",
          imageWidth: 1280,
          imageHeight: 720,
          imageAlt: product.title,
          keywords: [product.title, "BelTech Solutions", "ERP software Ethiopia"],
          lastmod: String(product.createdAt || "2026-11-29").slice(0, 10),
          sections: [],
          faq: [],
        };
      }
    }
  } catch (error) {
    console.warn(`[prerender] product API unavailable: ${error.message}`);
  }

  return extra;
}

const dynamicRoutes = await loadDynamicRoutes();
const allRoutes = { ...data.routes, ...dynamicRoutes };

let count = 0;
for (const [path, route] of Object.entries(allRoutes)) {
  const outputDir = path === "/" ? join(root, "dist") : join(root, "dist", path.replace(/^\//, ""));
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "index.html"), buildHtml(path, route), "utf8");
  count += 1;
}

writeFileSync(join(root, "dist", "404.html"), buildNotFoundHtml(), "utf8");
writeFileSync(join(root, "dist", "sitemap.xml"), sitemapXml(allRoutes), "utf8");
console.log(`[prerender] wrote ${count} route pages, 404.html and sitemap.xml (${Object.keys(dynamicRoutes).length} from API)`);
