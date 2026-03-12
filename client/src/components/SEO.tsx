import { useEffect } from "react";

export const SITE_NAME = "Pixel Bloom";
export const SITE_URL = "https://www.pixelbloomltd.com";
export const DEFAULT_TITLE = "Pixel Bloom | #1 Creative Production & Marketing Agency in Ghana";
export const DEFAULT_DESCRIPTION =
  "Pixel Bloom is Ghana's leading creative production and marketing agency in Accra. We deliver award-winning brand photography, cinematic video production, digital marketing, web design, and strategic brand development for businesses across West Africa and beyond. Be Different.";
export const DEFAULT_KEYWORDS =
  "creative agency Ghana, production company Accra, brand photography Ghana, video production Accra, digital marketing agency Ghana, web design Ghana, marketing agency Accra, Pixel Bloom, creative production Africa, brand strategy Ghana, commercial photography Ghana, social media marketing Ghana, photography studio Accra, video production company Ghana, branding agency West Africa, content creation Ghana, advertising agency Accra, product photography Ghana, corporate photography Ghana, music production Ghana";
export const DEFAULT_IMAGE = `${SITE_URL}/logo.png`;

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
  canonical?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  twitterHandle?: string;
}

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  ogImage = DEFAULT_IMAGE,
  ogType = "website",
  canonical,
  author,
  publishedTime,
  modifiedTime,
  noindex = false,
  jsonLd,
  twitterHandle = "@pixelbloomltd",
}: SEOProps) {
  const fullTitle = title
    ? title.includes("Pixel Bloom")
      ? title
      : `${title} | Pixel Bloom`
    : DEFAULT_TITLE;
  const fullImage = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;
  const fullCanonical = canonical
    ? canonical.startsWith("http")
      ? canonical
      : `${SITE_URL}${canonical}`
    : undefined;

  useEffect(() => {
    document.title = fullTitle;

    const metaTags: Array<{ name?: string; property?: string; content: string }> = [
      { name: "description", content: description },
      { name: "keywords", content: keywords },
      { name: "author", content: author || "Pixel Bloom" },
      {
        name: "robots",
        content: noindex
          ? "noindex, nofollow"
          : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "googlebot", content: noindex ? "noindex, nofollow" : "index, follow" },

      // Open Graph
      { property: "og:type", content: ogType },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:image", content: fullImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: fullTitle },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_GH" },

      // Twitter Card
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: twitterHandle },
      { name: "twitter:creator", content: twitterHandle },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: fullImage },
      { name: "twitter:image:alt", content: fullTitle },

      // Geo tags for local SEO (Accra, Ghana)
      { name: "geo.region", content: "GH-AA" },
      { name: "geo.placename", content: "Accra, Greater Accra, Ghana" },
      { name: "geo.position", content: "5.6037;-0.1870" },
      { name: "ICBM", content: "5.6037, -0.1870" },

      // Additional SEO signals
      { name: "rating", content: "general" },
      { name: "revisit-after", content: "7 days" },
      { name: "language", content: "English" },
      { name: "copyright", content: `© ${new Date().getFullYear()} Pixel Bloom Ltd. All rights reserved.` },
    ];

    // Article-specific meta tags
    if (ogType === "article") {
      if (publishedTime) metaTags.push({ property: "article:published_time", content: publishedTime });
      if (modifiedTime) metaTags.push({ property: "article:modified_time", content: modifiedTime });
      if (author) metaTags.push({ property: "article:author", content: author });
      metaTags.push({ property: "article:publisher", content: "https://www.facebook.com/pixelbloomltd" });
      metaTags.push({ property: "article:section", content: "Marketing & Creative Production" });
    }

    // Canonical URL
    if (fullCanonical) {
      metaTags.push({ property: "og:url", content: fullCanonical });
      metaTags.push({ name: "twitter:url", content: fullCanonical });
    }

    // Apply meta tags
    metaTags.forEach(({ name, property, content }) => {
      if (!content) return;
      const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
      let element = document.querySelector(selector) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement("meta");
        if (name) element.setAttribute("name", name);
        if (property) element.setAttribute("property", property);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    });

    // Canonical link element
    if (fullCanonical) {
      let linkElement = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!linkElement) {
        linkElement = document.createElement("link");
        linkElement.setAttribute("rel", "canonical");
        document.head.appendChild(linkElement);
      }
      linkElement.setAttribute("href", fullCanonical);
    }

    // JSON-LD structured data
    if (jsonLd) {
      document.querySelectorAll("script[data-seo-jsonld]").forEach((el) => el.remove());
      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      schemas.forEach((schema, i) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-jsonld", `seo-${i}`);
        script.textContent = JSON.stringify(schema, null, 0);
        document.head.appendChild(script);
      });
    }

    return () => {
      document.querySelectorAll("script[data-seo-jsonld]").forEach((el) => el.remove());
    };
  }, [fullTitle, description, keywords, fullImage, ogType, fullCanonical, author, publishedTime, modifiedTime, noindex, jsonLd, twitterHandle]);

  return null;
}

