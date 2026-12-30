import pairs from "@/content/language-pairs.json";

type Entry = [english: string, chinese: string, path?: string];
type Group = [icon: string, english: string, chinese: string, entries: Entry[]];

const household: Entry[] = [
  ["Household clutter and bagged items", "家居雜物及袋裝物品", "/trash-removal/"],
  ["Carpets and rugs", "地氈及地毯", "/carpet-removal/"],
];
const groups: Record<string, Group> = {
  household: ["household-disposal", "Household items", "家居雜物", household],
  clearance: ["household-disposal", "Household items", "家居雜物", [
    ...household,
    ["Barbecues and grills", "燒烤爐", "/bbq-grill-disposal/"],
    ["Hot tubs and covers", "按摩浴缸及浴缸蓋", "/hot-tub-removal/"],
    ["Plants, weeds and tree trunks", "植物、雜草及樹幹", "/yard-waste-removal/"],
  ]],
  furniture: ["furniture-disposal", "Furniture", "傢俬", [
    ["Sofas and sofa beds", "梳化及梳化床", "/sofa-removal/"],
    ["Wardrobes", "衣櫃", "/wardrobe-removal/"],
    ["Bed frames", "床架", "/bed-removal/"],
    ["Desks, coffee tables and dining tables", "書枱、茶几及餐枱", "/table-desk-removal/"],
    ["Outdoor furniture", "戶外傢俬", "/outdoor-furniture-removal/"],
    ["Massage chairs", "按摩椅", "/massage-chair-disposal/"],
    ["Bookcases and dressers", "書櫃及梳妝枱", "/furniture-disposal/"],
  ]],
  mattress: ["mattress-disposal", "Mattresses", "床褥", [
    ["Foam, memory foam, gel and pillow-top mattresses", "海綿、記憶棉、凝膠及加厚墊層床褥", "/mattress-disposal/"],
    ["Box springs", "彈簧床座"],
  ]],
  piano: ["piano", "Pianos", "鋼琴", [
    ["Upright, baby grand and grand pianos", "直立式、小型三角及三角鋼琴", "/piano-removal/"],
    ["Digital pianos, organs and keyboards", "數碼鋼琴、風琴及電子琴"],
  ]],
  appliances: ["appliance-removal", "Appliances", "電器", [
    ["Air conditioners", "冷氣機", "/air-conditioner-removal/"],
    ["Washing machines and dryers", "洗衣機及乾衣機", "/washer-dryer-removal/"],
    ["Dishwashers", "洗碗機", "/dishwasher-removal/"],
    ["Microwaves", "微波爐", "/microwave-disposal/"],
    ["Ovens", "焗爐", "/oven-removal/"],
    ["Small household appliances", "小型家電", "/appliance-removal/"],
    ["Heaters, fans, humidifiers and dehumidifiers", "暖爐、風扇、加濕機及抽濕機"],
    ["Blenders, toasters and water heaters", "攪拌機、烤麵包機及熱水爐"],
  ]],
  cold: ["refrigerator", "Fridges and freezers", "雪櫃及冰櫃", [
    ["Fridges, freezers and wine fridges", "雪櫃、冰櫃及酒櫃", "/refrigerator-removal/"],
    ["Compact, double-door and French door models", "小型、對門及法式多門型號"],
  ]],
  tv: ["televisions", "TVs", "電視", [
    ["LCD, LED, plasma and smart TVs", "液晶、LED、等離子及智能電視", "/television-removal/"],
    ["Video players, projectors, cables, remotes and wall mounts", "影碟機、投影機、接線、遙控器及掛牆架"],
  ]],
  electronics: ["Electronics", "Electronics", "電子產品", [
    ["Desktop and laptop computers", "桌上及手提電腦", "/computer-recycling/"],
    ["Printers and scanners", "打印機及掃描器", "/printer-recycling/"],
    ["Monitors and electronic waste", "顯示器及電子廢物", "/electronic-waste-disposal/"],
  ]],
  renovation: ["Renovation-Construction", "Renovation waste", "裝修廢料", [
    ["Concrete and renovation debris", "混凝土及裝修廢料", "/renovation-waste-disposal/"],
    ["Glass and mirrors", "玻璃及鏡", "/glass-removal/"],
    ["Cast iron and scrap metal", "鑄鐵及廢金屬", "/scrap-metal-disposal/"],
  ]],
  fitness: ["Exercise", "Fitness equipment", "健身器材", [
    ["Bicycles and adult tricycles", "單車及成人三輪車", "/bicycle-removal/"],
    ["Treadmills", "跑步機", "/treadmill-removal/"],
    ["Exercise bikes and elliptical trainers", "健身單車及橢圓機", "/exercise-equipment-removal/"],
  ]],
};

const menus: Record<string, [string, [string, string], string[]]> = {
  "/furniture-disposal/": ["Other Items We Collect", ["可一併清走的", "物品"], ["appliances", "fitness", "household", "electronics"]],
  "/appliance-removal/": ["Other Items We Collect", ["其他可一併", "清走的物品"], ["furniture", "mattress", "household", "fitness"]],
  "/junk-removal/": ["Other Items We Collect", ["其他可一併", "清走的物品"], ["clearance", "furniture", "appliances", "renovation", "fitness", "electronics"]],
};

export function CollectionCategories({ route }: { route: string }) {
  const paths: Record<string, string> = pairs;
  const zh = route.startsWith("/zh/");
  const service = zh ? paths[route] : route;
  const menu = menus[service];
  if (!menu) return null;
  return (
    <section className="home-copy" id="furniture-items" data-shared="all-kinds">
      <h2>{zh ? menu[1].map(phrase => <span key={phrase} className="whitespace-nowrap">{phrase}</span>) : menu[0]}</h2>
      <div className="kind-grid">
        {menu[2].map(key => {
          const [icon, en, cn, items] = groups[key];
          const applianceLabels: Record<string, string> = { household: "Household Junk", fitness: "Fitness Equipment" };
          const label = service === "/appliance-removal/" ? applianceLabels[key] ?? en : en;
          const furnitureAppliances = service === "/furniture-disposal/" && key === "appliances";
          return <details className="kind" name="kinds" key={key}>
            <summary><img loading="lazy" src={`/wp-content/uploads/${icon}.png`} alt="" /><h3>{zh ? cn : label}</h3></summary>
            <div className="kind-body"><ul>{items.map(([english, chinese, path]) => {
              const label = zh ? chinese : english;
              return <li key={english}>{path && path !== service && !(furnitureAppliances && path === "/appliance-removal/")
                ? <a href={zh ? paths[path] : path}>{label}</a> : label}</li>;
            })}</ul>
              {furnitureAppliances && <p>
                {zh
                  ? "傢俬及電器可一併清走。我們可拆除洗衣機及雪櫃的一般水喉或電源接駁，不包括重新安裝。嵌入式電器及冷氣機須事先評估，拆除冷氣機可能另收費用。"
                  : "We can collect appliances with furniture and disconnect standard water and power connections for washing machines and fridges. Reinstallation is excluded. Built-in appliances and air conditioners need assessment. Air conditioner removal may cost extra. "}
                <a href={zh ? paths["/appliance-removal/"] : "/appliance-removal/"}>{zh ? "了解電器棄置服務" : "Appliance removal"} <span className="clearance-arrow" aria-hidden="true">→</span></a>
              </p>}
            </div>
          </details>;
        })}
      </div>
    </section>
  );
}
