import { useEffect } from "react";

const SITE_NAME = "Pixel Bloom";
const SITE_URL = "https://pixelbloomltd.com";
const DEFAULT_TITLE = "Pixel Bloom | Creative Production & Marketing Agency in Accra, Ghana";
const DEFAULT_DESCRIPTION = "Pixel Bloom is a leading creative production and marketing agency in Accra, Ghana. We specialize in brand photography, video production, digital marketing, web design, and strategic brand development for businesses across Africa and beyond.";
const DEFAULT_KEYWORDS = "creative agency Ghana, production company Accra, brand photography Ghana, video production Accra, digital marketing agency Ghana, web design Ghana, marketing agency Accra, Pixel Bloom, creative production Africa, brand strategy Ghana, commercial photography, social media marketing Ghana";
const DEFAULT_IMAGE = "/logo.png";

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
  jsonLd?: Record<string, any> | Record<string, any>[];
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
}: SEOProps) {
  const fullTitle = title || DEFAULT_TITLE;
  const fullImage = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;
  const fullCanonical = canonical ? (canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`) : undefined;

  useEffect(() => {
    document.title = fullTitle;

    const metaTags: Array<{ name?: string; property?: string; content: string }> = [
      { name: "description", content: description },
      { name: "keywords", content: keywords },
      { name: "author", content: author || "Pixel Bloom" },
      { name: "robots", content: noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },

      // Open Graph
      { property: "og:type", content: ogType },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:image", content: fullImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_GH" },

      // Twitter Card
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: fullImage },

      // Geo tags for local SEO (Accra, Ghana)
      { name: "geo.region", content: "GH-AA" },
      { name: "geo.placename", content: "Accra, Ghana" },
      { name: "geo.position", content: "5.6037;-0.1870" },
      { name: "ICBM", content: "5.6037, -0.1870" },
    ];

    // Add article-specific meta tags
    if (ogType === "article") {
      if (publishedTime) metaTags.push({ property: "article:published_time", content: publishedTime });
      if (modifiedTime) metaTags.push({ property: "article:modified_time", content: modifiedTime });
      if (author) metaTags.push({ property: "article:author", content: author });
    }

    // Add canonical URL to OG
    if (fullCanonical) {
      metaTags.push({ property: "og:url", content: fullCanonical });
      metaTags.push({ name: "twitter:url", content: fullCanonical });
    }

    // Apply meta tags
    metaTags.forEach(({ name, property, content }) => {
      if (!content) return;
      const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`;
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        if (name) element.setAttribute("name", name);
        if (property) element.setAttribute("property", property);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    });

    // Canonical link
    if (fullCanonical) {
      let linkElement = document.querySelector('link[rel="canonical"]');
      if (!linkElement) {
        linkElement = document.createElement("link");
        linkElement.setAttribute("rel", "canonical");
        document.head.appendChild(linkElement);
      }
      linkElement.setAttribute("href", fullCanonical);
    }

    // JSON-LD structured data
    if (jsonLd) {
      // Remove old JSON-LD scripts from this component
      document.querySelectorAll('script[data-seo-jsonld]').forEach(el => el.remove());

      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      schemas.forEach((schema, i) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-jsonld", `seo-${i}`);
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    return () => {
      // Cleanup JSON-LD on unmount
      document.querySelectorAll('script[data-seo-jsonld]').forEach(el => el.remove());
    };
  }, [fullTitle, description, keywords, fullImage, ogType, fullCanonical, author, publishedTime, modifiedTime, noindex, jsonLd]);

  return null;
}

// Structured data helpers
export function createOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Pixel Bloom",
    "alternateName": "Pixel Bloom Ltd",
    "url": SITE_URL,
    "logo": `${SITE_URL}/logo.png`,
    "description": DEFAULT_DESCRIPTION,
    "foundingDate": "2020",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Accra",
      "addressRegion": "Greater Accra",
      "addressCountry": "GH"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+233506956992",
      "contactType": "customer service",
      "email": "info@pixelbloomltd.com",
      "availableLanguage": ["English"]
    },
    "sameAs": [
      "https://www.instagram.com/pixelbloomltd",
      "https://www.facebook.com/pixelbloomltd",
      "https://twitter.com/pixelbloomltd",
      "https://www.linkedin.com/company/pixelbloomltd"
    ]
  };
}

export function createLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": "Pixel Bloom",
    "image": `${SITE_URL}/logo.png`,
    "url": SITE_URL,
    "telephone": "+233506956992",
    "email": "info@pixelbloomltd.com",
    "description": "Creative production and marketing agency offering brand photography, video production, digital marketing, web design, and strategic brand development.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Accra",
      "addressLocality": "Accra",
      "addressRegion": "Greater Accra",
      "addressCountry": "GH"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 5.6037,
      "longitude": -0.1870
    },
    "priceRange": "$$",
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00"
    },
    "areaServed": [
      { "@type": "Country", "name": "Ghana" },
      { "@type": "Continent", "name": "Africa" }
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Creative Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": "Brand Photography", "description": "Professional brand and product photography for businesses" }
        },
        {
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": "Video Production", "description": "High-end commercial video production and post-production" }
        },
        {
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": "Digital Marketing", "description": "Data-driven digital marketing strategies and social media management" }
        },
        {
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": "Web Design & Development", "description": "Modern website design and development for businesses" }
        },
        {
          "@type": "Offer",
          "itemOffered": { "@type": "Service", "name": "Brand Strategy", "description": "Strategic brand identity development and creative direction" }
        }
      ]
    }
  };
}

export function createBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": `${SITE_URL}${item.url}`
    }))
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
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": article.title,
    "description": article.description,
    "image": article.image?.startsWith("http") ? article.image : `${SITE_URL}${article.image || "/logo.png"}`,
    "url": `${SITE_URL}${article.url}`,
    "datePublished": article.publishedDate,
    "dateModified": article.modifiedDate || article.publishedDate,
    "author": {
      "@type": "Organization",
      "name": article.author || "Pixel Bloom"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Pixel Bloom",
      "logo": {
        "@type": "ImageObject",
        "url": `${SITE_URL}/logo.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${SITE_URL}${article.url}`
    }
  };
}

export function createFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };
}

export function createServiceSchema(service: {
  name: string;
  description: string;
  url: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": service.name,
    "description": service.description,
    "url": `${SITE_URL}${service.url}`,
    "image": service.image?.startsWith("http") ? service.image : `${SITE_URL}${service.image || "/logo.png"}`,
    "provider": {
      "@type": "Organization",
      "name": "Pixel Bloom",
      "url": SITE_URL
    },
    "areaServed": {
      "@type": "Country",
      "name": "Ghana"
    }
  };
}

export function createWebPageSchema(page: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": page.name,
    "description": page.description,
    "url": `${SITE_URL}${page.url}`,
    "isPartOf": {
      "@type": "WebSite",
      "name": "Pixel Bloom",
      "url": SITE_URL
    }
  };
}

export function createWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Pixel Bloom",
    "alternateName": "Pixel Bloom Ltd",
    "url": SITE_URL,
    "description": DEFAULT_DESCRIPTION,
    "publisher": {
      "@type": "Organization",
      "name": "Pixel Bloom"
    }
  };
}

export { SITE_NAME, SITE_URL, DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS };
