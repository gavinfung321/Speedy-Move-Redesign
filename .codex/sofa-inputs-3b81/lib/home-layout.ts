import { readFileSync } from "node:fs";
import path from "node:path";
import covers from "@/content/blog-covers.json";
import catalog from "@/content/blog-posts.json";

const blogCovers = covers as Record<string, string>;
const blogGroups = new Map(
  (catalog as Array<{ path: string; group?: string; categories: string[] }>).map((post) => [
    post.path,
    post.group || post.categories[0] || "",
  ]),
);

const sections = path.join(process.cwd(), "content", "sections");

const reviewers: Record<string, { photo: string; date: string }> = {
  "Justine SI": {
    photo: "https://speedy-move.com/wp-content/uploads/Justine-SI-150x150.png",
    date: "2024-02-05T11:00:01.322950Z",
  },
  "happy shopper": {
    photo: "/api/gbp/photo/?src=https%3A%2F%2Flh3.googleusercontent.com%2Fa%2FACg8ocI_Zt72j_m245G8esMJyXmVnR8SpphYXix0QZ26wYceT3cGYA%3Ds120-c-rp-mo-br100",
    date: "2024-02-04T08:13:03.891701Z",
  },
  "Jonathan K.": {
    photo: "https://speedy-move.com/wp-content/uploads/Jonathan-K-150x150.png",
    date: "2024-01-13T07:15:03.052194Z",
  },
};

