import { HomepageContact } from "./homepage-contact";
import { HomepageFaq } from "./homepage-faq";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const directory = path.join(process.cwd(), "content", "sections");

const FALLBACKS: Record<string, string> = {
  "how-it-works-furniture-zh": "how-it-works-zh",
};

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
          <h2>{zh ? "舊傢俬還能用，可以捐贈嗎？" : "Can I donate furniture that’s still usable?"}</h2>
          <p>{zh ? "如想捐出仍可使用的傢俬，可先拍下全貌和磨損位置，量度尺寸，再向慈善機構查詢是否接收。待對方確認收件地點和時間後，如需搬運，我們可提供報價。" : "Send the charity a photo of the whole piece, close-ups of any wear and its dimensions. Once the charity confirms where and when it can receive the furniture, we can quote for transport."}</p>
          <p>{zh ? "如機構未能接收，您也可以查詢上門清走服務。搬運及清走均屬收費服務。" : "If the charity can’t take it, you can ask us for a removal quote instead. We charge for both delivery and removal."}</p>
          <p className="cta"><a href="https://wa.me/85298477838">{zh ? "查詢搬運" : "Ask about transport"}</a></p>
        </div>
      </section>
    );
  }
  if (name === "homepage-pricing" || name === "homepage-pricing-zh") {
    const zh = name.endsWith("-zh");
    return (
      <section className={className} data-section="pricing">
        <div className="price-layout homepage-pricing">
          <div className="split-photo">
            <img src="/wp-content/uploads/Pricing-1-1024x683.webp" width="1024" height="683" loading="lazy" alt="" />
          </div>
          <div>
            <h2>{zh ? "上門清走雜物如何收費？" : "How much does junk removal cost?"}</h2>
            <p>
              {zh ? (
                <>報價按清走物品和搬運所需的人手及時間釐定。如需清走舊傢俬，可查閱<a href="/zh/棄置傢俬/#furniture-quote">棄置傢俬的最低收費及報價詳情</a>。</>
              ) : (
                <>We base your quote on the items and the crew and time needed to remove them. For furniture, see our <a href="/furniture-disposal/#furniture-quote">minimum collection charge and how we calculate your quote</a>.</>
              )}
            </p>
            <ul className="pricing-factors">
              <li><strong>{zh ? "物品" : "Items"}</strong>{zh ? "：需要清走多少件？物品有多大、多重？" : " — How many items are there, and how large or heavy are they?"}</li>
              <li><strong>{zh ? "拆卸" : "Dismantling"}</strong>{zh ? "：衣櫃等大型傢俬是否需要拆件才能搬出？" : " — Does a wardrobe or other large piece need to come apart to fit through the door?"}</li>
              <li><strong>{zh ? "搬運路線" : "Access"}</strong>{zh ? "：途中有沒有樓梯？上落貨位置離大廈入口有多遠？" : " — Are there stairs, and how far is the loading area from the building entrance?"}</li>
            </ul>
            <p>{zh ? "如想免費報價，請透過 WhatsApp 傳送物品相片，註明上門地區及樓梯情況。收到報價後，您可再決定是否預約。" : "For a free quote, WhatsApp us photos of the items, your district and any details about stairs. You can decide whether to book once you have the price."}</p>
            <p className="cta"><a href="/pricing/" hrefLang="en">{zh ? "查看收費詳情（英文）" : "View pricing details"}</a></p>
          </div>
        </div>
      </section>
    );
  }
  if (name === "homepage-areas" || name === "homepage-areas-zh") {
    const zh = name.endsWith("-zh");
    return (
      <section className={className} id="service-areas" data-shared="near-you" data-section="near">
        <div className="near-layout">
          <h2>{zh ? "上門清走服務地區" : "Where we collect"}</h2>
          <p>{zh ? "我們在港島、九龍及新界為住宅和商戶清走傢俬及雜物。您可按地區查閱服務範圍。" : "We collect furniture and unwanted items from homes and businesses across Hong Kong Island, Kowloon and the New Territories. Use our directory to look up your neighbourhood."}</p>

          <p>{zh ? "如想確認屋苑或村屋的上門安排，請告訴我們屋苑或鄉村名稱，以及附近的街道。" : "If you’re unsure whether we can reach your building or village, send us its name and the nearest street so we can confirm access."}</p>
          <p className="cta"><a href="/locations/" hrefLang="en">{zh ? "查看服務地區（英文）" : "View service areas"}</a></p>
        </div>
      </section>
    );
  }
  const furnitureItems = name === "furniture-related-items";
  const collectionProcess = name.startsWith("how-it-works-furniture") || name === "how-it-works-collection-zh";
  const html = name === "how-it-works-collection-zh"
    ? sectionHtml("how-it-works-furniture-zh").replace("上門清走傢俬的流程", "上門清走物品的流程")
    : furnitureItems
    ? sectionHtml("all-kinds").replace("<h2>We Take All Kinds of Junk</h2>", "<h2>What else can we collect with your furniture?</h2>")
    : sectionHtml(name);
  if (!html) return null;
  return (
    <section
      className={className}
      id={name === "junk-service-areas" ? "service-areas" : collectionProcess ? "furniture-collection-process" : furnitureItems ? "furniture-items" : undefined}
      data-shared={name === "junk-service-areas" ? "near-you" : name.startsWith("junk-faq") ? "faq" : (name === "junk-guides" || name.startsWith("homepage-guides")) ? "blog-teaser" : furnitureItems || name.startsWith("homepage-items-accordion") ? "all-kinds" : name === "how-it-works-furniture" ? "how-it-works" : name.replace(/^how-it-works-home/, "how-it-works")}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