// ─── Structured Data Helpers ─────────────────────────────────────────────────

export function createOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Pixel Bloom",
    legalName: "Pixel Bloom Ltd",
    alternateName: ["Pixel Bloom Ghana", "Pixel Bloom Ltd", "PixelBloom"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    image: `${SITE_URL}/logo.png`,
    description: DEFAULT_DESCRIPTION,
    slogan: "Be Different.",
    foundingDate: "2023",
    foundingLocation: {
      "@type": "Place",
      name: "Accra, Ghana",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Accra",
      addressRegion: "Greater Accra",
      addressCountry: "GH",
      postalCode: "GA-000",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+233506956992",
        contactType: "customer service",
        email: "info@pixelbloomltd.com",
        availableLanguage: ["English"],
        areaServed: ["GH", "West Africa"],
      },
      {
        "@type": "ContactPoint",
        telephone: "+233506956992",
        contactType: "sales",
        email: "info@pixelbloomltd.com",
        availableLanguage: ["English"],
      },
    ],
    sameAs: [
      "https://www.instagram.com/pixelbloomltd",
      "https://www.facebook.com/pixelbloomltd",
      "https://twitter.com/pixelbloomltd",
      "https://www.linkedin.com/company/pixelbloomltd",
      "https://www.tiktok.com/@pixelbloomltd",
    ],
    knowsAbout: [
      "Brand Photography",
      "Product Photography",
      "Commercial Photography",
      "Video Production",
      "Digital Marketing",
      "Social Media Marketing",
      "Web Design",
      "Brand Strategy",
      "Content Creation",
      "Music Production",
      "Logo Design",
      "Creative Direction",
    ],
    numberOfEmployees: {
      "@type": "QuantitativeValue",
      minValue: 5,
      maxValue: 20,
    },
    areaServed: [
      { "@type": "Country", name: "Ghana" },
      { "@type": "AdministrativeArea", name: "West Africa" },
      { "@type": "Continent", name: "Africa" },
    ],
  };
}

export function createLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService", "CreativeWork"],
    "@id": `${SITE_URL}/#localbusiness`,
    name: "Pixel Bloom",
    image: [
      `${SITE_URL}/logo.png`,
    ],
    url: SITE_URL,
    telephone: "+233506956992",
    email: "info@pixelbloomltd.com",
    description:
      "Ghana's leading creative production and marketing agency. Specializing in brand photography, video production, digital marketing, web design, and brand strategy in Accra, Ghana.",
    slogan: "Be Different.",
    priceRange: "$$",
    currenciesAccepted: "GHS, USD",
    paymentAccepted: "Cash, Bank Transfer, Mobile Money",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Accra",
      addressLocality: "Accra",
      addressRegion: "Greater Accra",
      addressCountry: "GH",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 5.6037,
      longitude: -0.187,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday"],
        opens: "10:00",
        closes: "14:00",
      },
    ],
    areaServed: [
      { "@type": "Country", name: "Ghana" },
      { "@type": "AdministrativeArea", name: "West Africa" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Creative & Marketing Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Brand Photography",
            description: "Professional brand and product photography for businesses in Ghana and West Africa",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Video Production",
            description: "High-end commercial video production, corporate films, and post-production services",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Digital Marketing",
            description: "Data-driven digital marketing strategies, social media management, and paid advertising",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Web Design & Development",
            description: "Modern, conversion-focused website design and development for businesses",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Brand Strategy",
            description: "Strategic brand identity development, creative direction, and the BLOOM Framework",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Music Production",
            description: "Professional music recording, mixing, and mastering in our state-of-the-art studio",
          },
        },
      ],
    },
    sameAs: [
      "https://www.instagram.com/pixelbloomltd",
      "https://www.facebook.com/pixelbloomltd",
      "https://twitter.com/pixelbloomltd",
      "https://www.linkedin.com/company/pixelbloomltd",
    ],
  };
}