function textOf(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

import areaPairs from "@/content/language-pairs.json";

const collectionAreas: Record<string, [heading: string, action: string, item: string, service: string]> = {
  "/air-conditioner-removal/": ["Air conditioner collection areas", "collect air conditioners", "冷氣機", "棄置"],
  "/appliance-removal/": ["Appliance collection areas", "collect appliances", "電器", "棄置"],
  "/bbq-grill-disposal/": ["BBQ grill collection areas", "collect BBQ grills", "燒烤爐", "棄置"],
  "/bicycle-removal/": ["Bicycle collection areas", "collect bicycles", "單車", "棄置"],
  "/carpet-removal/": ["Carpet removal service areas", "remove carpets", "地毯", "棄置"],
  "/computer-recycling/": ["Computer collection areas", "collect computers", "電腦", "棄置"],
  "/dishwasher-removal/": ["Dishwasher collection areas", "collect dishwashers", "洗碗機", "棄置"],
  "/electronic-waste-disposal/": ["Electronic waste collection areas", "collect electronic waste", "電子廢物", "棄置"],
  "/exercise-equipment-removal/": ["Exercise equipment collection areas", "collect exercise equipment", "健身器材", "棄置"],
  "/glass-removal/": ["Glass removal service areas", "remove glass", "玻璃", "棄置"],
  "/hot-tub-removal/": ["Hot tub removal service areas", "remove hot tubs", "按摩浴缸", "棄置"],
  "/microwave-disposal/": ["Microwave collection areas", "collect microwaves", "微波爐", "棄置"],
  "/pool-table-removal/": ["Pool table removal service areas", "remove pool tables", "桌球枱", "棄置"],
  "/printer-recycling/": ["Printer collection areas", "collect printers", "打印機", "棄置"],
  "/refrigerator-removal/": ["Refrigerator collection areas", "collect refrigerators", "雪櫃", "棄置"],
  "/renovation-waste-disposal/": ["Renovation waste collection areas", "collect renovation waste", "裝修廢料", "清理"],
  "/scrap-metal-disposal/": ["Scrap metal collection areas", "collect scrap metal", "廢金屬", "棄置"],
  "/television-removal/": ["Television collection areas", "collect televisions", "電視", "棄置"],
  "/tire-recycling/": ["Tyre collection areas", "collect tyres", "廢車胎", "棄置"],
  "/trampoline-playset-removal/": ["Trampoline and playset removal areas", "remove trampolines and playsets", "彈床及遊樂設施", "棄置"],
  "/trash-removal/": ["Household waste collection areas", "collect household waste", "家居垃圾", "清理"],
  "/treadmill-removal/": ["Treadmill collection areas", "collect treadmills", "跑步機", "棄置"],
  "/washer-dryer-removal/": ["Washing machine and dryer collection areas", "collect washing machines and dryers", "洗衣機及乾衣機", "棄置"],
  "/yard-waste-removal/": ["Garden waste collection areas", "collect garden waste", "園藝廢物", "清理"],
};

const furnitureItems: Record<string, [heading: string, items: string, chinese: string]> = {
  "/bed-removal/": ["Bed frame removal areas", "bed frames", "床架"],
  "/bicycle-removal/": ["Bicycle removal areas", "bicycles", "單車"],
  "/carpet-removal/": ["Carpet removal areas", "carpets", "地毯"],
  "/massage-chair-disposal/": ["Massage chair removal areas", "massage chairs", "按摩椅"],
  "/mattress-disposal/": ["Mattress collection areas", "mattresses", "床褥"],
  "/outdoor-furniture-removal/": ["Outdoor furniture removal areas", "outdoor furniture", "戶外傢俬"],
  "/piano-removal/": ["Piano removal areas", "pianos", "鋼琴"],
  "/sofa-removal/": ["Sofa removal areas", "sofas", "梳化"],
  "/table-desk-removal/": ["Table and desk removal areas", "tables, desks and dining sets", "餐枱及書枱"],
  "/wardrobe-removal/": ["Wardrobe removal areas", "wardrobes", "衣櫃"],
};

function furnitureArea(key: string, zh: boolean) {
  const [heading, items, chinese] = furnitureItems[key];
  const mattress = key === "/mattress-disposal/";
  const districts = mattress
    ? '<a href="/locations/#wan-chai-district">Causeway Bay</a>, <a href="/locations/#eastern-district">North Point</a>, Mid-Levels and '
    : "";
  const carpet = key === "/carpet-removal/";
  const coverage = carpet
    ? (zh ? '全港18區均可上門清走地毯，包括<span class="whitespace-nowrap">離島。</span>' : "We collect carpets across all 18 Hong Kong districts, including the outlying islands.")
    : zh
    ? `全港 18 區均可上門清走${key === "/table-desk-removal/" ? "餐枱、書枱及餐枱椅組合" : chinese}，包括${mattress ? "銅鑼灣、北角、半山及" : ""}<span class="whitespace-nowrap">離島。</span>`
    : `We collect ${items} across all 18 districts of Hong Kong, including ${districts}the outlying islands.`;
  let detail = "";
  if (key === "/bed-removal/") detail = zh ? '唐樓亦可<span class="whitespace-nowrap">安排。</span>' : " We also collect from walk-ups.";
  const access = carpet
    ? (zh ? '如屬村屋或車輛出入受限的屋苑，請提供村名或屋苑名稱及最近可供貨車到達的<span class="whitespace-nowrap">道路。</span>' : "For village houses or restricted vehicle access, send us the village or estate name and nearest accessible road.")
    : zh
    ? '村屋、偏遠地點或車輛出入受限的屋苑，請提供屋苑或村名及最近可供貨車到達的<span class="whitespace-nowrap">道路。</span>'
    : "For village houses, remote locations or restricted vehicle access, send the estate or village name and nearest accessible road.";
  const link = zh ? '<a href="/zh/服務地區/">查看服務地區</a>' : '<a href="/locations/">Find your service area</a>';
  return `<section id="service-areas" class="home-copy" data-shared="near-you"><div class="near-layout">
    <h2>${key === "/sofa-removal/" ? (zh ? "香港服務地區" : "Service Areas") : zh ? "上門清走" + chinese + "服務地區" : heading}</h2>
    <p>${coverage}${detail}</p><p>${access}</p><p class="cta">${link}</p>
  </div></section>`;
}

export function layoutCollectionAreas(html: string, route: string) {
  const zh = route.startsWith("/zh/");
  const key = zh ? (areaPairs as Record<string, string>)[route] : route;
  if (furnitureItems[key]) return html.replace('<div data-shared="item-collection-areas"></div>', () => furnitureArea(key, zh));
  const copy = collectionAreas[key];
  const template = zh ? "furniture-service-areas-zh" : "furniture-service-areas";
  if (!copy) {
    const heading = route === "/zh/棄置床架/" ? "床架棄置服務地區"
      : route === "/zh/棄置按摩椅/" ? "按摩椅棄置服務地區" : null;
    return heading ? html.replace('<div data-shared="furniture-service-areas-zh"></div>',
      readSection(template).replace(/<h2>.*?<\/h2>/, "<h2>" + heading + "</h2>")) : html;
  }
  const [heading, action, item, service] = copy;
  let section = readSection(template)
    .replace(/<h2>.*?<\/h2>/, "<h2>" + (zh ? item + service + "服務地區" : heading) + "</h2>")
    .replace(zh ? "清走傢俬" : "collect furniture", zh ? "清走" + item : action);
  if (key === "/appliance-removal/") {
    const coverage = zh
      ? "全港 18 區均可上門清走電器，包括離島。"
      : "We collect appliances across all 18 Hong Kong districts, including the outlying islands.";
    section = section.replace(/<p>(?:For village houses|如屬村屋).*?<\/p>/, zh
      ? "<p>如果你住村屋，或貨車未能直接駛到樓下，請告訴我們屋苑或村名，以及附近貨車可以駛到的道路。</p>"
      : "<p>If our truck can’t reach your building, tell us your estate or village name and the nearest accessible road.</p>")
      .replace(/<h2>.*?<\/h2>/, zh ? "<h2>香港服務地區</h2>" : "<h2>Service Areas</h2>").replace("Find your service area", "View service areas").replace(/<p>[^<]+<\/p>/, "<p>" + coverage + "</p>");
  }
  return html.replace(/<div data-shared="near-you(?:-zh)?"><\/div>/, section);
}

function readSection(name: string): string {
  return readFileSync(path.join(sections, `${name}.html`), "utf8").replaceAll("\u00a0", " ");
}

function cta(paragraph: string): string {
  return paragraph.replace("<p>", '<p class="cta">');
}

function layoutServices(lines: string[]): string {
  const cards: string[] = [];
  for (let index = 0; index < lines.length; index += 4) {
    const [image, heading, copy, link] = lines.slice(index, index + 4);
    if (!image || !heading || !copy || !link) continue;
    cards.push(`<article class="service-card home-service-link">${image}<div>${heading}${copy}${link.replace("<p>", '<p class="service-details">').replace("</a>", ' <span aria-hidden="true">→</span></a>')}</div></article>`);
  }
  return `<section class="home-services" data-section="services"><h2>服務項目</h2><div class="service-grid">${cards.join("")}</div></section>`;
}

function layoutReviews(quotes: string[]): string {
  const cards = quotes.map((quote) => {
    const match = quote.match(/<blockquote>([\s\S]*?)<strong>([\s\S]*?)<\/strong>\s*<\/blockquote>/i);
    if (!match) return quote;
    const name = textOf(match[2]);
    const person = reviewers[name];
    const who = person
      ? `<div class="google-person"><img src="${person.photo}" alt="" width="40" height="40"><span><strong>${name}</strong><time datetime="${person.date}"></time><small class="review-translation">英文原評價的中文翻譯</small></span></div>`
      : `<div class="google-person"><span><strong>${name}</strong></span></div>`;
    return `<blockquote><!--google-g-->${who}<p class="review-stars" role="img" aria-label="5 星（滿分 5 星）"><span></span><span></span><span></span><span></span><span></span></p>${match[1].trim()}</blockquote>`;
  });
  return `<section class="home-reviews" data-section="reviews"><h2>客戶評價</h2><!--recent-google-reviews--><div class="review-grid">${cards.join("")}</div></section>`;
}

function layoutNear(): string {
  let body = readSection("near-you-zh")
    .replace(/<img\b[^>]*>/i, "")
    .replace("<h2>香港島</h2>", "<h3>香港島</h3>")
    .replace("<h2>九龍</h2>", "<h3>九龍</h3>")
    .replace("<h2>新界</h2>", "<h3>新界</h3>");
  const places = ["香港島", "九龍", "新界"].map((name) => {
    const match = body.match(new RegExp(`<h3>${name}</h3>\\s*(<ul>[\\s\\S]*?</ul>)`));
    if (!match) return "";
    body = body.replace(match[0], "");
    return `<div><h3>${name}</h3>${match[1]}</div>`;
  }).join("");
  return `<section class="home-copy" data-shared="near-you"><div class="near-layout"><div>${body}<div class="near-places">${places}</div></div></div></section>`;
}

function layoutKinds(forFurniture = false): string {
  const lines = readSection("all-kinds-zh")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title = lines.shift() ?? "";
  const cards: string[] = [];
  let image = "";
  let heading = "";
  let list = "";
  let link = "";
  const flush = () => {
    if (!heading) return;
    cards.push(
      `<details class="kind" name="kinds"><summary>${image}${heading}</summary><div class="kind-body">${list}${link}</div></details>`,
    );
    image = "";
    heading = "";
    list = "";
    link = "";
  };
  let note = "";
  for (const line of lines) {
    if (line.startsWith("<img")) {
      flush();
      image = line;
    } else if (line.startsWith("<h3")) heading = line;
    else if (line.startsWith("<ul")) list = line;
    else if (line.startsWith("<p><a ") && heading) link += line;
    else note = line;
  }
  flush();
  if (forFurniture) note = "";
  return `<section class="home-copy" data-shared="all-kinds"${forFurniture ? ' id="furniture-items"' : ""}>${title}<div class="kind-grid">${cards.join("")}</div>${note}</section>`;
}

const furnitureGuideCards = new Map([
  ["/zh/二手傢俬轉售捐贈回收/", { category: "傢俬重用", preview: "了解二手放售、捐贈及回收前的準備。" }],
  ["/zh/棄置床褥/", { category: "床褥處理", preview: "了解商戶收舊及上門清走的安排。" }],
  ["/zh/香港十大最大垃圾處理場/", { category: "清理垃圾", preview: "查找附近的垃圾收集站及接收安排。" }],
]);

export function layoutBlog(section = "blog-teaser-zh"): string {
  const html = readSection(section);
  const action = section === "furniture-guides-zh" ? "閱讀指南" : "更多";
  const title = html.match(/<h2>[\s\S]*?<\/h2>/)?.[0] ?? "";
  const more = html.match(/<p><a[\s\S]*?<\/p>/)?.[0] ?? "";
  const cards = [...html.matchAll(/<li><a href="([^"]+)">([\s\S]*?)<\/a><\/li>/g)].map(([, href, label]) => {
    const pagePath = href.endsWith("/") ? href : `${href}/`;
    const cover = blogCovers[pagePath];
    const guide = section === "furniture-guides-zh" ? furnitureGuideCards.get(pagePath) : undefined;
    const group = guide?.category ?? blogGroups.get(pagePath) ?? furnitureGuideCards.get(pagePath)?.category ?? "";
    const excerpt = guide ? `<p class="blog-excerpt">${guide.preview}</p>` : "";
    const image = cover ? `<img src="${cover}" alt="${label.replaceAll('"', "&quot;")}">` : "";
    const kicker = group ? `<p class="blog-kicker">${group}</p>` : "";
    return `<article class="blog-card"><a href="${pagePath}">${image}${kicker}<h3>${label}</h3>${excerpt}<p class="blog-more">${action} <span aria-hidden="true">→</span></p></a></article>`;
  });
  const sectionId = section === "furniture-guides-zh" ? ' id="furniture-guides"' : "";
  return `<section${sectionId} class="home-copy" data-shared="${sectionId ? "blog-teaser" : "homepage-guides"}">${title}<div class="blog-grid${sectionId ? " guide-pair" : ""}">${cards.join("")}</div>${cta(more)}</section>`;
}

