import type { PageRecord } from "@/lib/pages";
import { site } from "@/lib/site";
import { demolitionFaqEntities } from "@/lib/demolition-layout";
import blogCovers from "@/content/blog-covers.json";

const covers = blogCovers as Record<string, string>;

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

function provider() {
  return {
    "@type": "MovingCompany",
    name: site.name,
    url: site.url,
    telephone: site.phoneTel,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Room N, 9/F, Kwun Tong Industrial Centre, 460 Kwun Tong Road",
      addressLocality: "Kowloon",
      addressRegion: "Hong Kong",
      addressCountry: "HK",
    },
    areaServed: "Hong Kong",
  };
}

/** Service + FAQPage graph for demolition pages (visible copy only). */
export function demolitionJsonLd(page: PageRecord, body: string) {
  const faqs = demolitionFaqEntities(body);
  const name = decodeEntities(page.title);
  const description = decodeEntities(page.description || "");
  const image = covers[page.path];
  const serviceType = page.language === "zh" ? "清拆還原" : "Demolition and restoration";

  const service: Record<string, unknown> = {
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(page.path),
    serviceType,
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Hong Kong",
    },
    provider: provider(),
  };
  if (image) {
    service.image = image.startsWith("http") ? image : absoluteUrl(image);
  }

  const graph: Record<string, unknown>[] = [service];
  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
