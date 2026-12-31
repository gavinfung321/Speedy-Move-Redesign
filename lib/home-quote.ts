import { site } from "./site";

export function homeQuote(zh: boolean) {
  const fields = zh ? [
    "傢私垃圾相片或影片", "需要拆卸的物品：", "街名及大廈名:", "需要轉乘升降機嗎：",
    "搬運途中有樓梯嗎：", "有停車場嗎? 距離大廈幾遠：", "服務日期：",
  ] : [
    "Photos or a video of the items", "Items to dismantle:", "Street and building name:",
    "Do we need to change lifts?", "Are there any stairs during the move?",
    "Is parking available? How far is it from the building?", "Service date:",
  ];
  const message = fields.map((field, i) => (i + 1) + ". " + field).join(" ");
  return { fields, url: site.whatsapp + "?text=" + encodeURIComponent(message) };
}

function serviceQuote(zh: boolean) {
  return homeQuote(zh).url;
}

export { serviceQuote as clearanceQuote, serviceQuote as junkQuote, serviceQuote as applianceQuote };