export function layoutChineseContact(): string {
  const html = readSection("contact-info-zh");
  const title = html.match(/<h2>[\s\S]*?<\/h2>/)?.[0] ?? "";
  const items = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => textOf(match[1]));
  const [phone = "", address = "", email = ""] = items;
  const phoneNumber = phone.replace(/^.*?:\s*/, "");
  const emailAddress = email.replace(/^.*?:\s*/, "");
  return `<section class="home-copy contact-zh" data-shared="contact-info">${title}
    <div class="contact-layout">
      <ul class="contact-facts">
        <li><a href="https://wa.me/85298477838"><img class="contact-whatsapp" src="/whatsapp.svg" width="24" height="24" alt=""><span>WhatsApp：<strong>${phoneNumber}</strong></span></a></li>
        <li><a href="tel:+85298477838"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"/></svg><span>電話：<strong>${phoneNumber}</strong></span></a></li>
        <li><svg viewBox="5.2 4.4 13.6 17.6" aria-hidden="true"><path d="M12 21.2c0 0-6-5.1-6-10a6 6 0 0 1 12 0c0 4.9-6 10-6 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="11.2" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>地址：<strong>${address.replace(/^.*?:\s*/, "").replace(/9樓N室$/, '<span class="whitespace-nowrap">$&</span>')}</strong></span></li>
        <li><a href="mailto:${emailAddress}"><svg viewBox="2.7 4.7 18.6 14.6" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>電郵：<strong>${emailAddress}</strong></span></a></li>
      </ul>
      <iframe class="contact-map" title="觀塘 Speedy Move 地圖" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Kwun%20Tong%20Industrial%20Centre%2C%20460%20Kwun%20Tong%20Road%2C%20Kowloon&amp;hl=zh-TW&amp;z=15&amp;output=embed"></iframe></div></section>`;
}

