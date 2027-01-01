import { homeQuote } from "./home-quote";
import { site } from "./site";

// Square venue assets: slug, English name, Chinese name, zoom, horizontal and vertical centring (%).
const venues = [
  ["moko","MOKO","新世紀廣場", 2.394, 0.17, 0],
  ["times-square","Times Square","時代廣場", 2.312, -0.17, -0.17],
  ["bea","Bank of East Asia","東亞銀行", 2.958, 0, 0],
  ["hang-seng","Hang Seng Bank","恒生銀行", 2.864, 0, 0],
  ["wellcome","Wellcome","惠康", 2.452, 0, 0],
  ["wing-on","Wing On","永安百貨", 2.661, 1.17, -0.67],
  ["chiu-ting","Chiu Ting","潮庭", 1.392, -0.33, -0.17],
  ["windsor","Windsor House","皇室堡", 3.283, -0.17, -1.83],
  ["optical-88","Optical 88","眼鏡88", 3.126, -0.17, 0],
  ["maxim","Maxim's","美心集團", 3.87, -0.17, 0],
  ["mcdonalds","McDonald's","麥當勞", 1.378, 0, 0.17],
  ["cafe-de-coral","Cafe de Coral","大家樂", 2.89, -2.33, 1.33],
  ["rbs","RBS","蘇格蘭皇家銀行", 2.386, 0, -0.17],
  ["four-seasons","Four Seasons Hong Kong","香港四季酒店", 2.03, 0.17, 0.17],
  ["mandarin","Mandarin Oriental Hong Kong","香港文華東方酒店", 1.407, 0.17, 1.83],
  ["rosewood","Rosewood Hong Kong","香港瑰麗酒店", 2.469, 0, 0],
  ["cos","COS","COS", 2.753, 0, 0],
  ["beijing-lou","Beijing Lou","北京樓", 1.477, 0, -1],
  ["ifc","IFC","國際金融中心", 3.562, 1.5, 0.33],
  ["uniqlo","Uniqlo","Uniqlo", 1.477, 0, 0],
  ["muji","MUJI","無印良品", 2.44, 0, 0.17],
  ["fortis","Fortis","富通銀行", 3.345, 0, 0],
  ["tsui-yuen","Tsui Yuen","翠園", 1.809, 0.67, 0.17],
  ["pacific-place","Pacific Place","太古廣場", 2.83, 0.17, -1.17],
] as const;

const benefits = [
  ["20+ Years’ Experience", "師傅逾20年經驗", "M8 14l-2 8 6-3 6 3-2-8 M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M9 9l2 2 4-4"],
  ["No Hidden Fees", "無隱藏收費", "M5 2h14v20l-3-2-4 2-4-2-3 2z M9 7h6 M9 12l2 2 4-4"],
  ["7 Days a Week", "每週七天服務", "M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M10 13h4l-2 5"],
  ["English &amp; Chinese", "中英文服務", "M21 11a9 8 0 0 1-12 7.5L3 21l1.5-5.5A9 8 0 1 1 21 11z M8 10h8 M8 14h5"],
];

export function highlights(language: "zh" | "en", clearance = false, appliance = false, removal = false, housing = false, pricing = false, directory = false, office = false) {
  const zh = language === "zh";
  const items = office ? [
    ["Free Site Assessment", "免費上門評估", "M3 10l9-7 9 7v11H3z M9 21v-8h6v8"],
    ["Itemised Written Quote", "分項書面報價", benefits[1][2]],
    ["MWC 80/2010", "MWC 80/2010", "M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h4"],
    ["HK$10 million Cover", "1,000萬第三者保險", "M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6"],
  ] : removal ? [
    ["40+ Years’ Experience", "逾40年清拆經驗", benefits[0][2]],
    [directory ? "Free Site Assessment" : "Free Site Visits", directory ? "免費上門評估" : "免費上門視察", "M3 10l9-7 9 7v11H3z M9 21v-8h6v8"],
    [directory ? "Written Quotations" : "Written Quotes", "書面報價", benefits[1][2]],
    [directory ? "Costs Agreed Upfront" : pricing ? "Costs Confirmed Upfront" : housing ? "Post-Inspection Support" : "Removal Order Support", pricing ? "收費事先確認" : housing ? "驗樓後跟進" : "清拆令跟進", benefits[3][2]],
  ] : appliance ? [benefits[0], ["From HK$980", "最低收費 HK$980", "M3 3h9l9 9-9 9-9-9z M8 8h.01"], benefits[1], benefits[2]] : clearance ? [
    benefits[0],
    ["Standard Dismantling Included", "包括一般傢俬拆卸", "M14 6l4 4 4-4a6 6 0 0 1-8 8L6 22l-4-4 8-8a6 6 0 0 1 8-8z"],
    benefits[1],
    ["7 Days a Week", "每週服務7天", benefits[2][2]],
  ] : benefits;
  const features = items.map(([en, cn, d]) =>
    `<div role="listitem"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span>${zh ? cn : en}</span></div>`
  ).join("");
  if (housing || (pricing && !office)) return `<div class="home-highlights"><div role="list" class="home-benefits">${features}</div></div>`;
  const logos = venues.map(([slug, en, cn, zoom, x, y]) =>
    `<span class="venue-logo"><img src="/demolition/logo-${slug}.webp" alt="${zh ? cn : en}" style="transform:scale(${zoom}) translate(${x}%, ${y}%)"></span>`
  ).join("");
  return `<div class="home-highlights">
    <div role="list" class="home-benefits">${features}</div>
    <div class="home-venues">
      <strong>${office ? (zh ? "曾參與工程的商場及物業" : "Project Experience") : (zh ? "客戶信賴" : "Trusted by")}</strong>
      <input type="checkbox" aria-label="${zh ? "暫停標誌輪播" : "Pause logo scrolling"}">
      <div class="venue-window"><div class="venue-track"><div>${logos}</div><div aria-hidden="true">${logos}</div></div></div>
    </div>
  </div>`;
}

export function addHomeHighlights(html: string, language: "zh" | "en") {
  const zh = language === "zh";
  const strip = highlights(language);
  return html.replace(/<section class="home-hero [^"]+">[\s\S]*?<\/section>/, hero => hero.replace(site.whatsapp, homeQuote(zh).url) + strip)
    .replace(/ →<\/a>/g, ' <span class="home-link-arrow" aria-hidden="true">→</span></a>');
}
