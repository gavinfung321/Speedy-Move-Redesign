import type { PageRecord } from "@/lib/pages";
import { generalFaqQuestions } from "@/lib/company-layout";
import { businessSchema, site, websiteId } from "@/lib/site";
import posts from "@/content/blog-posts.json";
import pairs from "@/content/language-pairs.json";

function serviceName(page: PageRecord) {
  const isOffice = page.path === "/moving/office-relocation/" || page.path === "/zh/辦公室搬遷/";
  const movingPage = page.path === "/moving/" || page.path === "/zh/搬屋/";
  const isResidential = page.path === "/moving/residential-moving/" || page.path === "/zh/住宅搬屋/";
  const localMovingName = page.path === "/moving/warehouse-moving/" ? "Warehouse Moving in Hong Kong"
    : page.path === "/moving/village-house-moving/" ? "Village House and Villa Moving in Hong Kong"
    : page.path === "/zh/倉庫搬運/" ? "香港倉庫搬運及物流服務"
    : page.path === "/zh/搬別墅村屋/" ? "香港村屋及別墅搬屋服務" : undefined;
  if (localMovingName) return localMovingName;
  const zh = page.language === "zh";
  if (isResidential) return zh ? "香港住宅搬屋服務" : "Residential Moving in Hong Kong";
  if (isOffice) return zh ? "香港辦公室搬遷服務" : "Office Relocation in Hong Kong";
  if (movingPage) return zh ? "香港搬屋服務" : "Moving Services in Hong Kong";
  if (page.path === "/furniture-disposal/" || page.path === "/zh/棄置傢俬/")
    return zh ? "棄置傢俬服務" : "Furniture Disposal in Hong Kong";
  return page.title.replaceAll("&amp;", "&");
}

const pageTypes: Record<string, string> = {
  "/faq/": "FAQPage",
  "/contact/": "ContactPage", "/our-story/": "AboutPage",
  "/locations/": "CollectionPage", "/blog/": "CollectionPage",
  "/demolition-projects/": "CollectionPage",
};

export function PageSchema({page, source}: {page: PageRecord; source: string}) {
  if (page.template === "homepage") return null;
  const title = page.title.replaceAll("&amp;", "&");
  const zh = page.language === "zh";
  const key = zh ? (pairs as Record<string,string>)[page.path] : page.path;
  const url = new URL(page.path, site.url).href;
  const inLanguage = zh ? "zh-HK" : "en-HK";
  const article = page.template === "article";
  const service = ["core-service", "item-service", "moving"].includes(page.template) || key === "/donation/";
  const graph: Record<string, unknown>[] = [{
    "@type": pageTypes[key] || "WebPage", "@id": url + "#page", url, name: title,
    inLanguage, isPartOf: { "@id": websiteId },
    ...(key === "/faq/" ? {mainEntity: generalFaqQuestions(source)} : {}),
    ...(service || article ? {mainEntity: {"@id": url + (article ? "#article" : "#service")}} : {}),
  }];

  // Preserve the original editorial category anchors and summaries.
  const embedded = article && source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const old: Record<string,unknown>[] = embedded ? JSON.parse(embedded[1])["@graph"] ?? [] : [];
  const trail = old.find(n => n["@type"] === "BreadcrumbList");
  if (trail) graph.push(trail);
  else if (!page.parentPath && page.template !== "demolition" && !["/demolition-faq/", "/demolition-projects/"].includes(key)) {
    const steps = [zh ? ["首頁", "/zh/首頁/"] : ["Home", "/"]];
    if (article) steps.push(zh ? ["網誌", "/zh/網誌/"] : ["Blog", "/blog/"]);
    if (page.template === "location") steps.push(zh ? ["服務地區", "/zh/服務地區/"] : ["Locations", "/locations/"]);
    steps.push([title, page.path]);
    graph.push({"@type":"BreadcrumbList", itemListElement: steps.map(([name,path], i) => ({
      "@type":"ListItem", position:i+1, name, item:new URL(path,site.url).href,
    }))});
  }
  if (article) {
    const post = posts.find(p => p.path === page.path);
    graph.push({
      ...old.find(n => n["@type"] === "BlogPosting"),
      "@type":"BlogPosting", "@id":url+"#article", headline:title,
      description:page.description, mainEntityOfPage:url, inLanguage,
      image: page.socialImage && new URL(page.socialImage,site.url).href,
      author:businessSchema, publisher:{"@id":businessSchema["@id"]}, datePublished:post?.date,
    });
  }
  if (service) graph.push({
    "@type":"Service", "@id":url+"#service", name:serviceName(page), url,
    serviceType:title, provider:businessSchema, areaServed:{"@type":"AdministrativeArea",name:"Hong Kong"},
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:
    JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c")
  }} />;
}