export function layoutChineseHome(html: string): string {
  const lines = html
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const title = lines.find((line) => line.startsWith("<h1")) ?? "";
  const slogan = lines.find((line) => line.startsWith('<p class="hero-slogan">')) ?? "";
  const button = lines.find((line) => line.startsWith("<p><a")) ?? "";
  const serviceStart = lines.findIndex((line) => line.includes("服務項目"));
  const itemStart = lines.findIndex((line) => line.startsWith('<section class="home-items"'));
  const reviewStart = lines.findIndex((line) => line.includes("客戶評價"));
  const awardStart = lines.findIndex((line) => line.includes("香港商業時報"));
  const storyImage = lines.findIndex((line) => line.includes("Speedy-Truck"));
  const donateStart = lines.findIndex((line) => line.includes("回收並捐贈"));

  const services = layoutServices(lines.slice(serviceStart + 1, itemStart));
  const items = lines.slice(itemStart, reviewStart).join("\n");
  const reviews = layoutReviews(lines.slice(reviewStart + 1, awardStart));
  const story = lines.slice(storyImage + 1, donateStart);
  const trust = `<section class="home-trust" data-section="story"><div class="trust-layout"><div class="trust-photo">${lines[storyImage]}</div><div>${story
    .map((line) => (line.startsWith("<p><a") ? cta(line) : line))
    .join("")}</div></div></section>`;
  return [
    `<section class="home-hero home-hero-zh">${slogan}${title}${cta(button)}</section>`,
    `<div data-shared="how-it-works-home-zh"></div>`,
    '<div data-shared="homepage-pricing-zh"></div>',
    reviews,
    services,
    items,
    '<div data-shared="homepage-items-accordion-zh"></div>',
    readSection("homepage-clearance-zh"),
    trust.replace("</section>", readSection("homepage-award-zh") + "</section>"),
    '<div data-shared="homepage-areas-zh"></div>',
    '<div data-shared="homepage-faq-zh"></div>',

    '<div data-shared="homepage-guides-zh"></div>',
    '<div data-shared="homepage-contact-zh"></div>',
  ].join("\n");
}

function furnitureFaq(): string {
  const items = [
    ["每件傢俬都要收最低收費嗎？", '<p>不用。同一次清運只計一次 <span class="whitespace-nowrap">HK$980 最低收費，</span>即使同日需要<span class="whitespace-nowrap">分多車次，</span>亦會<span class="whitespace-nowrap">一併報價。</span>如分開<span class="whitespace-nowrap">不同日子清運，</span>每次均設<span class="whitespace-nowrap">最低收費。</span></p>'],
    ["搬屋時可以同時清走舊傢俬嗎？", `<p>可以。<a href="/zh/搬屋/">搬屋</a>及清走舊傢俬可一併報價。視乎檔期、貨車容量、地址及搬運通道，一般可於同日完成。</p><p>睡床或餐枱可留至交吉當日，視乎檔期另約時間上門清走。</p>`],
    ["全屋清場包括拆除固定裝置嗎？", `<p>不包括。拆除固定裝置須另行評估<a class="whitespace-nowrap" href="/zh/清拆服務/">清拆工程</a>的範圍及報價。</p>`],
    ["搬運通道受限或傢俬搬不出門口怎麼辦？", `<p>通道安全的唐樓可安排上門清運。樓梯搬運及一般拆卸已包括<span class="whitespace-nowrap">在報價內。</span></p><p>如有搬運時段限制或須轉乘升降機，請註明，並提供上落貨區至大廈入口的距離。如大廈要求登記，我們可提供<span class="whitespace-nowrap">車輛及工人資料。</span></p><p>如門口、樓梯或轉角狹窄，可傳送相片供評估。拆件後仍搬不出的傢俬，經評估及您同意後，才會切割成小件<span class="whitespace-nowrap">搬走棄置。</span></p><p>我們不提供單獨拆卸服務。</p><img loading="lazy" src="/table-desk/desk-dismantling.webp" width="1344" height="756" alt="工人拆卸辦公桌的桌腳">`],
    ["可以同時清走傢俬及電器嗎？", `<p>可以。我們可拆除洗衣機及雪櫃的一般水喉或電源接駁，不包括<span class="whitespace-nowrap">重新安裝。</span></p><p>嵌入式電器及冷氣機須事先評估，拆除冷氣機可能<span class="whitespace-nowrap">另收費用。</span></p><p><a href="/zh/棄置電器/">了解電器棄置服務</a></p>`],
  ];
  const details = items
    .map(([question, answer]) => `<details name="faq"><summary>${question}</summary><div class="faq-a">${answer}</div></details>`)
    .join("");
  return `<section id="furniture-faq" class="home-copy faq-zh" data-shared="faq"><h2>棄置傢俬常見問題</h2>${details}<p class="cta"><a href="/zh/常見問題/">更多常見問題</a></p></section>`;
}

const junkQuestions = [
  "到你達之前 我能得到確實報價嗎？",
  "如何取消或更改預約？",
  "你們為我所在的地區/地點提供服務嗎？",
  "Speedy Move接受哪些付款方式？",
  "Speedy Move 的營業時間是？",
];

