import type { ReactNode } from "react";
import { ServiceBreadcrumb, type BreadcrumbTrail } from "@/components/service-breadcrumb";
import { ContactForm } from "@/components/contact-form";
import { HomeClearanceDialog } from "@/components/home-clearance-dialog";
import { SharedSection } from "@/components/shared-sections";
import { applyChineseShared } from "@/lib/home-layout";
import { googleCardMark } from "@/lib/gbp-reviews";

const MARKER = /<div data-shared="([\w-]+)"><\/div>/g;

export function ImportedBody({ html, variant, language, breadcrumb }: { html: string; variant: "home" | "page"; language?: "en" | "zh"; breadcrumb?: BreadcrumbTrail }) {
  const className = variant === "home" ? "home-copy" : "imported-body";
  const parts = applyChineseShared(html).replaceAll("<!--google-g-->", googleCardMark).replaceAll("\u00a0", " ").split(MARKER);
  const nodes: ReactNode[] = [];

  for (let index = 0; index < parts.length; index += 1) {
    if (index % 2 === 1) {
      const name = parts[index];
      if (name === "service-breadcrumb" && breadcrumb) {
        nodes.push(<ServiceBreadcrumb key={index} trail={breadcrumb} />);
        continue;
      }
      if (name === "fast-and-easy" || name === "fast-and-easy-zh") continue;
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
    nodes.push(<div key={index} className={className} dangerouslySetInnerHTML={{ __html: parts[index] }} />);
    if (parts[index].includes('class="home-clearance-film"')) {
      nodes.push(<HomeClearanceDialog key={"film" + index} language={language} />);
    }
  }

  return <div className="imported-stack">{nodes}</div>;
}
