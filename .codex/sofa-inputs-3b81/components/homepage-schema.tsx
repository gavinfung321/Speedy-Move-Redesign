import { site, businessSchema, websiteId } from "@/lib/site";

export function HomepageSchema({ includeWebsite = false }: { includeWebsite?: boolean }) {
  const url = new URL("/", site.url).href;
  const business = {
    ...businessSchema,
    "@type": ["LocalBusiness", "Organization"],
    description: includeWebsite
      ? "Speedy Move provides furniture disposal, junk removal and moving services throughout Hong Kong. We also coordinate residential and commercial demolition and reinstatement projects."
      : "Speedy Move 提供全港棄置傢俬、清理垃圾及搬屋服務，並協調住宅及商業物業的清拆及還原工程。",
  };
  const website = {
    "@type": "WebSite",
    "@id": websiteId,
    name: site.name,
    url,
    publisher: { "@id": business["@id"] },
  };
  const schema = { "@context": "https://schema.org", "@graph": [business, {
    "@type": "WebPage", url: includeWebsite ? url : new URL("/zh/首頁/", url).href,
    inLanguage: includeWebsite ? "en-HK" : "zh-HK", isPartOf: { "@id": websiteId },
    about: { "@id": business["@id"] },
  }, ...(includeWebsite ? [website] : [])] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
