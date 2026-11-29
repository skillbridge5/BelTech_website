import seoContent from "../../scripts/seo-content.json";
import {
  COMPANY,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  type PageSeo,
} from "./config";

type FaqRoute = { faq?: { q: string; a: string }[]; h1?: string };
type ServiceRoute = {
  services?: { name: string; description: string; url: string }[];
};

const routes = seoContent.routes as Record<string, FaqRoute & ServiceRoute>;

export function organizationJsonLd() {
  return {
    "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
    "@id": `${SITE_URL}/#organization`,
    name: COMPANY.legalName,
    legalName: COMPANY.legalName,
    url: SITE_URL,
    logo: COMPANY.logo,
    image: COMPANY.image,
    email: COMPANY.email,
    telephone: COMPANY.telephone,
    priceRange: COMPANY.priceRange,
    openingHours: COMPANY.openingHours,
    foundingDate: COMPANY.foundingDate,
    description: COMPANY.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.address.streetAddress,
      addressLocality: COMPANY.address.addressLocality,
      addressRegion: COMPANY.address.addressRegion,
      postalCode: COMPANY.address.postalCode,
      addressCountry: COMPANY.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: COMPANY.geo.latitude,
      longitude: COMPANY.geo.longitude,
    },
    areaServed: COMPANY.areaServed.map((name) => ({
      "@type": "Place",
      name,
    })),
    sameAs: [...COMPANY.sameAs],
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: COMPANY.telephone[0],
        contactType: "sales",
        areaServed: "ET",
        availableLanguage: ["English", "Amharic"],
      },
      {
        "@type": "ContactPoint",
        telephone: COMPANY.telephone[1],
        contactType: "customer service",
        areaServed: "ET",
        availableLanguage: ["English", "Amharic"],
      },
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en",
  };
}

export function professionalServiceJsonLd() {
  return {
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#localservice`,
    name: COMPANY.legalName,
    url: SITE_URL,
    image: COMPANY.image,
    email: COMPANY.email,
    telephone: COMPANY.telephone[0],
    priceRange: COMPANY.priceRange,
    openingHours: COMPANY.openingHours,
    description: COMPANY.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.address.streetAddress,
      addressLocality: COMPANY.address.addressLocality,
      addressRegion: COMPANY.address.addressRegion,
      postalCode: COMPANY.address.postalCode,
      addressCountry: COMPANY.address.addressCountry,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: COMPANY.geo.latitude,
      longitude: COMPANY.geo.longitude,
    },
    areaServed: [
      { "@type": "City", name: "Addis Ababa" },
      { "@type": "Country", name: "Ethiopia" },
    ],
    sameAs: [...COMPANY.sameAs],
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
  };
}

const BREADCRUMB_LABELS: Record<string, string> = {
  about: "About",
  services: "Services",
  solutions: "Projects",
  industries: "Industries",
  blog: "Blog",
  contact: "Contact",
  projects: "Projects",
  products: "Products",
};

export function breadcrumbJsonLd(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
  ];

  let cumulative = "";
  parts.forEach((part, index) => {
    cumulative += `/${part}`;
    items.push({
      "@type": "ListItem",
      position: index + 2,
      name:
        routes[cumulative]?.h1 ||
        BREADCRUMB_LABELS[part] ||
        part.replace(/-/g, " "),
      item: absoluteUrl(cumulative),
    });
  });

  return {
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}

export function servicePageJsonLd() {
  const services = routes["/services"]?.services || [];
  return {
    "@type": "ItemList",
    name: "BelTech Solutions Services",
    itemListElement: services.map((service, index) => ({
      "@type": "Service",
      position: index + 1,
      name: service.name,
      description: service.description,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: "Ethiopia",
      url: absoluteUrl(service.url),
    })),
  };
}

export function softwareProductJsonLd(page: PageSeo) {
  return {
    "@type": "SoftwareApplication",
    name: page.title.split("|")[0].trim(),
    description: page.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: absoluteUrl(page.path),
    image: page.image ? absoluteUrl(page.image) : DEFAULT_OG_IMAGE,
    provider: { "@id": `${SITE_URL}/#organization` },
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      url: absoluteUrl("/contact"),
    },
  };
}

export function articleJsonLd(pathname: string, page: PageSeo) {
  const canonical = absoluteUrl(page.path || pathname);
  return {
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    headline: page.title.split("|")[0].trim(),
    description: page.description,
    image: page.image ? absoluteUrl(page.image) : DEFAULT_OG_IMAGE,
    datePublished: page.publishedTime,
    dateModified: page.modifiedTime || page.publishedTime,
    author: {
      "@type": "Organization",
      name: page.author || SITE_NAME,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: { "@id": `${canonical}#webpage` },
    articleSection: page.section,
    keywords: page.tags?.join(", "),
    inLanguage: "en",
  };
}

export function faqJsonLd(pathname: string) {
  const faq = routes[pathname]?.faq;
  if (!faq?.length) return null;
  const canonical = absoluteUrl(pathname);
  return {
    "@type": "FAQPage",
    "@id": `${canonical}#faq`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function buildJsonLdGraph(pathname: string, page: PageSeo) {
  const canonical = absoluteUrl(page.path || pathname);
  const graph: Record<string, unknown>[] = [
    organizationJsonLd(),
    websiteJsonLd(),
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: page.title,
      description: page.description,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      breadcrumb: { "@id": `${canonical}#breadcrumb` },
    },
    {
      "@id": `${canonical}#breadcrumb`,
      ...breadcrumbJsonLd(page.path || pathname),
    },
  ];

  if (pathname === "/" || pathname === "/contact") {
    graph.push(professionalServiceJsonLd());
  }

  if (pathname === "/services") {
    graph.push(servicePageJsonLd());
  }

  const faq = faqJsonLd(pathname);
  if (faq) graph.push(faq);

  if (page.type === "article") {
    graph.push(articleJsonLd(pathname, page));
  }

  if (pathname.startsWith("/products/")) {
    graph.push(softwareProductJsonLd(page));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