export function layoutChineseJunk(html: string): string {
  const lines = html
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const heroStart = lines.findIndex((line) => line.startsWith("<section"));
  const heroEnd = lines.findIndex((line, lineIndex) => lineIndex > heroStart && line === "</section>");
  const hero = lines
    .slice(heroStart, heroEnd + 1)
    .join("")
    .replace('class="page-hero"', 'class="page-hero hero-clear"');
  let index = lines.findIndex((line) => line.includes("how-it-works"));
  const processSection = lines[index] ?? '<div data-shared="how-it-works-zh"></div>';
  const afterHero = lines.slice(heroEnd + 1, index).join("");
  index = index < 0 ? 0 : index + 1;

  const featureIcons = [
    `<svg viewBox="0 0 576 512" aria-hidden="true"><path fill="currentColor" d="M546.2 9.7c-5.6-12.5-21.6-13-28.3-1.2C486.9 62.4 431.4 96 368 96h-80C182 96 96 182 96 288c0 7 .8 13.7 1.5 20.5C161.3 262.8 253.4 224 384 224c8.8 0 16 7.2 16 16s-7.2 16-16 16C132.6 256 26 410.1 2.4 468c-6.6 16.3 1.2 34.9 17.5 41.6 16.4 6.8 35-1.1 41.8-17.3 1.5-3.6 20.9-47.9 71.9-90.6 32.4 43.9 94 85.8 174.9 77.2C465.5 467.5 576 326.7 576 154.3c0-50.2-10.8-102.2-29.8-144.6z"/></svg>`,
    `<svg viewBox="0 0 576 512" aria-hidden="true"><path fill="currentColor" d="M259.3 17.8L194 150.2 47.9 171.5c-26.2 3.8-36.7 36.1-17.7 54.6l105.7 103-25 145.5c-4.5 26.3 23.2 46 46.4 33.7L288 439.6l130.7 68.7c23.2 12.2 50.9-7.4 46.4-33.7l-25-145.5 105.7-103c19-18.5 8.5-50.8-17.7-54.6L382 150.2 316.7 17.8c-11.7-23.6-45.6-23.9-57.4 0z"/></svg>`,
    `<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="M32 448c0 17.7 14.3 32 32 32h160V320H32v128zm448-288h-42.1c6.2-12.1 10.1-25.5 10.1-40 0-48.5-39.5-88-88-88-41.6 0-68.5 21.3-103 68.3-34.5-47-61.4-68.3-103-68.3-48.5 0-88 39.5-88 88 0 14.5 3.8 27.9 10.1 40H32c-17.7 0-32 14.3-32 32v80c0 8.8 7.2 16 16 16h480c8.8 0 16-7.2 16-16v-80c0-17.7-14.3-32-32-32zm-326.1 0c-22.1 0-40-17.9-40-40s17.9-40 40-40c19.9 0 34.6 3.3 86.1 80h-86.1zm206.1 0h-86.1c51.4-76.5 65.7-80 86.1-80 22.1 0 40 17.9 40 40s-17.9 40-40 40zm-72 320h160c17.7 0 32-14.3 32-32V320H288v160z"/></svg>`,
  ];
  const features: string[] = [];
  while (lines[index]?.startsWith("<h3") && lines[index + 1]?.startsWith("<p")) {
    const icon = featureIcons[features.length] ?? "";
    features.push(`<div class="feature">${icon}${lines[index].replace(/<\/?strong>/g, "")}${lines[index + 1]}</div>`);
    index += 2;
  }

  const junkItems = lines[index] === '<div data-shared="junk-items-zh"></div>' ? readSection("junk-items-zh") : "";
  if (junkItems) index += 1;
  const commercialSection = lines[index] === '<div data-shared="commercial-furniture-zh"></div>' ? lines[index++] : "";
  const photo = lines[index]?.startsWith("<img") ? lines[index++] : "";
  const startsHaulGrid = lines[index]?.startsWith("<h2")
    && lines[index + 1]?.startsWith("<img")
    && lines[index + 2]?.startsWith("<h3")
    && lines[index + 3]?.startsWith("<ul");
  const serviceTitle = !startsHaulGrid && lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const services: string[] = [];
  while (lines[index]?.startsWith("<h3") && lines[index + 1]?.startsWith("<p")) {
    services.push(`<article>${lines[index].replace(/<\/?strong>/g, "")}${lines[index + 1]}</article>`);
    index += 2;
  }

  const haulTitle = lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const hauls: string[] = [];
  while (lines[index]?.startsWith("<img") && !lines[index].includes("Pricing")) {
    hauls.push(`<article>${lines[index]}${lines[index + 1] ?? ""}${lines[index + 2] ?? ""}</article>`);
    index += 3;
  }

  const junkQuote = lines[index] === '<div data-shared="junk-pricing-zh"></div>' ? lines[index++] : "";
  const priceImage = lines[index]?.includes("Pricing") ? lines[index++] : "";
  const furnitureQuote = lines[index] === '<div data-shared="furniture-quote-zh"></div>' ? lines[index] : "";
  const priceTitle = lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const priceIntro = lines[index]?.startsWith("<p") && !lines[index].includes("<a") ? lines[index++] : "";
  const priceList = lines[index]?.startsWith("<ul") ? lines[index++] : "";
  const priceLink = lines[index]?.includes("更多有關收費") ? cta(lines[index++]) : "";

  const answerStart = lines.findIndex((line) => line.includes("常見問題"));
  const answers: string[] = [];
  for (const line of lines.slice(answerStart + 1)) {
    if (line.startsWith("<h2") || line.includes("data-shared")) break;
    if (line.startsWith("<p") && !line.includes("<a")) answers.push(line);
  }
  const faqItems = answers
    .map((answer, answerIndex) => `<details name="faq"><summary>${junkQuestions[answerIndex] ?? ""}</summary>${answer}</details>`)
    .join("");
  const junkFaq = lines.find((line) => line === '<div data-shared="junk-faq-zh"></div>');
  const faq = junkFaq || (furnitureQuote
    ? furnitureFaq()
    : `<section class="home-copy faq-zh" data-shared="faq"><h2>常見問題</h2>${faqItems}${cta(readSection("faq-zh"))}</section>`);

  const nearStart = lines.findIndex((line) => line.includes("附近的"));
  const nearTitle = lines[nearStart] ?? "";
  const nearIntro = lines[nearStart + 1]?.startsWith("<p") ? lines[nearStart + 1] : "";
  const places: string[] = [];
  for (let cursor = nearStart + 2; cursor < lines.length; cursor += 1) {
    if (!lines[cursor].startsWith("<h2") || !lines[cursor + 1]?.startsWith("<ul")) break;
    places.push(`<div><h3>${textOf(lines[cursor])}</h3>${lines[cursor + 1]}</div>`);
    cursor += 1;
  }
  const near = lines.includes('<div data-shared="junk-service-areas-zh"></div>') ? readSection("junk-service-areas-zh") : `<section class="home-copy" data-shared="near-you"><div class="near-layout"><div>${nearTitle}${nearIntro}<div class="near-places">${places.join("")}</div></div></div></section>`;

  return [
    hero,
    ...(furnitureQuote
      ? [processSection, furnitureQuote, afterHero]
      : junkQuote ? [processSection, junkQuote, afterHero, junkItems] : [afterHero, junkItems, processSection]),
    features.length ? `<div class="feature-row">${features.join("")}</div>` : "",
    commercialSection || (photo || serviceTitle || services.length ? `<div class="service-detail"><div class="service-split">${photo}<div class="service-types">${serviceTitle}${services.join("")}</div></div></div>` : ""),
    commercialSection ? readSection("hkct-award-zh") : "",
    ...(haulTitle ? [`<div class="service-detail" data-section="haul">${haulTitle}<div class="haul-grid">${hauls.join("")}</div></div>`] : []),
    (junkQuote || furnitureQuote ? "" : `<div class="price-layout"><div class="split-photo">${priceImage}</div><div>${priceTitle}${priceIntro}${priceList}${priceLink}</div></div>`),
    lines.includes('<div data-shared="junk-home-comparison-zh"></div>') ? readSection("junk-home-comparison-zh") + readSection("hkct-award-zh") : "",
    ...(furnitureQuote
      ? [
          `<section id="after-collection" data-section="donate">
            <h2>傢俬回收、捐贈及棄置安排</h2>
            <div class="furniture-routes">
<div><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m7 8 3-5a2 2 0 0 1 4 0l3 5m-5-1 5 1 1-5M20 12l2 4a2 2 0 0 1-2 3h-7m3-3-3 3 3 3M9 19H4a2 2 0 0 1-2-3l4-7m-5 2 5-2 1 5"/></svg><h3>回收</h3><p>我們一般先將舊傢俬送往回收場。能否回收視乎物料、狀況及回收場的<span class="whitespace-nowrap">接收要求。</span></p><p>上門清運須收費，我們不收購二手傢俬或<span class="whitespace-nowrap">支付回收款項。</span></p></div>
<div><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 21 3 12C-3 5 7-1 12 6c5-7 15-1 9 6Z"/></svg><h3>捐贈及重用</h3><p>仍可使用的傢俬可送給親友。如想捐贈，可<a href="https://www.goodcity.hk/donate-guidelines.html">查閱 GoodCity 捐贈指引</a>，再自行聯絡<a href="https://www.crossroads.org.hk/global-distribution/donate-goods/">國際十字路會</a>。</p><p>待機構確認接收後，我們可安排<a href="/zh/捐贈電器傢俬/">收費捐贈搬運服務</a>。</p></div>
<div><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg><h3>棄置</h3>
                <p>未能重用或回收的傢俬會送往合適的廢物處理設施。符合接收要求的大型清場廢物可直接送往堆填區。</p></div>
</div>
<div class="furniture-alternatives">
<img class="refuse-point-photo" src="/furniture-disposal/refuse-collection-point.webp" width="1440" height="810" loading="lazy" alt="半開的捲閘後方放有多個大型垃圾桶">
<div><h3>其他處理舊傢俬的方法</h3><p>可向管理處查詢屋苑有沒有大型垃圾收集點，或向商戶查詢送貨時能否<span class="whitespace-nowrap">收走舊傢俬。</span></p><p>食環署列有<a href="https://www.fehd.gov.hk/tc_chi/pleasant_environment/cleansing/list_of_refuse_collection_point.html?district=HK">港島</a>、<a href="https://www.fehd.gov.hk/tc_chi/pleasant_environment/cleansing/list_of_refuse_collection_point.html?district=KLN">九龍</a>、<a href="https://www.fehd.gov.hk/tc_chi/pleasant_environment/cleansing/list_of_refuse_collection_point.html?district=NTIs">新界及離島</a>公眾垃圾收集站的地址及開放時間。自行運送前，請先確認收集站是否接收<span class="whitespace-nowrap">有關傢俬。</span></p></div>
</div>
</section>`,
          readSection("furniture-service-areas-zh")
            .replace("涵蓋香港島", "涵蓋港島")
            .replace("上門清走傢俬服務地區", "傢俬棄置服務地區")
            .replace("全港18區", "全港 18 區")
            .replace("如屬村屋、偏遠地點或車輛出入受限的大廈，請提供屋苑或村屋名稱，以及附近可供貨車到達的道路，以便確認清運安排。", "如屬村屋或車輛出入受限的地點，請提供屋苑或村屋名稱，以及附近貨車<span class='whitespace-nowrap'>可達的道路。</span>"),
          faq,
        ]
      : [...(lines.includes('<div data-shared="junk-after-collection-zh"></div>') ? [readSection("junk-after-collection-zh")] : []), near, faq]),
    ...(furnitureQuote
      ? ['<div data-shared="collection-categories"></div>', layoutBlog("furniture-guides-zh"), readSection("furniture-checklist-zh")]
      : ['<div data-shared="collection-categories"></div>',
          ...(junkQuote ? [readSection("junk-guides-zh"), readSection("junk-checklist-zh")] : [layoutBlog()])]),
    layoutChineseContact(),
  ].join("\n");
}

