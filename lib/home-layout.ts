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
  const compact = mattress || key === "/sofa-removal/" || key === "/bed-removal/";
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
    <h2>${compact ? (zh ? "香港服務地區" : "Service Areas") : zh ? "上門清走" + chinese + "服務地區" : heading}</h2>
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

export function applyChineseShared(html: string): string {
  return html.replace(/<div data-shared="([\w-]+)"><\/div>/g, (marker, name: string) => {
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
    if (["junk-items", "junk-items-zh", "junk-home-comparison-zh", "junk-after-collection-zh", "junk-service-areas-zh", "junk-guides-zh"].includes(name)) return readSection(name);
    if (name === "furniture-service-areas" || name === "furniture-service-areas-zh") return readSection(name);
    if (name === "contact-info-zh") return layoutChineseContact();
    if (name === "faq-zh" || name === "pricing-zh") return readSection(name);
    return marker;
  });
}
