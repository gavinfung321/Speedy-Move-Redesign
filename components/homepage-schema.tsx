import { site } from "@/lib/site";

export function HomepageSchema({ image, includeWebsite = false }: { image?: string; includeWebsite?: boolean }) {
  const url = new URL("/", site.url).href;
  const business = {
    "@type": "MovingCompany",
    "@id": url + "#business",
    name: site.name,
    url,
    image: image && new URL(image, url).href,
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
  const website = {
    "@type": "WebSite",
    "@id": url + "#website",
    name: site.name,
    url,
    publisher: { "@id": business["@id"] },
  };
  const schema = { "@context": "https://schema.org", "@graph": includeWebsite ? [business, website] : [business] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />;
}