const movePortraits: Record<string, string> = {
  黃先生: "https://speedy-move.com/wp-content/uploads/黃先生-住宅搬運-150x150.png",
  李小姐: "https://speedy-move.com/wp-content/uploads/李小姐-辦公室搬遷-150x150.png",
  黃太: "https://speedy-move.com/wp-content/uploads/黃太-村屋搬運-150x150.png",
  王經理: "https://speedy-move.com/wp-content/uploads/王經理-倉庫搬運-150x150.png",
  梁生: "https://speedy-move.com/wp-content/uploads/梁生-迷你倉儲服務-150x150.png",
  歐陽太太: "https://speedy-move.com/wp-content/uploads/歐陽太太-機場物流支援-150x150.png",
};

function paragraphInner(line: string): string {
  return line.replace(/^<p[^>]*>/, "").replace(/<\/p>$/, "");
}

export function layoutChineseMoving(html: string): string {
  if (html.includes('class="moving-guide"')) {
    return [html, layoutChineseContact()].join("\n");
  }
  const lines = html
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const heroStart = lines.findIndex((line) => line.startsWith("<section"));
  const heroEnd = lines.findIndex((line, lineIndex) => lineIndex > heroStart && line === "</section>");
  const hero = lines
    .slice(heroStart, heroEnd + 1)
    .join("")
    .replace("<p>香港", '<p class="hero-sub">香港');
  let index = heroEnd + 1;

  const serviceTitle = lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const services: string[] = [];
  while (lines[index]?.startsWith("<img")) {
    const image = lines[index++];
    const heading = (lines[index++] ?? "").replace(/<\/?strong>/g, "");
    const copy = lines[index]?.startsWith("<p") && !lines[index].includes("<a") ? lines[index++] : "";
    const link = lines[index]?.startsWith("<p") && lines[index].includes("<a") ? lines[index++] : "";
    services.push(`<article>${image}${heading}${copy}${link}</article>`);
  }
  if (lines[index]?.includes("fast-and-easy")) index += 1;

  const processTitle = lines[index]?.startsWith("<h2") ? lines[index++].replace(/<\/?strong>/g, "") : "";
  const steps: string[] = [];
  while (lines[index]?.startsWith("<img")) {
    const image = lines[index++].includes("how-our-service-works")
      ? `<img src="/how-our-service-works.jpg" alt="我們的服務如何運作">`
      : lines[index - 1];
    const step = (lines[index++] ?? "").replace(/<\/?strong>/g, "");
    const title = (lines[index++] ?? "").replace(/<\/?strong>/g, "");
    const copy = lines[index]?.startsWith("<p") && !lines[index].includes("<a") ? lines[index++] : "";
    steps.push(`<article>${image}${step}${title}${copy}</article>`);
  }
  const quote = lines[index]?.includes("wa.me") ? cta(lines[index++]) : "";
  const procedures = lines[index]?.includes("<a") ? lines[index++].replace("<a ", '<a class="ink-button" ') : "";
  const actions = `<div class="service-actions">${quote}${procedures ? cta(procedures) : ""}</div>`;
  if (lines[index]?.includes("fast-and-easy")) index += 1;

  const reviewTitle = lines[index]?.includes("客戶") && lines[index]?.startsWith("<h2") ? `<h2>${textOf(lines[index++])}</h2>` : "";
  const stars = `<p class="review-stars" role="img" aria-label="5 星（滿分 5 星）"><span></span><span></span><span></span><span></span><span></span></p>`;
  const reviews: string[] = [];
  while (lines[index]?.startsWith("<blockquote")) {
    const match = lines[index].match(/<blockquote>([\s\S]*?)<strong>([\s\S]*?)<\/strong>/i);
    index += 1;
    if (!match) continue;
    const name = textOf(match[2]);
    const portrait = Object.entries(movePortraits).find(([key]) => name.startsWith(key))?.[1] ?? "";
    const photo = portrait ? `<img src="${portrait}" alt="">` : "";
    reviews.push(
      `<blockquote>${stars}<p>${match[1].trim()}</p><div class="move-person">${photo}<span><strong>${name}</strong></span></div></blockquote>`,
    );
  }

  let partnerBlock = "";
  if (lines[index]?.includes("合作夥伴")) {
    const partnerTitle = `<h2>${textOf(lines[index++])}</h2>`;
    const partnerIntro = lines[index]?.startsWith("<p") ? `<p>${textOf(lines[index++])}</p>` : "";
    const partners = lines[index]?.includes("partner-grid") ? lines[index++] : "";
    partnerBlock = `<div class="service-detail">${partnerTitle}${partnerIntro}${partners}</div>`;
  }

  const whyTitle = lines[index]?.startsWith("<h2") ? lines[index++].replace(/<\/?strong>/g, "") : "";
  const whyImage = lines[index]?.startsWith("<img") ? lines[index++] : "";
  const reasons: string[] = [];
  while (lines[index]?.startsWith("<h3")) {
    const heading = lines[index++].replace(/<\/?strong>/g, "");
    const list = lines[index]?.startsWith("<ul") ? lines[index++] : "";
    reasons.push(`<article>${heading}${list}</article>`);
  }

  const priceTitle = lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const priceIntro = lines[index]?.startsWith("<p") ? lines[index++] : "";
  const head = [0, 1, 2, 3].map(() => paragraphInner(lines[index++] ?? ""));
  const priceLabel = paragraphInner(lines[index++] ?? "");
  const priceCells = [0, 1, 2].map(() => paragraphInner(lines[index++] ?? ""));
  const itemLabel = paragraphInner(lines[index++] ?? "");
  const itemCells = [0, 1, 2].map(() => paragraphInner(lines[index++] ?? ""));
  const notes = lines[index]?.startsWith("<p") ? `<div class="price-notes"><p class="notes">${paragraphInner(lines[index++])}</p></div>` : "";
  const priceImage = lines[index]?.startsWith("<img") ? lines[index++] : "";

  const faqTitle = lines[index]?.includes("常見問題") ? `<h2>${textOf(lines[index++])}</h2>` : "";
  const questions: string[] = [];
  while (index < lines.length && !lines[index].includes("data-shared")) {
    if (!lines[index].startsWith("<h2")) {
      index += 1;
      continue;
    }
    const summary = textOf(lines[index++]);
    let answer = "";
    while (lines[index]?.startsWith("<p") || lines[index]?.startsWith("<ul")) answer += lines[index++];
    questions.push(`<details name="faq"><summary>${summary}</summary><div class="faq-a">${answer}</div></details>`);
  }
  const moreFaq = lines[index]?.includes("faq-zh") ? cta(readSection("faq-zh").trim()) : "";

  const table = `<table class="move-prices"><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead><tbody><tr><th>${priceLabel}</th>${priceCells.map((cell) => `<td>${cell}</td>`).join("")}</tr><tr><th>${itemLabel}</th>${itemCells.map((cell) => `<td>${cell}</td>`).join("")}</tr></tbody></table>`;

  return [
    hero,
    `<div class="service-detail">${serviceTitle}<div class="haul-grid titles-left">${services.join("")}</div></div>`,
    `<div class="service-detail">${processTitle}<div class="haul-grid">${steps.join("")}</div>${actions}</div>`,
    reviews.length ? `<div class="service-detail">${reviewTitle}<div class="move-reviews">${reviews.join("")}</div></div>` : "",
    partnerBlock,
    `<div class="service-split why-move">${whyImage}<div class="service-types">${whyTitle}${reasons.join("")}</div></div>`,
    `<div class="price-layout move-offer"><div class="move-intro">${priceTitle}${priceIntro}</div><div class="move-pair"><div><div class="price-scroll">${table}</div>${notes}</div><div class="split-photo">${priceImage}</div></div></div>`,
    `<section class="service-faq">${faqTitle}${questions.join("")}${moreFaq}</section>`,
    layoutBlog(),
    layoutChineseContact(),
  ].join("\n");
}

