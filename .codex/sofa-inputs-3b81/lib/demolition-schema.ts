import type { PageRecord } from "@/lib/pages";
import { site, businessSchema } from "@/lib/site";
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

/** Service + FAQPage graph for demolition pages (visible copy only). */
export function demolitionJsonLd(page: PageRecord, body: string) {
  const faqs = demolitionFaqEntities(body);
  const serviceLabel = page.path === "/demolition-and-restoration/" ? "Demolition and reinstatement"
    : page.path === "/zh/清拆服務/" ? "清拆及還原工程"
    : page.path === "/unauthorized-structure-demolition/" ? "Unauthorised Building Works Removal"
    : page.path === "/zh/清拆僭建物/" ? "僭建物清拆及還原工程"
    : page.path === "/restaurant-demolition/" ? "Restaurant Demolition and Reinstatement"
    : page.path === "/zh/餐廳清拆/" ? "餐廳清拆及食肆還原工程"
    : page.path === "/office-demolition/" ? "Office Demolition and Reinstatement"
    : page.path === "/zh/辦公室清拆/" ? "辦公室清拆及寫字樓還原工程"
    : page.path === "/shop-demolition/" ? "Shop Demolition and Reinstatement"
    : page.path === "/zh/商舖清拆/" ? "商舖清拆及還原工程"
    : page.path === "/public-housing-demolition/" ? "Public Housing Reinstatement and Demolition"
    : page.path === "/zh/公屋清拆/" ? "公屋還原及清拆服務" : undefined;
  const name = serviceLabel ?? decodeEntities(page.title);
  const zh = page.language === "zh";
  const description = zh ? "Speedy Move 提供清拆及還原工程報價及協調服務。"
    : "Speedy Move provides quotations and coordination for demolition and reinstatement projects.";
  const image = covers[page.path];
  const serviceType = serviceLabel ?? (page.language === "zh" ? "清拆還原" : "Demolition and restoration");

  const service: Record<string, unknown> = {
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(page.path),
    serviceType: serviceType + (zh ? "報價及協調" : " quotation and coordination"),
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Hong Kong",
    },
    provider: businessSchema,
  };
  if (image) {
    service.image = image.startsWith("http") ? image : absoluteUrl(image);
  }

  const directory = ["/demolition-prices/", "/zh/清拆價錢/", "/demolition-faq/", "/zh/清拆常見問題/", "/demolition-projects/", "/zh/工程案例/"].includes(page.path);
  const graph: Record<string, unknown>[] = directory ? [] : [service];
  const main = zh ? "/zh/清拆服務/" : "/demolition-and-restoration/";
  const trail = [zh ? ["首頁", "/zh/首頁/"] : ["Home", "/"]];
  if (main !== page.path) trail.push([zh ? "清拆服務" : "Demolition and reinstatement", main]);
  trail.push([name, page.path]);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([label, path], index) => ({
        "@type": "ListItem", position: index + 1, name: label, item: absoluteUrl(path),
      })),
    });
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
