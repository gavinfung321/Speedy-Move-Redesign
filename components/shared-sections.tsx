import { homeQuote, junkQuote } from "@/lib/home-quote";
import { HomepageContact } from "./homepage-contact";
import { HomepageFaq } from "./homepage-faq";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const directory = path.join(process.cwd(), "content", "sections");

const FALLBACKS: Record<string, string> = {
  "how-it-works-furniture-zh": "how-it-works-zh",
};

const SECTION_FILES: Record<string, string> = {
  "how-it-works-appliance": "appliance-steps",
  "how-it-works-appliance-zh": "appliance-steps-zh",
  "moving-contact": "contact-info",
  "discovery-items": "all-kinds",
  "discovery-contact": "contact-info",
  "furniture-related-items": "all-kinds",
  "furniture-related-items-main": "all-kinds",
  "how-it-works-collection-zh": "how-it-works-furniture-zh",
};

const COLLECTION_PROCESS = new Set([
  "how-it-works-furniture-main",
  "how-it-works-furniture-main-zh",
  "clearance-steps",
  "clearance-steps-zh",
  "appliance-steps",
  "appliance-steps-zh",
  "how-it-works-appliance",
  "how-it-works-appliance-zh",
  "how-it-works-standard",
  "how-it-works-standard-zh",
  "how-it-works-junk",
  "how-it-works-junk-zh",
  "how-it-works-furniture",
  "how-it-works-furniture-zh",
  "how-it-works-collection-zh",
]);

function sectionHtml(name: string): string {
  const primary = path.join(directory, `${name}.html`);
  const fallbackName = FALLBACKS[name];
  const fallback = fallbackName ? path.join(directory, `${fallbackName}.html`) : "";
  const file = existsSync(primary) ? primary : fallback && existsSync(fallback) ? fallback : "";
  if (!file) {
    console.error(`[shared-sections] Missing content/sections/${name}.html`);
    return "";
  }
  return readFileSync(file, "utf8").replaceAll("\u00a0", " ");
}

function layoutName(name: string): string {
  const stripped = name
    .replace(/^district-copy-(?:\d+-)?/, "")
    .replace(/^(?:tuen-mun|sha-tin|kwun-tong|wong-tai-sin|sai-kung|yuen-long|sham-shui-po|tsuen-wan|tai-po)-/, "");
  if (
    stripped === "how-it-works-furniture-main" ||
    stripped === "clearance-steps" ||
    stripped === "appliance-steps" ||
    stripped === "how-it-works-appliance"
  ) {
    return "how-it-works-furniture";
  }
  if (
    stripped === "how-it-works-furniture-main-zh" ||
    stripped === "clearance-steps-zh" ||
    stripped === "appliance-steps-zh" ||
    stripped === "how-it-works-appliance-zh"
  ) {
    return "how-it-works-furniture-zh";
  }
  if (stripped === "how-it-works-standard") return "how-it-works";
  if (stripped === "how-it-works-standard-zh") return "how-it-works-collection-zh";
  if (stripped === "moving-contact" || stripped === "discovery-contact") return "contact-info";
  if (stripped === "discovery-items") return "all-kinds";
  if (stripped === "furniture-related-items-main") return "furniture-related-items";
  return stripped;
}

function sharedAttr(name: string, furnitureItems: boolean): string {
  if (name.startsWith("clearance-steps")) return name.replace("clearance-steps", "how-it-works-furniture-main");
  if (name === "junk-service-areas") return "near-you";
  if (name.startsWith("junk-faq")) return "faq";
  if (name === "junk-guides" || name.startsWith("homepage-guides")) return "blog-teaser";
  if (furnitureItems || name.startsWith("homepage-items-accordion")) return "all-kinds";
  if (name === "how-it-works-furniture" || name === "how-it-works-junk") return "how-it-works";
  return name.replace(/^how-it-works-home/, "how-it-works");
}

