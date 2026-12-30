import type { PageRecord } from "@/lib/pages";
import { site } from "@/lib/site";

export type BreadcrumbTrail = [PageRecord, PageRecord];

export function ServiceBreadcrumb({ trail }: { trail: BreadcrumbTrail }) {
  const [parent, current] = trail;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((page, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: page.title.replaceAll("&amp;", "&"),
      item: site.url + page.path,
    })),
  };

  return (
    <>
      <nav aria-label={current.language === "zh" ? "頁面導覽" : "Breadcrumb"} className="service-breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2">
          <li><a href={parent.path}>{parent.title}</a></li>
          <li aria-current="page"><span aria-hidden="true" className="mr-2">›</span>{current.title}</li>
        </ol>
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
