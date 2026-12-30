import { site } from "./site";

export function homeQuote(zh: boolean) {
  const fields = zh ? [
    "物品相片或短片",
    "哪些物品需要拆件",
    "地區、街道及大廈名稱",
    "升降機直達單位、需轉乘或沒有升降機",
    "有沒有樓梯及級數",
    "可否泊車及車位距離大廈多遠",
    "希望搬屋或清走物品的日期",
  ] : [
    "Photos or a short video of the items",
    "Which items need dismantling, if any",
    "District, street and building name",
    "Lift access (direct, change lifts or no lift)",
    "Any stairs and number of steps",
    "Parking availability and distance to the building",
    "Preferred moving or disposal date",
  ];
  const message = [
    zh ? "你好，我想索取免費報價。" : "Hi Speedy Move, I’d like a free quote.",
    zh ? "我會附上物品相片或短片。" : "I’ll attach photos or a short video of the items.",
    "",
    ...fields.slice(1).map(field => field + (zh ? "：" : ": ")),
  ].join("\n");
  return { fields, url: site.whatsapp + "?text=" + encodeURIComponent(message) };
}
export function clearanceQuote(zh: boolean) {
  const fields = zh ? [
    "需要清走的物品或範圍（全屋／寫字樓／商舖／餐廳／倉庫／個別物品）",
    "需要拆卸的物品", "地區、街名、大廈名稱及樓層",
    "升降機直達單位、需轉乘或沒有升降機", "樓梯級數",
    "泊車安排及距離大廈入口多遠", "希望上門的日期或交吉限期",
  ] : [
    "Items or scope (flat, office, shop, restaurant, warehouse or individual items)",
    "Items requiring dismantling", "District, street, building and floor",
    "Lift access (direct, transfer or no lift)", "Number of steps",
    "Parking and distance to the entrance", "Preferred date or handover deadline",
  ];
  const intro = zh ? "你好，我想查詢棄置傢俬及清場服務。我會另附相片或短片。" :
    "Hi Speedy Move, I’d like a furniture disposal or clearance quote. I’ll attach photos or a short video.";
  return site.whatsapp + "?text=" + encodeURIComponent([intro, "", ...fields.map((f,i) =>
    (i + 1) + ". " + f + (zh ? "：" : ": "))].join("\n"));
}

export function junkQuote(zh: boolean) {
  const lines = zh ? [
    "你好，我想查詢清理垃圾及清場服務。我會另附相片或短片。",
    "需要清走的物品或範圍", "需要拆卸或裝箱的物品", "地區、街道、大廈名稱及樓層",
    "升降機直達、需轉乘或沒有升降機", "樓梯級數", "泊車安排及距離大廈入口多遠", "希望上門的日期或交吉限期",
  ] : [
    "Hi, I’d like a free quote for junk removal. I’ll attach photos or a short video.",
    "Items or areas to clear", "Items requiring dismantling or packing", "District, street, building and floor",
    "Lift access (direct, transfer or no lift)", "Number of steps", "Parking and distance to the entrance", "Preferred collection date or handover deadline",
  ];
  const [intro, ...fields] = lines;
  return site.whatsapp + "?text=" + encodeURIComponent([intro, "", ...fields.map((field, i) =>
    (i + 1) + ". " + field + (zh ? "：" : ": "))].join("\n"));
}

export function applianceQuote(zh: boolean) {
  const lines = zh ? [
    "你好，我想查詢上門清走電器的收費。我會另附相片或短片。",
    "電器種類及數量", "嵌入式電器或需要拆卸的部分", "地區、街道、大廈及樓層",
    "升降機直達、需轉乘或沒有升降機", "樓梯級數及狹窄通道", "泊車位置及搬運距離", "希望上門的日期",
  ] : [
    "Hi, I’d like a free appliance removal quote. I’ll attach photos or a short video.",
    "Appliances and quantities", "Built-in appliances or dismantling needed", "District, street, building and floor",
    "Lift access (direct, transfer or no lift)", "Steps and narrow doorways", "Parking and carrying distance", "Preferred collection date",
  ];
  const [intro, ...fields] = lines;
  return site.whatsapp + "?text=" + encodeURIComponent([intro, "", ...fields.map((field, i) =>
    (i + 1) + ". " + field + (zh ? "：" : ": "))].join("\n"));
}