export function SharedSection({ name, className }: { name: string; className: string }) {
  if (name === "homepage-contact" || name === "homepage-contact-zh") {
    return <HomepageContact zh={name.endsWith("-zh")} />;
  }
  if (name === "homepage-faq" || name === "homepage-faq-zh") {
    return <HomepageFaq zh={name.endsWith("-zh")} className={className} />;
  }
  if (name === "homepage-donation" || name === "homepage-donation-zh") {
    const zh = name.endsWith("-zh");
    return (
      <section className={`${className} home-donate homepage-donation`} data-section="donate">
        <div className="split-photo">
          <img src="/wp-content/uploads/furniture-donation-1536x1024.png" width="1536" height="1024" loading="lazy" alt="" />
        </div>
        <div>
          <h2>{zh ? "舊傢俬捐贈安排" : "Furniture Donation Options"}</h2>
          <p>{zh ? <>可自行聯絡慈善機構或捐贈平台，提供傢俬相片、尺寸及<span className="whitespace-nowrap">損壞情況。</span></> : "Contact a charity or donation platform with photos, dimensions and details of any damage."}</p>
          <p>{zh ? <>待機構確認接收及送貨安排後，我們可提供搬運報價。不適合捐贈的傢俬亦可<span className="whitespace-nowrap">安排清走。</span></> : "Once the recipient confirms acceptance and delivery arrangements, we can provide a quote for transport. We also collect unsuitable furniture for disposal."}</p>
          <p>{zh ? "兩項服務均須收費。" : "Both services are chargeable."}</p>
          <p><a href={zh ? "/zh/捐贈電器傢俬/" : "/donation/"}>{zh ? "了解傢俬捐贈及搬運服務 →" : "Furniture donation and transport →"}</a></p>
        </div>
      </section>
    );
  }
  if (name === "homepage-pricing" || name === "homepage-pricing-zh") {
    const zh = name.endsWith("-zh");
    return (
      <section className={className + " collection-pricing"} data-section="pricing">
        <h2>{zh ? "服務收費" : "Service Fees"}</h2>
        <div className="homepage-pricing collection-price-row quote-overview">
          <div className="quote-intro">
            {zh ? (
              <p><strong className="home-minimum">每次上門清走 HK$980 起</strong>只清走一張梳化或床褥也有最低收費。收費視乎物品數量、大小、重量、拆卸及搬運通道。一次清走多件通常更划算。</p>
            ) : (
              <p><strong className="home-minimum">From HK$980 per collection</strong>Our minimum charge applies even to one sofa or mattress. Prices depend on quantity, size, weight, dismantling and access. Clearing multiple items together usually costs less.</p>
            )}
          </div>
          <div className="split-photo">
            <img src="/wp-content/uploads/Pricing-1-1024x683.webp" width="1024" height="683" loading="lazy" alt="" />
          </div>
          <div>
            <h3>{zh ? "收費包括" : "Included in Your Quote"}</h3>
            <ul className="pricing-factors">
              <li>{zh ? "到屋內或寫字樓搬走物品" : "Collection from inside your property"}</li>
              <li>{zh ? "一般傢俬拆件及裝車" : "Standard furniture dismantling and loading"}</li>
              <li>{zh ? "搬運人手、上落樓梯及額外搬運距離" : "Labour, stairs and extra carrying distance"}</li>

              <li>{zh ? "運輸及一般棄置費用" : "Transport and standard disposal fees"}</li>

            </ul>
          </div>
          <div className="quote-terms">
            <p>{zh ? <>開工前先跟你確認收費。只有泊車費及愉景灣車輛入閘費另計，按收據<span className="whitespace-nowrap">實報實銷。</span></> : "We confirm your price before starting. Only parking and Discovery Bay vehicle entry fees are extra, charged at cost with receipts."}</p>
          </div>
        </div>
        <div className="quote-actions">
          <p className="collection-links">
            <a href={zh ? "/zh/收費/#pricing-inclusions" : "/pricing/#pricing-inclusions"}>{zh ? "棄置傢俬收費" : "Furniture Disposal Fees"}</a>
          </p>
          <p className="cta"><a href={homeQuote(zh).url}>{zh ? "免費報價" : "Get a Free Quote"}</a></p>
        </div>
      </section>
    );
  }
  if (name === "homepage-areas" || name === "homepage-areas-zh") {
    const zh = name.endsWith("-zh");
    return (
      <section className={className} id="service-areas" data-shared="near-you" data-section="near">
        <div className="near-layout">
          <h2>{zh ? "香港服務地區" : "Service Areas"}</h2>
          <p>{zh ? <>服務遍及全港 18 區，包括港島、九龍、新界<span className="collection-ending">及離島。</span></> : "We cover all 18 districts, including Hong Kong Island, Kowloon, the New Territories and outlying islands."}</p>

          <p>{zh ? <>如住在村屋或貨車未能直達樓下，請提供屋苑或村名，以及附近可供貨車駛入<span className="collection-ending">的道路。</span></> : "For village houses or limited vehicle access, tell us your building or village name and the nearest road our truck can reach."}</p>
          <p className="cta"><a href={zh ? "/zh/服務地區/" : "/locations/"}>{zh ? "查看服務地區" : "View Service Areas"} <span className="home-link-arrow" aria-hidden="true">→</span></a></p>
        </div>
      </section>
    );
  }

  const fileName = SECTION_FILES[name] ?? name;
  const furnitureItems = name === "furniture-related-items" || name === "furniture-related-items-main";
  const mainItems = name === "furniture-related-items-main";
  const discoveryHeading = name === "discovery-items" ? "Other Items We Collect"
    : name === "discovery-contact" ? "Contact Speedy Move" : null;
  const collectionProcess = COLLECTION_PROCESS.has(name);
  let html = name === "how-it-works-collection-zh"
    ? sectionHtml("how-it-works-furniture-zh").replace("上門清走傢俬的流程", "上門清走物品的流程")
    : furnitureItems
    ? sectionHtml("all-kinds").replace("<h2>We Take All Kinds of Junk</h2>", mainItems ? "<h2>Other Items We Collect</h2>" : "<h2>Other items we collect with furniture</h2>")
    : sectionHtml(fileName);
  if (name.startsWith("junk-pricing")) {
    html = html.replace("https://wa.me/85298477838", () => junkQuote(name.endsWith("-zh")));
  }
  if (discoveryHeading) html = html.replace(/<h2>[^<]+<\/h2>/, `<h2>${discoveryHeading}</h2>`);
  if (mainItems) {
    html = html.replace(/<p>[^\n]*<\/p>\s*$/, "");
  }
  if (!html) return null;
  const renderedName = layoutName(name);
  return (
    <section
      className={className}
      id={renderedName.startsWith("junk-pricing") ? "junk-pricing" : renderedName === "junk-service-areas" ? "service-areas" : collectionProcess ? "furniture-collection-process" : furnitureItems ? "furniture-items" : undefined}
      data-shared={sharedAttr(renderedName, furnitureItems)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