function movePhoto(line: string): string {
  if (line.includes("how-our-service-works")) return `<img src="/how-our-service-works.jpg" alt="我們的服務如何運作">`;
  return line;
}


export function layoutChineseProcess(html: string): string {
  const lines = html
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const heroStart = lines.findIndex((line) => line.startsWith("<section"));
  const heroEnd = lines.findIndex((line, lineIndex) => lineIndex > heroStart && line === "</section>");
  const hero = lines
    .slice(heroStart, heroEnd + 1)
    .join("")
    .replace('class="page-hero"', 'class="page-hero process-hero"')
    .replace("<p>香港", '<p class="hero-sub">香港');
  let index = heroEnd + 1;
  const stepsTitle = lines[index]?.startsWith("<h2") ? lines[index++] : "";
  const steps: Array<{ title: string; body: string[] }> = [];
  const images: string[] = [];
  while (index < lines.length && !lines[index].includes("客戶")) {
    if (lines[index].startsWith("<img")) {
      images.push(movePhoto(lines[index++]));
      continue;
    }
    if (lines[index].startsWith("<h3")) {
      steps.push({ title: textOf(lines[index++]), body: [] });
      continue;
    }
    if (lines[index].startsWith("<p") && steps.length > 0) {
      const line = lines[index].includes("<a") ? cta(lines[index]) : lines[index];
      steps[steps.length - 1].body.push(line);
      index += 1;
      continue;
    }
    index += 1;
  }
  const rendered = steps.map((step, stepIndex) => {
    const image = images[stepIndex] ?? "";
    const side = stepIndex % 2 === 1 ? " story-flip" : "";
    const copy = `<h3>${step.title}</h3>${step.body.join("")}`;
    if (!image) return `<article class="move-step"><div>${copy}</div></article>`;
    return `<article class="home-donate move-step${side}"><div class="split-photo">${image}</div><div>${copy}</div></article>`;
  });

  const reviewTitle = lines[index]?.startsWith("<h2") ? `<h2>${textOf(lines[index++])}</h2>` : "";
  const reviews: string[] = [];
  while (lines[index]?.startsWith("<blockquote")) reviews.push(lines[index++]);

  let partnerBlock = "";
  if (lines[index]?.includes("合作夥伴")) {
    const partnerTitle = `<h2>${textOf(lines[index++])}</h2>`;
    const partnerIntro = lines[index]?.startsWith("<p") ? `<p>${textOf(lines[index++])}</p>` : "";
    const partners = lines[index]?.includes("partner-grid") ? lines[index++] : "";
    partnerBlock = `<div class="service-detail">${partnerTitle}${partnerIntro}${partners}</div>`;
  }

  const whyTitle = lines[index]?.startsWith("<h2") ? lines[index++].replace(/<\/?strong>/g, "") : "";
  const whyImage = lines[index]?.startsWith("<img") ? lines[index++] : "";
  const reasons: string[] = [];
  while (lines[index]?.startsWith("<h3")) {
    const heading = lines[index++].replace(/<\/?strong>/g, "");
    const list = lines[index]?.startsWith("<ul") ? lines[index++] : "";
    reasons.push(`<article>${heading}${list}</article>`);
  }

  const faqTitle = lines[index]?.includes("常見問題") ? `<h2>${textOf(lines[index++])}</h2>` : "";
  const questions: string[] = [];
  while (index < lines.length && !lines[index].includes("data-shared")) {
    if (!lines[index].startsWith("<h2")) {
      index += 1;
      continue;
    }
    const summary = textOf(lines[index++]);
    let answer = "";
    while (lines[index]?.startsWith("<p") || lines[index]?.startsWith("<ul")) answer += lines[index++];
    questions.push(`<details name="faq"><summary>${summary}</summary><div class="faq-a">${answer}</div></details>`);
  }

  return [
    hero,
    `<section class="move-steps">${stepsTitle}${rendered.join("")}</section>`,
    `<div class="service-detail">${reviewTitle}<div class="move-reviews">${reviews.join("")}</div></div>`,
    partnerBlock,
    `<div class="service-split why-move">${whyImage}<div class="service-types">${whyTitle}${reasons.join("")}</div></div>`,
    `<section class="service-faq">${faqTitle}${questions.join("")}</section>`,
    layoutBlog(),
    layoutChineseContact(),
  ].join("\n");
}

