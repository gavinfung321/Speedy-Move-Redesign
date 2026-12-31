import { HomepageContact } from "./homepage-contact";
import { CollectionCategories } from "./collection-categories";
import { groupCollectionEndings } from "@/lib/collection-endings";
import type { ReactNode } from "react";
import { ServiceBreadcrumb, type BreadcrumbTrail } from "@/components/service-breadcrumb";
import { ContactForm } from "@/components/contact-form";
import { HomeClearanceDialog } from "@/components/home-clearance-dialog";
import { SharedSection } from "@/components/shared-sections";
import { applyChineseShared } from "@/lib/home-layout";
import { googleCardMark } from "@/lib/gbp-reviews";
import { site } from "@/lib/site";

const MARKER = /<div data-shared="([\w-]+)"><\/div>/g;

export function ImportedBody({ route, html, variant, language, breadcrumb, collection = false }: { route?: string; collection?: boolean; html: string; variant: "home" | "page"; language?: "en" | "zh"; breadcrumb?: BreadcrumbTrail }) {
  const className = variant === "home" ? "home-copy" : "imported-body";
  const itemMessage = route === "/treadmill-removal/" ? "Hi, I'd like a quote for treadmill removal."
    : route === "/zh/棄置跑步機/" ? "你好，我想查詢上門清走跑步機的收費。"
    : route === "/renovation-waste-disposal/" ? "Hi, I'd like a quote for renovation waste disposal."
    : route === "/zh/清理裝修廢料/" ? "你好，我想查詢上門清走裝修廢料的收費。" : undefined;
  const itemQuoteUrl = itemMessage ? site.whatsapp + "?text=" + encodeURIComponent(itemMessage) : undefined;
  if (itemQuoteUrl) html = html.replaceAll(`href="${site.whatsapp}"`, `href="${itemQuoteUrl}"`);
  const content = route ? html.replace(/<div data-shared="(?:all-kinds(?:-zh)?|furniture-related-items(?:-main)?|discovery-items|(?:appliance|specialist|washer|ac)-items-zh|yard-items|bath-items(?:-zh)?)"><\/div>/g, '<div data-shared="collection-categories"></div>') : html;
  const parts = applyChineseShared(content).replaceAll("<!--google-g-->", googleCardMark).replaceAll("\u00a0", " ").split(MARKER);
  const nodes: ReactNode[] = [];

  for (let index = 0; index < parts.length; index += 1) {
    if (index % 2 === 1) {
      const name = parts[index];
      if (name === "item-contact" || name === "appliance-contact" || name === "clearance-contact" || name === "junk-contact") {
        nodes.push(<HomepageContact item={name === "item-contact"} itemQuoteUrl={itemQuoteUrl} appliance={name === "appliance-contact"} key={name} zh={language !== "en"} junk={name === "junk-contact"} clearance />);
        continue;
      }
      if (route && name === "collection-categories") {
        nodes.push(<CollectionCategories key={index} route={route} />);
        continue;
      }
      if (name === "service-breadcrumb" && breadcrumb) {
        nodes.push(<ServiceBreadcrumb key={index} trail={breadcrumb} />);
        continue;
      }
      if (name === "contact-form" || name === "contact-form-zh") {
        nodes.push(
          <div key={name + index} className={className}>
            <ContactForm language={name === "contact-form-zh" ? "zh" : "en"} />
          </div>,
        );
        continue;
      }
      nodes.push(<SharedSection key={name + index} name={name} className={className} />);
      continue;
    }
    if (!parts[index].trim()) continue;
    nodes.push(<div key={index} className={className} dangerouslySetInnerHTML={{ __html: collection ? groupCollectionEndings(parts[index]) : parts[index] }} />);
    if (parts[index].includes('class="home-clearance-film"')) {
      nodes.push(<HomeClearanceDialog key={"film" + index} language={language} storage={parts[index].includes('/junk-removal/storage-before.mp4')} />);
    }
  }

  return <div className="imported-stack">{nodes}</div>;
}