export function createWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Pixel Bloom",
    alternateName: "Pixel Bloom Ltd",
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pixel Bloom",
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/work?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-GH",
  };
}

export function createBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function createArticleSchema(article: {
  title: string;
  description: string;
  image?: string;
  url: string;
  publishedDate?: string;
  modifiedDate?: string;
  author?: string;
  tags?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: {
      "@type": "ImageObject",
      url: article.image?.startsWith("http") ? article.image : `${SITE_URL}${article.image || "/logo.png"}`,
      width: 1200,
      height: 630,
    },
    url: article.url.startsWith("http") ? article.url : `${SITE_URL}${article.url}`,
    datePublished: article.publishedDate,
    dateModified: article.modifiedDate || article.publishedDate,
    author: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: article.author || "Pixel Bloom",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pixel Bloom",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": article.url.startsWith("http") ? article.url : `${SITE_URL}${article.url}`,
    },
    keywords: article.tags?.join(", "),
    articleSection: "Marketing & Creative Production",
    inLanguage: "en-GH",
  };
}

export function createFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function createServiceSchema(service: {
  name: string;
  description: string;
  url: string;
  image?: string;
  price?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: service.url.startsWith("http") ? service.url : `${SITE_URL}${service.url}`,
    image: service.image?.startsWith("http") ? service.image : `${SITE_URL}${service.image || "/logo.png"}`,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pixel Bloom",
      url: SITE_URL,
    },
    areaServed: [
      { "@type": "Country", name: "Ghana" },
      { "@type": "AdministrativeArea", name: "West Africa" },
    ],
    offers: service.price
      ? {
          "@type": "Offer",
          price: service.price,
          priceCurrency: "GHS",
          availability: "https://schema.org/InStock",
        }
      : undefined,
  };
}

export function createWebPageSchema(page: { name: string; description: string; url: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": page.url.startsWith("http") ? page.url : `${SITE_URL}${page.url}`,
    name: page.name,
    description: page.description,
    url: page.url.startsWith("http") ? page.url : `${SITE_URL}${page.url}`,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Pixel Bloom",
      url: SITE_URL,
    },
    inLanguage: "en-GH",
  };
}

export function createPersonSchema(person: {
  name: string;
  jobTitle: string;
  description?: string;
  image?: string;
  url?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    jobTitle: person.jobTitle,
    description: person.description,
    image: person.image,
    url: person.url || SITE_URL,
    worksFor: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pixel Bloom",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Accra",
      addressCountry: "GH",
    },
  };
}

export function createImageObjectSchema(image: {
  url: string;
  caption?: string;
  width?: number;
  height?: number;
  author?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    url: image.url,
    caption: image.caption,
    width: image.width,
    height: image.height,
    author: {
      "@type": "Organization",
      name: image.author || "Pixel Bloom",
    },
    copyrightHolder: {
      "@type": "Organization",
      name: "Pixel Bloom",
    },
  };
}

export function createCreativeWorkSchema(work: {
  name: string;
  description: string;
  image?: string;
  url: string;
  dateCreated?: string;
  genre?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: work.name,
    description: work.description,
    image: work.image,
    url: work.url.startsWith("http") ? work.url : `${SITE_URL}${work.url}`,
    dateCreated: work.dateCreated,
    genre: work.genre || "Commercial Photography",
    creator: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Pixel Bloom",
    },
    copyrightHolder: {
      "@type": "Organization",
      name: "Pixel Bloom",
    },
    inLanguage: "en-GH",
  };
}