export function applyChineseShared(html: string): string {
  return html.replace(/<div data-shared="([\w-]+)"><\/div>/g, (marker, name: string) => {
    if (name === "fast-and-easy-zh") return "";
    if (name === "blog-teaser-zh") return layoutBlog();
    if (name === "bath-items-zh") {
      return layoutKinds().replace("</h2>", '</h2><p class="bath-related-intro">如正進行裝修或清場，我們亦可一併評估其他傢俬、電器及裝修廢料的清運安排。</p>');
    }
    if (name === "yard-items") {
      const items = readSection("all-kinds").replaceAll('src="https://speedy-move.com/', 'src="/');
      return '<section class="home-copy" data-shared="all-kinds">' + items + '</section>';
    }
    if (name === "bath-items") {
      const items = readSection("all-kinds").replaceAll('src="https://speedy-move.com/', 'src="/').replace(
        "<h2>We Take All Kinds of Junk</h2>",
        '<h2>What else can we collect with your bathtub?</h2><p class="bath-related-intro">If you’re renovating or clearing a property, we can assess other furniture, appliances and renovation waste for collection at the same time.</p>',
      );
      return '<section class="home-copy" data-shared="all-kinds">' + items + '</section>';
    }
    if (name === "specialist-items-zh" || name === "washer-items-zh" || name === "ac-items-zh") {
      return layoutKinds().replace("還有哪些物品可以一併清走？", '<span class="whitespace-nowrap">還有哪些物品</span><span class="whitespace-nowrap">可以一併清走？</span>');
    }
    if (name === "appliance-items-zh") {
      return layoutKinds().replace("可以一併清走？", '<span class="whitespace-nowrap">可以一併清走？</span>');
    }
    if (name === "all-kinds-zh") return layoutKinds();
    if (name === "near-you-zh") return layoutNear();
    if (["junk-items-zh", "junk-home-comparison-zh", "junk-after-collection-zh", "junk-service-areas-zh", "junk-guides-zh"].includes(name)) return readSection(name);
    if (name === "furniture-service-areas" || name === "furniture-service-areas-zh") return readSection(name);
    if (name === "contact-info-zh") return layoutChineseContact();
    if (name === "faq-zh" || name === "pricing-zh") return readSection(name);
    return marker;
  });
}
