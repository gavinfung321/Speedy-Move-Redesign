// Normal audits are read-only. Only --backup-inventories writes external copies.
const path = require("node:path");
const backupInventories = process.argv.includes("--backup-inventories");
const localPreflight=process.argv[2]==='--pre-upload';
// The restricted preflight worker cannot launch Git. Its parent checks the lock.
if(!localPreflight)require("./check-inventories.cjs").checkInventories(__dirname, backupInventories);
if (backupInventories || process.argv.includes("--inventories")) process.exit(0);
if (process.argv[2] === '--release-safeguards') {
  const {execFileSync} = require('node:child_process');
  execFileSync(process.execPath,['scripts/release-tests.cjs'],{cwd:path.join(__dirname,'..'),stdio:'inherit'});
  return;
}
if (process.argv[2] === '--release-assets') {
  if (process.argv.length > 4) throw Error('Expected at most one isolated folder');
  require('./check-release-assets.cjs').check(path.resolve(process.argv[3] || path.join(__dirname,'..')))
    .catch(error=>{console.error(error.message);process.exitCode=1;});
  return;
}
const { createRequire } = require("node:module");
const bins = process.env.PATH.split(path.delimiter);
const bin = bins.find(dir => require("node:fs").existsSync(path.join(dir, process.platform === "win32" ? "playwright.cmd" : "playwright")));
const { chromium } = localPreflight ? {} : bin ? createRequire(path.resolve(bin, "check.cjs"))("playwright") : require("playwright");
const fs=require('node:fs'),{createHash}=require('node:crypto'),{parse}=require('next/dist/compiled/node-html-parser');
const routes=['/','/zh/首頁/','/furniture-disposal/','/zh/棄置傢俬/'];
function fingerprint(html){
 // The hero media hash includes its entire caption. Ignore only the two
 // approved inline wrapping spans, preserving the exact heading text.
 const d=parse(html.replace(/<h1>(Massage|Outdoor) <span class="collection-ending">(Chair Removal|Furniture Removal)<\/span><\/h1>/g,'<h1>$1 $2</h1>'));
 d.querySelectorAll('.clearance-page .page-hero > a.hero-rating').forEach(e=>e.remove());
 const hash=values=>createHash('sha256').update(JSON.stringify(values)).digest('hex');
 const elements=selector=>d.querySelectorAll(selector);
 return {
 categories:hash(elements('.kind-grid').map(x=>x.outerHTML)),
 media:hash(elements('main img,main video,main source,main [style*="url"],main a[href*=".mp4"]').filter(x=>!x.closest('.home-reviews')).map(x=>x.outerHTML).sort()),
 metadata:hash(elements('title,meta[name=description],meta[property],meta[name^=twitter],link[rel=canonical],link[hreflang],h1').map(x=>x.outerHTML).sort()),
 links:hash(elements('main a[href]').filter(x=>!x.closest('.home-reviews,.home-hero > a.hero-rating')).map(x=>x.getAttribute('href')).sort())
 };
}
const categoryAudit=require('./check-disposal-categories.cjs');
const categoryCount=r=>categoryAudit.count(r,pairs);
// The media fingerprint includes the hero caption inside its styled section.
// Keep these approved introductions separate from the locked category history.
// Phase 15D-AI-5C. Only the three service headings and approved body copy change.
const furnitureHeadings = {
  '/furniture-disposal/': ['Furniture Disposal Fees','Furniture We Collect','Full Flat Clearance'],
  '/zh/棄置傢俬/': ['棄置傢俬收費','常見棄置傢俬種類','全屋清場']
};
const furnitureBaselines = {
  "/furniture-disposal/": {
    "categories": "dddc2cda57b867124aedd814fec964cf922ed8d28c7341cbf1ce38e420401bb9",
    "media": "62372e5537298b9eeb6154e3750cb6359d5786d7b7a55d444c74714380644b98",
    "metadata": "e709f5500e80fe968ac520620ff304d7359b95c8e5973124b9e6cde4aec4017e",
    "links": "e71c0fd97f50d403ad5178d3988275626eb361a6bf40a0ac553f84b5d45718f6",
    "headings": [
      "How Furniture Disposal Works",
      "Furniture Disposal Fees",
      "Furniture We Collect",
      "Full Flat Clearance",
      "Office Clearance",
      "Shop and Restaurant Clearance",
      "Warehouse Clearance",
      "Commercial Clearances",
      "Furniture Recycling and Disposal",
      "Service Areas",
      "Furniture Disposal FAQs",
      "Other Items We Collect",
      "Furniture disposal guides",
      "Contact Us"
    ],
    "answers": "8b473cc613ba9ff09bec6b1e5350037a458cb4bb92220a490772e00343563238",
    "copy": "c412cfad2be0fbb1cde6cee8d496a81b63aea0781cb9c76273caa9a5a2887f4e"
  },
  "/zh/棄置傢俬/": {
    "categories": "1bceab371c73b4979e4fc895bb4ce1584387938130930b7006507087ed9640c7",
    "media": "90660173236f270d3187d12480b3ce4b98f41eeead7806e0e2a1e40fd89bf470",
    "metadata": "8d68e5a410b067c6b54cb0755245f1745358f702a334f36e7d59dcbe5f57d04d",
    "links": "ac936a350ea96120b125cdff1b3daa9994bdbfc50d538de492abbf30035319d7",
    "headings": [
      "棄置傢俬流程",
      "棄置傢俬收費",
      "常見棄置傢俬種類",
      "全屋清場",
      "寫字樓清場",
      "商舖及餐廳清場",
      "倉庫清場",
      "商業清場安排",
      "舊傢俬回收及棄置",
      "香港服務地區",
      "棄置傢俬常見問題",
      "可一併清走的物品",
      "舊傢俬處理指南",
      "聯絡我們"
    ],
    "answers": "befe055295a4d7d0ba5813ad381124c8cb0d53581e995b8bd7a5a080b9d78e7d",
    "copy": "e89f147269bbd138b0f40dce5b0ffd6a574a833c9a54b8f8d5e6474e180bf939"
  }
};
// 5C-3. Verified against the pre-edit snapshots. Preserve all other fields.
const directHeadingLabels = {
  "How much does air conditioner removal cost?": "Air conditioner removal prices",
  "Is free collection available?": "Free collection eligibility",
  "上門清走冷氣機如何收費？": "上門清走冷氣機收費",
  "冷氣機可以免費回收嗎？": "免費回收冷氣機的條件",
  "How much does appliance removal cost?": "Appliance removal prices",
  "What other appliances and electronics can we collect?": "Other appliances and electronics we collect",
  "上門清走電器如何收費？": "上門清走電器收費",
  "還可以一併清走哪些電器及電子產品？": "其他可一併清走的電器及電子產品",
  "How much does BBQ grill removal cost?": "BBQ grill removal prices",
  "Which BBQ grills do we collect?": "BBQ grills we collect",
  "清走燒烤爐如何收費？": "燒烤爐清走收費",
  "How much does bed frame removal cost?": "Bed frame removal prices",
  "上門拆床及清走床架要多少錢？": "上門拆床及清走床架收費",
  "How much does bicycle removal cost?": "Bicycle removal prices",
  "How much does carpet removal cost?": "Carpet removal prices",
  "上門清走地毯要多少錢？": "上門清走地毯收費",
  "How much does computer removal cost?": "Computer removal prices",
  "Which collection option suits you?": "Collection options compared",
  "What happens to old computers?": "Old computers after collection",
  "上門清走電腦如何收費？": "上門清走電腦收費",
  "可以清走哪些電腦及螢幕？": "可清走的電腦及螢幕",
  "交出舊電腦前要做甚麼？": "交出舊電腦前的準備",
  "應該選擇哪種處理方式？": "處理方式比較",
  "舊電腦回收後如何處理？": "舊電腦回收後的處理流程",
  "How much does dishwasher removal cost?": "Dishwasher removal prices",
  "Which dishwashers can we collect?": "Dishwashers we collect",
  "Where can I recycle a dishwasher myself?": "Dishwasher recycling drop-off points",
  "上門清走洗碗機如何收費？": "上門清走洗碗機收費",
  "可以清走哪些洗碗機？": "可清走的洗碗機種類",
  "清走洗碗機前要準備甚麼？": "清走洗碗機前的準備",
  "哪裏可以自行回收洗碗機？": "洗碗機回收地點",
  "How much does e-waste removal cost?": "E-waste removal prices",
  "Which electronics can we collect?": "Electronics we collect",
  "Recycling, donation or collection?": "Recycling, donation and collection options",
  "What happens to electronic waste?": "Electronic waste after collection",
  "Where can I recycle old electronics in Hong Kong?": "Electronics recycling locations in Hong Kong",
  "上門清走電子廢物如何收費？": "上門清走電子廢物收費",
  "可以清走哪些電子產品？": "可清走的電子產品",
  "如何處理舊電子產品？": "舊電子產品處理方法",
  "電子廢物回收後如何處理？": "電子廢物回收後的處理流程",
  "香港哪裏可以回收電子垃圾？": "香港電子垃圾回收地點",
  "How much does exercise equipment removal cost?": "Exercise equipment removal prices",
  "清走健身器材如何收費？": "健身器材清走收費",
  "Where does my furniture go after collection?": "Furniture recycling, donation and disposal",
  "What else can we collect with your furniture?": "Other items we collect with furniture",
  "清走後，舊傢俬會送到哪裡？": "傢俬回收、捐贈及棄置安排",
  "棄置傢俬時，還可以一併清走甚麼？": "可與傢俬一併清走的其他物品",
  "How much does glass removal cost?": "Glass removal prices",
  "清走玻璃如何收費？": "玻璃清運收費",
  "How much does bathtub removal cost?": "Bathtub removal prices",
  "What types of bathtubs can we remove?": "Bathtubs we remove",
  "What happens to old bathtubs?": "Old bathtubs after removal",
  "拆走浴缸如何收費？": "浴缸拆除收費",
  "哪些浴缸可以拆走？": "可拆除的浴缸種類",
  "拆走後，舊浴缸會如何處理？": "舊浴缸拆除後的處理方式",
  "How much does junk removal cost?": "Junk removal prices",
  "What types of junk do we collect?": "Types of junk we collect",
  "What happens to your junk after collection?": "Junk sorting and disposal after collection",
  "What types of junk can we collect together?": "Items we can collect together",
  "上門清垃圾如何收費？": "上門清垃圾收費",
  "可以清走哪些垃圾及雜物？": "可清走的垃圾及雜物",
  "清走的垃圾及雜物會如何處理？": "垃圾及雜物清走後的處理方式",
  "哪些垃圾及雜物可以一併清走？": "可一併清走的垃圾及雜物",
  "How much does massage chair removal cost?": "Massage chair removal prices",
  "What if the massage chair is too wide?": "Access for wide massage chairs",
  "上門清走按摩椅要多少錢？": "上門清走按摩椅收費",
  "按摩椅太闊，搬不出門口怎麼辦？": "按摩椅太闊時的搬運安排",
  "How much does mattress disposal cost in Hong Kong?": "Mattress disposal prices in Hong Kong",
  "What condition can the mattress be in?": "Mattress condition guide",
  "What if my mattress won’t fit in the lift?": "Mattresses too large for the lift",
  "上門清走床褥要多少錢？": "上門清走床褥收費",
  "床褥有污漬或發霉，可以清走嗎？": "有污漬或發霉的床褥清走安排",
  "床褥太大，放不進升降機怎麼辦？": "床褥放不進升降機的搬運安排",
  "How much does microwave removal cost?": "Microwave removal prices",
  "Which microwaves can we collect?": "Microwaves we collect",
  "Where can I recycle a microwave myself?": "Microwave recycling drop-off points",
  "上門清走微波爐如何收費？": "上門清走微波爐收費",
  "哪些微波爐可以回收及棄置？": "可回收及棄置的微波爐",
  "哪裏可以自行回收微波爐？": "微波爐回收地點",
  "How much does outdoor furniture removal cost?": "Outdoor furniture removal prices",
  "How much does piano removal cost?": "Piano removal prices",
  "Can the government collect my old piano?": "Government recycling rules for pianos",
  "棄置鋼琴收費是多少？": "棄置鋼琴收費",
  "環保局會上門回收鋼琴嗎？": "政府回收服務與舊鋼琴處理",
  "How much does pool table removal cost?": "Pool table removal prices",
  "清走桌球枱如何收費？": "桌球枱清走收費",
  "厚石板桌球枱如何拆運？": "厚石板桌球枱拆運方法",
  "How much does printer removal cost?": "Printer removal prices",
  "上門清走打印機如何收費？": "上門清走打印機收費",
  "How much does fridge removal cost?": "Fridge removal prices",
  "Can I get free fridge collection in Hong Kong?": "Free fridge collection eligibility in Hong Kong",
  "上門清走雪櫃如何收費？": "上門清走雪櫃收費",
  "有免費上門回收雪櫃服務嗎？": "免費上門回收雪櫃的條件",
  "How much does renovation waste disposal cost?": "Renovation waste disposal prices",
  "Which materials can we clear?": "Materials we clear",
  "清走裝修廢料如何收費？": "裝修廢料清運收費",
  "可以清走哪些裝修廢料？": "可清走的裝修廢料",
  "How much does scrap metal removal cost?": "Scrap metal removal prices",
  "Can I sell, recycle or dispose of scrap metal?": "Selling, recycling and disposing of scrap metal",
  "What types of metal can we collect?": "Metals we collect",
  "What happens to scrap metal?": "Scrap metal after collection",
  "Where can I recycle metal myself?": "Metal recycling drop-off points",
  "清走廢金屬如何收費？": "廢金屬清運收費",
  "廢鐵可以出售、回收或棄置嗎？": "廢鐵出售、回收及棄置方式",
  "可以回收哪些廢金屬？": "可回收的廢金屬",
  "清走廢金屬前要準備甚麼？": "清走廢金屬前的準備",
  "廢金屬回收後如何處理？": "廢金屬回收後的處理流程",
  "哪裏可以自行回收金屬？": "金屬回收地點",
  "How much does sofa removal cost?": "Sofa removal prices",
  "What if the sofa won’t fit through the door?": "Sofas too large for the doorway",
  "上門清走梳化要多少錢？": "上門清走梳化收費",
  "梳化太大，搬不出門口怎麼辦？": "梳化搬不出門口的處理方法",
  "How much does table removal cost?": "Table removal prices",
  "How much does TV removal cost?": "TV removal prices",
  "上門清走電視如何收費？": "上門清走電視收費",
  "How much does tyre collection cost?": "Tyre collection prices",
  "Which tyres need assessment?": "Tyres requiring assessment",
  "清走車胎如何收費？": "車胎清運收費",
  "哪些車胎需要先評估？": "須先評估的車胎種類",
  "How much does trampoline and playset removal cost?": "Trampoline and playset removal prices",
  "清走彈床及遊樂設施如何收費？": "彈床及遊樂設施清走收費",
  "How much does household rubbish removal cost?": "Household rubbish removal prices",
  "What household items can we collect?": "Household items we collect",
  "Where can I take household waste?": "Household waste drop-off locations",
  "清走家居垃圾如何收費？": "家居垃圾清運收費",
  "可清走哪些雜物？": "可清走的雜物",
  "How much does treadmill removal cost?": "Treadmill removal prices",
  "清走跑步機如何收費？": "跑步機清走收費",
  "跑步機如何搬出門口？": "跑步機出入門口的搬運安排",
  "How much does wardrobe removal cost?": "Wardrobe removal prices",
  "上門拆衣櫃及清走要多少錢？": "上門拆卸及清走衣櫃收費",
  "How much does washing machine removal cost?": "Washing machine removal prices",
  "Can I arrange free recycling in Hong Kong?": "Free recycling eligibility in Hong Kong",
  "上門清走洗衣機如何收費？": "上門清走洗衣機收費",
  "香港有免費回收服務嗎？": "香港免費回收服務的條件",
  "How much does garden waste removal cost?": "Garden waste removal prices",
  "What garden waste can we collect?": "Garden waste we collect",
  "清走園藝廢物如何收費？": "園藝廢物清運收費",
  "How much does oven removal cost?": "Oven removal prices",
  "Which ovens can we collect?": "Ovens we collect",
  "Where can I recycle an oven myself?": "Oven recycling drop-off points",
  "上門清走焗爐如何收費？": "上門清走焗爐收費",
  "哪些焗爐可以回收及棄置？": "可回收及棄置的焗爐",
  "清走焗爐前要準備甚麼？": "清走焗爐前的準備",
  "哪裏可以自行回收焗爐？": "焗爐回收地點"
};
const directHeadingDigests = {
  "/air-conditioner-removal/": {
    "media": "96d924c8c019c1548b5e2c55cb5b86fc0a79052d50935cb46e6d95496b56743e",
    "links": "716276c98b0614f5a0e79f95a78c3fe07c9ab41a6dfb96e1074ade8012ad80e2",
    "headings": [
      "How Air Conditioner Removal Works",
      "Air Conditioner Removal Fees",
      "Air Conditioners We Collect",
      "Window Unit Dismantling",
      "Air Conditioner Recycling",
      "Air Conditioner Removal FAQs",
      "Contact Info"
    ],
    "answers": "87944d209cb761172faaa0bc4a64f3aa103664119e2551cde587548a257ab004",
    "copy": "874f3a20098077ec9834e1db1294e8e30e325d579f87a1c3bc72deb017e3181c"
  },
  "/zh/棄置冷氣機/": {
    "media": "179528aed5f78db21b7dbc36604ef45f76b23c9e3159e70dfd74f9408713dfc4",
    "links": "4eaf866da1cec2db1c5cce80b6e457c4d8645ca3e4f9738482cb5b6dd40c8692",
    "headings": [
      "清走冷氣機流程",
      "上門清走冷氣機收費",
      "可清走的冷氣機種類",
      "窗口式冷氣機拆卸",
      "冷氣機回收",
      "冷氣機清運常見問題",
      "聯絡資料"
    ],
    "answers": "9ce501c407a1ab44f261793efd85bb8136056552fdbb2208f99b01a1faaba993",
    "copy": "1531ac9f86a28120d0ca8ce0f100d82fbfc531aebab532a514c69cde7a0b5e55"
  },
  "/appliance-removal/": {
    "copy": "9313fd2a5f44c96b2adc7c904b3dc91dc719f0c9d4f52875983f4187f4460fab"
  },
  "/zh/棄置電器/": {
    "copy": "48c49f2dfa48e417f588b20b6df4ee65ef72e5555c65ae4b06f227dbdbda7556"
  },
  "/bbq-grill-disposal/": {
    "copy": "c575d0796c83f856b3a615e49b8bc2252d099037beef37fb4926275e441f1ed3"
  },
  "/zh/棄置燒烤爐/": {
    "copy": "91c8e0c7c2c982d223b43f2f821d3deb41b11b16de9b57dee3d2a06641b11c7d"
  },
  "/bed-removal/": {
    "copy": "e12fd51dae2b838a8b436915e2cc3d865cafa2193441fba6e6204a4aa774cf88"
  },
  "/zh/棄置床架/": {
    "copy": "8aa03d66a1b3b4d8c0d0dab754efe1f3c700dbd97ff9de351d6cce5183fc1d8e"
  },
  "/bicycle-removal/": {
    "copy": "083096e925d64c3ac6e587209eb9276d5c6d10f3b9cddfd5b67498f3f8f8f596"
  },
  "/zh/棄置單車/": {
    "copy": "229e0c38f2213dbcc025525af71d0ba597b7821ed55e55162ea1cd64ab738738"
  },
  "/carpet-removal/": {
    "copy": "c0d80e270cf3bd4ab04612cc6b1fa84643cc0c8d84cc64cab580a3c878f390db"
  },
  "/zh/棄置地毯/": {
    "copy": "9efef8b86f9b20f151df203ee87e3d3b19e4742ae1babb9258f86900f64eb502"
  },
  "/computer-recycling/": {
    "media": "106bf7ab293d607e2c02c0bcf4be79be0dbd0b81978adc147fc72399d2a82163",
    "links": "2d8126266574f56da9cd93f09b7ef8ecbfab9be61b21af4fbfd7c5a4ead80bbc",
    "headings": [
      "How Computer Removal Works",
      "Computer Removal Fees",
      "Computers and Monitors We Collect",
      "Office and School Computer Clearance",
      "Computer Recycling",
      "Computer Recycling FAQs",
      "Contact Info"
    ],
    "answers": "728f991beebd08d0030e46d5c87d9460334f81cce7fc97ac3ffd5d7cd57dbe83",
    "copy": "56bd4b52eaa2739c7dcba72950dd94bdc29eae121df291f09a52732ed24a33ab"
  },
  "/zh/棄置電腦/": {
    "media": "142afd7ec8bb5003299e1dfd6c4322546d88250d775b14046668f6b5e8f57401",
    "links": "698114d84f54dee2832bb3d72c008211794534898cfe99a6cead3ce825fff561",
    "headings": [
      "清走電腦流程",
      "上門清走電腦收費",
      "可清走的電腦及螢幕",
      "寫字樓及學校批量回收電腦",
      "電腦回收",
      "電腦清運常見問題",
      "聯絡資料"
    ],
    "answers": "4ed73e189362001d4e8db2326a7a0968386127fc43815a9e4ae5ed12def85444",
    "copy": "dd61ecedeedc8e03907bb5bab5a8f06e58b237895b24ffc31fa3ce9998d687b8"
  },
  "/dishwasher-removal/": {
    "media": "52c64781c1c2985d4e20e2ce32c324520b06a9ef1a383278c2c20b52a8d3ce1d",
    "links": "cc9081d329fe1c23f301e945927b483c8498f0b532de5a702b7c26599ba2ab4e",
    "headings": [
      "How Dishwasher Removal Works",
      "Dishwasher Removal Fees",
      "Dishwashers We Collect",
      "Built-in Dishwasher Removal",
      "Water and Power Connections",
      "Commercial Dishwasher Removal",
      "Dishwasher Recycling",
      "Dishwasher Removal FAQs",
      "Contact Info"
    ],
    "answers": "c6b0b9bfb938034019a95ef3b7665040bd87de0f6778accf78524b89e35eab6b",
    "copy": "b80bbafd5c712e70cacf26cefba5692542492e299b538d507c9c5be2cac2a2fc"
  },
  "/zh/棄置洗碗機/": {
    "media": "7bf7a373a11ef4607ea9649fb75d5c15be64290208eb801fbff068f929cd22f9",
    "links": "124696e4c5041b7098d2588e5f7e02c22ae02d197c69f0b22f4b5a1c62933930",
    "headings": [
      "清走洗碗機流程",
      "上門清走洗碗機收費",
      "可清走的洗碗機種類",
      "嵌入式洗碗機拆卸",
      "洗碗機接駁安排",
      "商用洗碗機清走服務",
      "洗碗機回收",
      "洗碗機清運常見問題",
      "聯絡資料"
    ],
    "answers": "8a119e01c5742d1eb6e8d815501a86ad9fbadda48ebde13a57d33896134b59d2",
    "copy": "bd7de8372dc2b35665c2d1a88b27ae4647f31628736831930b9a244c60ce64fa"
  },
  "/electronic-waste-disposal/": {
    "copy": "21af4fd4663faa671b8cc4a282db30b2af8c15c1b9d9c5fe49964a4396a8f611",
    "headings": [
      "How e-waste collection works",
      "E-waste removal prices",
      "Electronics we collect",
      "Office electronics and IT equipment",
      "Recycling, donation and collection options",
      "Electronic waste after collection",
      "Electronics recycling locations in Hong Kong",
      "E-waste collection areas",
      "E-waste disposal FAQs",
      "E-waste disposal guides",
      "Get a free e-waste disposal quote",
      "Contact Info"
    ],
    "answers": "bd71cfa25eb8af0689aba1b300e8a0fdcf4fc90e78ba7ee76806ea18e520cfbe"
  },
  "/zh/棄置電子廢物/": {
    "copy": "f6dd6f625dfa1ef071392818e4b5bada09e5152a0cfe179c7432f836b5baad3f",
    "headings": [
      "上門清走電子廢物的流程",
      "上門清走電子廢物收費",
      "可清走的電子產品",
      "寫字樓電子設備清理",
      "舊電子產品處理方法",
      "電子廢物回收後的處理流程",
      "香港電子垃圾回收地點",
      "電子廢物服務地區",
      "電子廢物清運常見問題",
      "電子廢物處理指南",
      "查詢電子廢物清運報價",
      "聯絡資料"
    ],
    "answers": "a029cb7845c63107ebdf7736038e78ce3f47f1994b4def385e891fdeb430c20d"
  },
  "/exercise-equipment-removal/": {
    "copy": "bd7a8ec21c54b60470107ee36c9042fafa84447b2bf0478dc31adb3289bea8ec"
  },
  "/zh/棄置健身器材/": {
    "copy": "ec3de33a174731527259295a1100c4775f11042167db80a21a7cf84eaeda9124"
  },
  "/furniture-disposal/": {
    "copy": "476c8f88b869e2fa873644164d281ff84fc55fad66cb447a65484cc251f13127"
  },
  "/zh/棄置傢俬/": {
    "copy": "25e5bc819cc2b85a68700713353ca8fb3f5f821ab17a530123d6956fad84d843"
  },
  "/glass-removal/": {
    "copy": "755f0bd3ed4a37bcd43f438a1c39fc764b0bb934b9fb6cbae83d583ab65a1898"
  },
  "/zh/棄置玻璃/": {
    "copy": "bf7a902c965ebde118eedc6a6cf49008c78f1afc40a70d26b806e86b4bb7bce8"
  },
  "/hot-tub-removal/": {
    "copy": "cd4d69c70e5715d6936798109a52a0e9ee415d52268f737d24a960ed45c53921"
  },
  "/zh/棄置按摩浴缸/": {
    "copy": "8a484693ef9050fd5af94f9b9dd3cfa3b6912ef91be6ee8db9d31b24355fca1a"
  },
  "/junk-removal/": {
    "answers": "a560f17ef8e6408d08687d8a1f53057128dc855f3755c8d04c4a71da7c9df831",
    "copy": "fec54aa0bf8e004de761d508792478e6b5890302696f3d53a7bbb8293d9ea372"
  },
  "/zh/清理垃圾/": {
    "answers": "45c294d0913e24905026bbb33ab71f73aa596a327f6391de0420ee075069220c",
    "copy": "a75502c6418a2112785cc9a3aa8abf7233ed1c3555e6e686eb250a4b8a3d318a"
  },
  "/massage-chair-disposal/": {
    "copy": "8c7d6d23c3ca2b87abc4fd3f08e396d7e12ee6f5abb1af86c2312c99f2f5ce4f"
  },
  "/zh/棄置按摩椅/": {
    "copy": "7e74f877e5d8373ed3ed79528b77ed290e126054b10294e8ad21902c81dd97f6"
  },
  "/mattress-disposal/": {
    "copy": "8a556fdae45b605ca975a6b746d1fcddbc5b5cefbab5c3e522603d2a91f65a5d"
  },
  "/zh/棄置床褥/": {
    "copy": "2ea23c797130b122ec4cefdeabce62cf6a0d48368bffbe22fc511099baf5217d"
  },
  "/microwave-disposal/": {
    "media": "eeed56852ab4a952a70c50f8e57a4158414476c4f71aa28708ba38f88a58544a",
    "links": "f85b0ed1818a7db8b88850e1ea2f7e5cc638f713a1467a19b1107c957dc5ced0",
    "headings": [
      "How Microwave Disposal Works",
      "Microwave Disposal Fees",
      "Microwaves We Collect",
      "Built-in Microwave Removal",
      "Microwave Recycling",
      "Microwave Disposal FAQs",
      "Contact Info"
    ],
    "answers": "e210e3f496cca9d9b7db18b105c9eea60ae5176a85a305dc59775f0f576f43c3",
    "copy": "d99e39d4bcb13ae0f55135960b20295550bee1409a0af00b682b0ba9da2f919d"
  },
  "/zh/棄置微波爐/": {
    "media": "67b10afc6146b8fefb9530798d5ffa64899af6f338ab950c60b37fcf1241fbae",
    "links": "26e1b607a3b7c59b400e6a1e59db66b06b07597910f2e23731fcb36ee92be2d6",
    "headings": [
      "清走微波爐流程",
      "上門清走微波爐收費",
      "可清走的微波爐種類",
      "嵌入式微波爐拆卸",
      "微波爐回收",
      "微波爐清運常見問題",
      "聯絡資料"
    ],
    "answers": "1507e592704c50ef2c298d7f8ed919d00c8016e246f3bedeef5d7c42c3c66f2f",
    "copy": "41f87a0de9fd5fe1ce82a8bed5bc309f5462f27dd8a6b134e4c0d1c0043cc689"
  },
  "/outdoor-furniture-removal/": {
    "copy": "abdda2e5054bb4698dbc0e9f33135d63f9a4faa3e0377bb33a6d7578ffaddd33"
  },
  "/zh/戶外傢俬棄置/": {
    "copy": "9598601a193fbe359d457ed27bbc347808461694194439ce063fba8f3247c59e"
  },
  "/piano-removal/": {
    "copy": "2132a3381244e5ceaaa0c8369ee5e76f1f2dad84b4e95e091595de2e05e81349"
  },
  "/zh/棄置鋼琴/": {
    "copy": "a58a1abf98537f4509d67839a97715835b1749ff7f0205eee5e4e8d77389b59b"
  },
  "/pool-table-removal/": {
    "copy": "55c01fdaf6c7f40239b6e7d7f48e5940c6518ad7463954003f0e57ef4663afc5"
  },
  "/zh/棄置桌球枱/": {
    "copy": "2c6a26b6899923b6482e8345a66257df82beb10a6dd5c68f4f79cdc1b6906121"
  },
  "/printer-recycling/": {
    "media": "ed26699f9e81b3b0c7dba06cbda75c245b8ea2bb8b6279d162b01517240d29de",
    "links": "5fbd77844929273acf5f54d10b37e3c63980ca5dfbd636cd01fbd7072b29a402",
    "headings": [
      "How Printer Removal Works",
      "Printer Removal Fees",
      "Printers and Copiers We Collect",
      "Office Printer and Copier Removal",
      "Printer Recycling",
      "Printer Recycling FAQs",
      "Contact Info"
    ],
    "answers": "c650fae747f2601341d31388e456beb2dc5db66e5537840881ee25ef394d14f7",
    "copy": "75f668fa100d229d87d43182951dd22c5c9938b69107ca40f8d74fa7fd07bed4"
  },
  "/zh/棄置打印機/": {
    "media": "2743a3aa68cf6d82c7ced8bc4ec066214d4a5ba0b901d330e6939a5f3fe09bf9",
    "links": "9393172fa79f82e152ae4a823524cbfb85ae179b0cf7b74ee714f9e8a5f3732a",
    "headings": [
      "清走打印機流程",
      "上門清走打印機收費",
      "可清走的打印機及影印機",
      "辦公室打印機及影印機回收",
      "打印機回收",
      "打印機清運常見問題",
      "聯絡資料"
    ],
    "answers": "d102447ced928b800eed90265c033471add0133533c0e4f6406d8dc876a6837b",
    "copy": "da3cdf65057fd26418f9b5056e257e03ed2b2e710de3472b70407139c204803f"
  },
  "/refrigerator-removal/": {
    "media": "6738a028fa8817df2ac0f6b80808d52343bce3fff4ef13f809c1a9389675aaa9",
    "links": "fbc6613680064f516107d3c40a95aa1d18afaee5c3e1b1ac6fe1605ca5441558",
    "answers": "ef3acaadaf6bb697f87d0d8bf35ed4b9e7ffcf89f3fcd823c79a32a1966a5407",
    "copy": "25cc858f4a1cefdb9a6d04eb2bb72e0d85586060d616078fc8cee66f67ba1bf8",
    "headings": [
      "How Fridge Removal Works",
      "Fridge Removal Fees",
      "Fridges and Freezers We Collect",
      "Built-in Fridge Removal",
      "Commercial Fridge Removal",
      "Fridge Recycling and Reuse",
      "Fridge Collection Areas",
      "Fridge Removal FAQs",
      "Related Guides",
      "Get a Free Fridge Removal Quote",
      "Contact Info"
    ]
  },
  "/zh/棄置雪櫃/": {
    "media": "fb5f89c8abfd8b10ffcb1b893c05d81c0d5208942a89b62b591c478988ca3a54",
    "links": "0f7a273477016ab333bc4838669c49ae02dc6876c8bb26636182dfbc82a2d6b6",
    "answers": "bdb525257c3c9c49e68231dc4bde39429e94f3b6e2079560c1a760d398e924f7",
    "copy": "53c04f792298b841c0e9055908619eb439331764e205e607b7526e09415b554b",
    "headings": [
      "清走雪櫃流程",
      "上門清走雪櫃收費",
      "可清走的雪櫃及冰櫃",
      "嵌入式雪櫃拆卸及棄置",
      "商用雪櫃回收及棄置",
      "舊雪櫃回收與重用",
      "雪櫃回收服務地區",
      "雪櫃回收常見問題",
      "相關指南",
      "免費查詢雪櫃清運報價",
      "聯絡資料"
    ]
  },
  "/renovation-waste-disposal/": {
    "media": "01836623cf286d3d010867ce968c33d7b66593b00c5e035865a2a128263dd28e",
    "links": "cdcfa87f74833bacfec7017111c126589fca711da34e419eec415a1e013b71c3",
    "headings": [
      "How Renovation Waste Collection Works",
      "Renovation Waste Disposal Fees",
      "Types of Renovation Waste We Collect",
      "Loose and Bagged Renovation Waste",
      "Commercial Renovation Waste Removal",
      "Renovation Waste Recycling and Disposal",
      "Renovation Waste Disposal FAQs",
      "Contact Us"
    ],
    "answers": "2bd45dd61bad86f8e5ca6d7ffd03b7e1f6edbe60a30eea3426f2d69644d71f36",
    "copy": "8824c49966d859be8cccd1ab0ea30d51c106f75878664fcc7a437b3a54a5e69a"
  },
  "/zh/清理裝修廢料/": {
    "media": "949875fcfe4fbae837b8c1315d86a4bb774858864384a38f326191348bcafb20",
    "links": "c042ff62d1f8e5172293b24599366c7bcc7d7fd61820148bbbba0696b1fe77ba",
    "headings": [
      "清走裝修廢料流程",
      "裝修廢料清運收費",
      "可清走的裝修廢料種類",
      "散裝及袋裝裝修廢料",
      "商業裝修廢料清運",
      "裝修廢料回收與處理",
      "裝修廢料清運常見問題",
      "聯絡我們"
    ],
    "answers": "585528333d62209ee852f9e24f727e3876a3629aba0178ee3a494d0b9ad32728",
    "copy": "6a0048f5e0cb891c0427be55b368d4c7ca49337f3a4e22045c45482782f963bb"
  },
  "/scrap-metal-disposal/": {
    "copy": "58216804590e01c2634cf0af2fc732f54378311c987c840c25cb128de0faadc7"
  },
  "/zh/棄置廢金屬/": {
    "copy": "7107748f7d457c3c0824d8dab1567798b97b559aa9c14069f8656f44bf06bae6"
  },
  "/sofa-removal/": {
    "copy": "847e1085789a9ffd8cc0a4d929effeb861c269f6fca11b70987aaaca6719a083"
  },
  "/zh/棄置梳化/": {
    "copy": "47a01fc103554bf12d3e5fe776f876680bc3532fb6e0a2e71c76fd19c204f46d"
  },
  "/table-desk-removal/": {
    "copy": "ca9a0bedd418f97ad4534e6c8843b33ce9341dc56cc6581f2f0153faf89765ce"
  },
  "/zh/棄置桌子與書桌/": {
    "copy": "22a51d38d3f8c7fca91443870137d65e6585be6273c6a931124cd3526b90c9e0"
  },
  "/television-removal/": {
    "media": "0d5ad7b270303c5591033b5b95170973637c568eabcc1445c0e1bae8a71c2b82",
    "links": "82cc2c17d08948ad51e0796f0b3f42c1f346e94adb1c5de3a5471551826ba5aa",
    "headings": [
      "How TV Removal Works",
      "TV Removal Fees",
      "TVs and Accessories We Collect",
      "Wall-mounted TV Removal",
      "TV Accessories and Electronics",
      "TV Recycling",
      "TV Removal FAQs",
      "Contact Info"
    ],
    "answers": "e920ba496ad9b2863b638e780152cd720c5fdf2cfe2d486102a7a28529d3aaad",
    "copy": "f5c1fa3be80d19b3347b76e829f6caa50b8102caab590f8c1f2c3374d494c8c6"
  },
  "/zh/棄置電視/": {
    "media": "3714ffea354e2983616a570ae6fa19e0589bcf483ecae8e30154ca62213b7242",
    "links": "af4b95b157f45f22759adca5006a975059979ab97eaf7239347746188ba8f572",
    "headings": [
      "清走電視流程",
      "上門清走電視收費",
      "可清走的電視及配件",
      "掛牆電視拆卸",
      "電視配件及電子產品",
      "電視回收",
      "電視清運常見問題",
      "聯絡資料"
    ],
    "answers": "a4872dc11c0468dd179e6f7148e3a642cbf7976a2b7d8c4f7eb0763bdb759297",
    "copy": "0c99b04104ee5171a875171f533d0cfab4cb25150ad555e88eb86ef1aaa33136"
  },
  "/tire-recycling/": {
    "copy": "092c0ab100a0910982ca7ca20952d9532b23f9b2d3192630baff9b40c6faa953"
  },
  "/zh/棄置車胎/": {
    "copy": "a7c86aa089b3ee85b16d21660f0ce82eca99d173f0e447fcdf530db32b46edf9"
  },
  "/trampoline-playset-removal/": {
    "copy": "4e1fbd549a87658ca1eb5fa60a1a3310cf93e919a24c2998df30d70353bdfb3c"
  },
  "/zh/棄置彈床及兒童遊樂設施服務/": {
    "copy": "b91b536e3122a4900fb3aacd06d2f56dde7f74154862f38e198c76c209542f4b"
  },
  "/trash-removal/": {
    "copy": "b33084115e7faacdd45064c2040195695b27d235d92effe290bb77d19a145e6b"
  },
  "/zh/家居垃圾處理/": {
    "copy": "21ad146bb03943f58b3f6b777ba9c83a5636bf36ab682c9ff6f656434bfe4c65"
  },
  "/treadmill-removal/": {
    "media": "c0f28411902ef4163196dbb144445fa08556a5ea53418298ca49bcefcfe6bb4f",
    "links": "3c2e91dd6f9e1b146b336c3062803b50ad042c673cc71a98dc7942f79efdd029",
    "headings": [
      "How Treadmill Removal Works",
      "Treadmill Removal Fees",
      "Types of Treadmills We Collect",
      "Treadmill Dismantling",
      "Commercial Treadmill Removal",
      "Treadmill Recycling and Disposal",
      "Treadmill Removal FAQs",
      "Contact Us"
    ],
    "answers": "002a1784d18d340a0727839c74e84fc80765f6c365588e7619d083467b2e3bea",
    "copy": "2b4ad34681f02715af487f921bab96d5dfad4993dffa2782059e0f24bfffd124"
  },
  "/zh/棄置跑步機/": {
    "media": "731495198c27265478a641037466051c99236b750f3ca44b878bdb5d7fe43b74",
    "links": "1779acf0dbfb50b5885a8b6ff90988f32b51664c268a3d467271934d6e5f2d33",
    "headings": [
      "清走跑步機流程",
      "上門清走跑步機收費",
      "可清走的跑步機種類",
      "跑步機拆卸",
      "商用跑步機清運",
      "舊跑步機回收與棄置",
      "棄置跑步機常見問題",
      "聯絡我們"
    ],
    "answers": "b787149e02472a87f37924b4eb2b04f12ad23c59443f4975db242f2c8dcdf15b",
    "copy": "bd8713e8b47a2d7c3755d0437840657de82f65cb4444ff7dc29ee1bdb57d4d6b"
  },
  "/wardrobe-removal/": {
    "copy": "c0f2411e19b0e46449bdee97d44e15e3761a7628c8c6077d0645cad96b4a3579"
  },
  "/zh/棄置衣櫃/": {
    "copy": "28d4d485735ea592f27e66a1029312c3ea59524e832f8838227005300c53c43e"
  },
  "/washer-dryer-removal/": {
    "media": "9e16ecff09a4c2a2a8c45563c9e5c3b2fff81e5bdc60fa540fbabf9024d11e64",
    "metadata": "48162d76225d3340c671c6d37e2480f4b98296260e7be0e8d1833d05188ae890",
    "links": "30f2f530e10eee7a0157740a235c0717a263564d79d1b5d13aa6b96c199eb2d4",
    "answers": "0230133a015e2134f1cf617a503ed2d30c0599e825e097730ad9c16a44d94541",
    "copy": "8a5b3bdf3b9071f64da8c4a36888a01346ea290f89e4c14ea4f0435a647bb8a5",
    "headings": [
      "How Washer and Dryer Removal Works",
      "Washer and Dryer Removal Fees",
      "Washer and Dryer Types",
      "Hose and Power Connections",
      "Stacked Machines and Tight Spaces",
      "Washer and Dryer Recycling",
      "Washing Machine and Dryer FAQs",
      "Contact Info"
    ]
  },
  "/zh/棄置洗衣機及乾衣機/": {
    "media": "d8a054b066367a0a3ac15be41bf54273a1d06e174666ae7989dd05b15106e63e",
    "metadata": "361ab676a69b22a9cd84d2e12a161731d003a3b514e6df787a40fed0b155c0b8",
    "links": "79d6beb8694787aef43cc92f07054427b0374facd08f97291f7f530492b44ba7",
    "answers": "235a4a987ad5992947e940dfb1c6a679ae710ba67c6bf08616cf5a5ccc2abfd7",
    "copy": "8d1b159cb49f6f5649a6695d48b7fa9703eca17e441fb1dbe91c8625f6866ced",
    "headings": [
      "清走洗衣機及乾衣機流程",
      "上門清走洗衣機及乾衣機收費",
      "洗衣機及乾衣機種類",
      "水喉及電源接駁",
      "疊放式機組及狹窄位置",
      "洗衣機及乾衣機回收",
      "洗衣機及乾衣機清運常見問題",
      "聯絡資料"
    ]
  },
  "/yard-waste-removal/": {
    "copy": "de725f20a91e6b395c9432d19ebd7f877a8c605a1806280dd1ac37e110095e7d"
  },
  "/zh/清理園藝廢物/": {
    "copy": "97d12be42db201fef9df10b7d5e65db9072fa56e1520f23892a42db1deb80da1"
  },
  "/oven-removal/": {
    "media": "315108a8b146259965ca0e59558965f45aa51d3b4f28650ce49c2d6b7f7d5563",
    "links": "4afe1350e047dc4e6816ea45fea0ba369b06f9546411744203822a1d711457d8",
    "headings": [
      "How Oven Removal Works",
      "Oven Removal Fees",
      "Ovens We Collect",
      "Built-in Oven Removal",
      "Commercial Oven Removal",
      "Oven Recycling",
      "Oven Removal FAQs",
      "Contact Info"
    ],
    "answers": "006d493747c0b68eee7e64cdde3dc9eb7a9c675bda6cfe3fc16cb827210f520c",
    "copy": "7455648adef17e0eb4106b4f23614c1f335ce2524f33822db8065d0d2cd6cfc2"
  },
  "/zh/棄置焗爐/": {
    "media": "72f60dc97dd4bc34fac4df0c3a285d8366cf186595855f1d51104b31ea625f61",
    "links": "66de913ea5daf62e0be579291cf712286dab3e6e2b5e2901183834836a93bf6e",
    "headings": [
      "清走焗爐流程",
      "上門清走焗爐收費",
      "可清走的焗爐種類",
      "嵌入式焗爐拆卸",
      "商用焗爐拆卸及棄置",
      "焗爐回收",
      "焗爐清運常見問題",
      "聯絡資料"
    ],
    "answers": "7ddb68caa18a13343640f7675490bc6f13460af429bbe29bbdd4b2fdc4695165",
    "copy": "d1161ac52f69cb5fc3f610b49df0f8cdec8517080c8c527d91a2619e39d906de"
  }
};
// Furniture guide consolidation: reviewed before/after variants for cards, links and mattress advice.
const guideConsolidation = {
  "/": {
    "links": "fefff6b7568702bba002183c7a811037793b75b9750bd73baad27222c28bf55d",
    "media": "a69a08df5f2e32f828437759644c87aa9d83c799d2cb37bd361dc326969199f1"
  },
  "/zh/首頁/": {
    "media": "315003930def7a76d2fe82e4646607f5c6d62d8e505ae1b01d807fbe27b88f11",
    "links": "7da9f84f07a4aa72634a6fcaddcf4fb53f2a4fc43ed924e4917d91285a2ad6a0"
  },
  "/furniture-disposal/": {
    "media": "c6acf95fafa55fc7c1d2325d264d9c2282b002396f9fc352c4d923eef391022e",
    "links": "9390d5477f67af722cbf0e56d618e73430a2987df6cae58c9aa9a278186d451c",
    "copy": "f789d57c02637a4383cc4bf18343aa7c36a3555ccfddd5aef49f7119953eeea5"
  },
  "/zh/棄置傢俬/": {
    "media": "cd75c7f60ab613d1c3bfe0c5e872a0199948e419f2eb9b83362ce987d2ed940a",
    "links": "351741a78bce2bd373e666bd8f41f8f92a639a6487e921bc0cae2b879228c3ef",
    "copy": "85a5a29584b9214103dfe96dc59464ea2974b373210583ddcc966d1b1035b9bc"
  },
  "/pool-table-removal/": {
    "media": "d515abe0ca43d7ba8351e6c9894ac50e6a9e3cb1ff0a25a47e51e34d8290e67d",
    "copy": "d5e67c4aa29eeaf6cd00e84d02631fb551360fdcadece5fbffbc6208d4686515",
    "links": "0e28f2a05759a07b421ba5f8c87d5837d350ca8eb52c3d39f00b45430e236d21"
  },
  "/zh/棄置桌球枱/": {
    "media": "6ba42ca951150ceb9f026ff2697e2b25c69bf384b14f4015f059105188fdec6e",
    "copy": "4466ee79150d428e450a4cb8351a510ba7693e906fb15aaa4b23bf833feaff52",
    "links": "e9a83f98702fc47c511726f47e3181bf2982e9329292e1c641d1d99a0ced4f8a"
  },
  "/sofa-removal/": {
    "copy": "c3ecccbaca8ca4cbceafeb7e33543869cf5bec72013a54045142342200ec36ca",
    "links": "ed01935b424138253e11d587559b00a12da08773f7ac3483c1753afe56576795"
  },
  "/junk-removal/": {
    "media": "0cbe7b4541deb3bd8d47f66f7a5835b9f24eb784981d61648fc55a96211f474f",
    "links": "7213b943b41670423d4dd7a950542fe839ee2d98dca15917fe5b2d2b782da932",
    "copy": "edbfab5b29e7d515f348b53c49d1ea516ac60e6ec04417e87e33d4eee151674b"
  },
  "/mattress-disposal/": {
    "links": "1780fcf91793897129411775bd9e8e05fd002f473db859a1d0b9e83877137ab1",
    "headings": [
      "How mattress collection works",
      "Mattress disposal prices in Hong Kong",
      "Mattress replacement and collection",
      "Sizes and materials",
      "Mattress condition guide",
      "Mattresses too large for the lift",
      "Mattress disposal options",
      "Mattress recycling and donation",
      "Commercial and bulk mattress collection",
      "Mattress collection areas",
      "Mattress disposal FAQs",
      "What to send for a mattress quote",
      "Contact Info"
    ],
    "copy": "96cc34bfd3fb41feb95413805d574225cc6089e6f49574d667ccc76567d25323"
  },
  "/outdoor-furniture-removal/": {
    "links": "105494e64233a409bc87827d83a9b6a7ffc0a1575ea1b52a2126c25cf4d8d430"
  },
  "/table-desk-removal/": {
    "links": "ff9f129f83ce1b367f3faf6f23028eee2ff6b796884d39304c65e86dd0dc61dd"
  },
  "/zh/棄置床褥/": {
    "links": "fe36daa7411251f65233c7601bef53910c9cbfb7f660b84aa8d909d8488ff78a",
    "headings": [
      "上門清走床褥的流程",
      "上門清走床褥收費",
      "更換床褥及清運安排",
      "床褥尺寸及種類",
      "有污漬或發霉的床褥清走安排",
      "床褥放不進升降機的搬運安排",
      "舊床褥處理方案比較",
      "舊床褥回收與捐贈",
      "商業及大量床褥清運",
      "上門清走床褥服務地區",
      "棄置床褥常見問題",
      "查詢床褥清運報價",
      "聯絡資料"
    ],
    "copy": "26cd4d5cf7e440235bc690ec971a11e40bc006a7f9ac021ffaeb5912ccf2aa9e"
  },
  "/zh/棄置按摩椅/": {
    "links": "72fc33db1fdbd8e18524ceaf427993d999cc541b69e811a7bd008a7a9908d18d"
  },
  "/zh/棄置梳化/": {
    "links": "add24f9357e9840d887cc04e420196c062d5d3476a9918c3d97789abc89ca7d3",
    "copy": "3780149023bba99c4902cea958cd1a55cd09ec62e7fb164e3e5c1fe771cf2725"
  },
  "/zh/清理垃圾/": {
    "media": "4e25ef3456a6a20eaba0929291ebe706ff214978835583eb3a2f1aa580288d36",
    "links": "9947eed39c187e1e46e4985eae07387900b96cc9f5a7db0e11f54cbdda4041cb",
    "copy": "f66163cf687b342dcb5f001fbb7160a5d27832460a9c6eecbe5c51d7ad230a71"
  },
  "/massage-chair-disposal/": {
    "links": "33aa9c4ad46e44c3db0110b317af2e4245f4702559347ad8e97a9ac91eea29a3"
  }
};
// Nine clearance questions and relocated pricing and appliance terms.
const furnitureQuestions=[
  [
    "How long does a full flat clearance take?",
    "Can I keep some furniture until handover day?",
    "Do I need to be there during the clearance?",
    "Can you remove built-in cabinets and fixed furniture?",
    "What if furniture won’t fit through the door?",
    "Can you collect from a walk-up?",
    "What should I arrange before an office clearance?",
    "Can you remove furniture while I’m moving home?",
    "Can you arrange office reinstatement as part of a clearance?"
  ],
  [
    "全屋清場需要多長時間？",
    "可以保留部分傢俬到交吉當日才清走嗎？",
    "清場當日需要親自到場嗎？",
    "入牆櫃及固定傢俬可以拆走嗎？",
    "傢俬太大搬不出門口怎麼辦？",
    "唐樓沒有升降機，可以清走傢俬嗎？",
    "寫字樓清場前需要辦理甚麼手續？",
    "搬屋及棄置傢俬可以一併安排嗎？",
    "寫字樓清場可以連同還原工程一起安排嗎？"
  ]
];
const clearanceFaqChanges={
  "/furniture-disposal/": {
    "categories": "248b57673f09f5660c1049bdcb90d860d22c472a500b70a4009d08e28cd81d0c",
    "links": "ce3f44b9b00fb627152ff174acc3eb23c0299ad23ebb59cd6da40076058ffca4",
    "answers": "9fbccdac06b3601449bbd6491e210ff683305e16e3da90e48575be233448ed94",
    "copy": "f26a55f650fd4b566da5204512941d2b2ca69d8cc64bba253943ff12472c86b8"
  },
  "/zh/棄置傢俬/": {
    "categories": "badd861a884856eb5f242ebe549192ed3674e7a12c2de48c017b132c6db280a4",
    "links": "aa77b3fe10a54a2d3b94061402be1c21418b3302ed8a3ebe93656accbf6d9ce2",
    "answers": "6df2ccce8c9b0b29a626287fb36145da72d05f1163e84d46c23a2692a4b70a28",
    "copy": "213e8ceed598a9b307cf9fd95be4841cbdde4a56fcddab96421aeb0b194975ee"
  }
};
// 5C-9C–9K: reviewed hero, logos, compact HKCT mark, office links, drafts and disclosures.
// Leave metadata, categories and structured data on their original reference.
const junkBaselines = {
  '/junk-removal/': {
    // Current service tiles replace the old category accordion in both languages.
    categories: '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
    media: 'da0807f905707cd7f1f785fe87e65ce405d629fa6f0e76e658a32f7a3f297c09',
    links: '8e58e94bd8ffd698e3774b3db601cdc974a07ed6708395f3993c5424ea6d14c8',
    headings: ['How Junk Removal Works','Junk Removal Fees','What We Collect','Home and Business Clearance','Full Flat Clearance Before and After','Recycling and Disposal','Service Areas','Junk Removal FAQs','Junk Removal Guides','Contact Us'],
    answers: '7dc02fa17eba9d02e5d4c8377bbcb1e7c6abe2fd255de876064ed9c9ba448599',
    copy: 'ab693ab0ccd5a7ff199b82b68e1798174405d7915591d80d1c7b8c61f1c4b425'
  },
  '/zh/清理垃圾/': {
    categories: '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
    media: '13f39a7288b09a402a81eccc3518b43bb4cb8c7b5332bb4d6e91168e8ea10923',
    links: '9eae78b40ea117295881a20c8e52970c44b94db5540343588752a4756116d60f',
    headings: ['上門清理垃圾流程','上門清垃圾收費','可清走的垃圾及雜物','住宅及商業清場','全屋清場前後對比','垃圾分類及處理','香港服務地區','清理垃圾常見問題','清理垃圾實用指南','聯絡我們'],
    answers: '125c51dc3e2a6ee905699dd9b39991802936279586582263c268410152081ea9',
    copy: '4b333e9a6a335bc9e3f033d9034ebac9c1cb40f8fea69e3fee1708c0028c5992'
  }
};
// 10C–K: review badge, benefits, revised descriptions and hero, seven-field contact and recycling cards.
const applianceBaselines={
  "/appliance-removal/": {
    "media": "8dac360f9a937b9cd88e0c6836294326a2f081afc272243a84b17ffef26a4167",
    "metadata": "3dabb9b11ad4fce55b5308a2d7b67fccee485163cb39408e41b1f6dc7b6939a4",
    "links": "98451d872d32bf819b8e9ba67af28f9cb43348c01156f976da238376d17fefd0",
    "answers": "cc6f9ae16e89a6053a71449b99b022dd31d49f2674283125cec67ad774ad13b7",
    "headings": [
      "How Appliance Removal Works",
      "Appliance Removal Fees",
      "Appliances We Collect",
      "Built-in Appliance Removal",
      "Appliance Recycling and Disposal",
      "Service Areas",
      "Appliance Removal FAQs",
      "Appliance Disposal Guides",
      "Contact Us"
    ],
    "copy": "b7df382e916d3f8f820598f87f8a6345e76d3a9c0a36566b0d4c9a96a2f50f9b",
    "categories": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
  },
  "/zh/棄置電器/": {
    "media": "c0243a496a8e643c4a1dcb07d9e4e6f8e08911601f381a46429e9ba3a7b71676",
    "metadata": "aa7611095fe2abbe200366b9b2bdde427f2f68cc483748f064fe9e73ac13c917",
    "links": "52e3809703d65ea9e65de72ab5eca662f28957acc7ab04ca4e8decd53fb2847d",
    "answers": "9edf2ebd6f5c3877886692f332625bb6335f64ecca6a7edbca2057e35b4b297a",
    "headings": [
      "上門清走電器流程",
      "棄置電器收費",
      "可清走的電器",
      "嵌入式電器拆卸",
      "舊電器回收及棄置",
      "香港服務地區",
      "棄置電器常見問題",
      "舊電器處理指南",
      "聯絡我們"
    ],
    "copy": "9cf3e30c825b20de77be628b2ac94d3535d08c0a44325d26e78197c619ba6db1",
    "categories": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
  }
};
const furnitureRefresh={
  "/massage-chair-disposal/": {
    "media": "0c882d60ecc4e7eaa807229d1618068c87b0f4ac06c2e5c9db9ff89776ab85c8",
    "links": "185e2cb94c6080eeccaa801b094ca7304049075270e2e5676bd96b03b590189e",
    "headings": [
      "How Massage Chair Removal Works",
      "Massage Chair Removal Fees",
      "Types of Massage Chairs We Collect",
      "Massage Chair Dismantling",
      "Massage Chair Removal Case Study",
      "Commercial Massage Chair Removal",
      "Massage Chair Recycling and Disposal",
      "Free Massage Chair Collection",
      "Massage Chair Removal FAQs",
      "Contact Info"
    ],
    "answers": "daf0cc0cae085068eb3e439a7481c4774a428f416b94dfa827086f9efb29c2f7",
    "copy": "9bb26ca252da640c983771bd30a95940d2894e840d9356723bdd9919a7c39980"
  },
  "/zh/棄置按摩椅/": {
    "media": "26bd3441795cb1434b17bde83dbab761d6df5f0654701b0849fb3e5dc5670224",
    "links": "bd0cc3ee8fc7cb4cb4c7bdf5ad1d5d920b61d588216e08ad7b0679c861e35766",
    "headings": [
      "清走按摩椅流程",
      "棄置按摩椅收費",
      "可清走的按摩椅種類",
      "按摩椅拆卸",
      "清走按摩椅實例",
      "商用按摩椅清運",
      "舊按摩椅回收與棄置",
      "免費回收按摩椅",
      "棄置按摩椅常見問題",
      "聯絡資料"
    ],
    "answers": "14609ca3562a0c10f0b48c7d5d4a34f4c55964789cb5e9b2aeffd41588372892",
    "copy": "84b4d6fba1fd7d3b8772ba61a21516a22b8192e82729d85d9b813f6eb2cad8dd"
  },
  "/furniture-disposal/": {
    "categories": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
    "media": "456115eded40c05659e9a5ad67cad328bc0f32abb46c446429fb29361d0900bf",
    "links": "baa2bb70e6e0b2ae68ab669ca73faab0bbfba9d3c13d65b515f455f005d8af25",
    "headings": [
      "How Furniture Disposal Works",
      "Furniture Disposal Fees",
      "Furniture We Collect",
      "Full Flat Clearance",
      "Office Clearance",
      "Shop and Restaurant Clearance",
      "Warehouse Clearance",
      "Furniture Recycling and Disposal",
      "Service Areas",
      "Furniture Disposal FAQs",
      "Furniture disposal guides",
      "Contact Us"
    ],
    "answers": "5a3bb6dc4240310cb2aa90288c299ea129555c27a50707f7aa4f69d1b6dbb0b2",
    "copy": "ee439c0e759147cdcb1e75e12c63b96d908dd0ef883173eaa0a3272d6387f08f"
  },
  "/zh/棄置傢俬/": {
    "categories": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
    "media": "0ebd6691ab5b82ee7ac96e273f1ff1568c5082799c03526fe8e1d7d818c0b57b",
    "links": "2682b46daa87d13e58e565ce571ec06e93267aab0f195aadf2607d03525ffd66",
    "headings": [
      "棄置傢俬流程",
      "棄置傢俬收費",
      "常見棄置傢俬種類",
      "全屋清場",
      "寫字樓清場",
      "商舖及餐廳清場",
      "倉庫清場",
      "舊傢俬回收及棄置",
      "香港服務地區",
      "棄置傢俬常見問題",
      "舊傢俬處理指南",
      "聯絡我們"
    ],
    "answers": "c8e721356ee7b192ba86045c82e371920143cf0fb09844fd9b9406bbc62411a7",
    "copy": "3ea81d9b1edd33c8de26fb018010812051283f9ac8d17e1ab027701a58d1b4cd"
  }
};
function withApprovedChanges(original) {
  const changes = require('./disposal-category-changes.json');
  return Object.fromEntries(Object.entries(original).map(([route, fields]) => {
    const updated = {...fields};
    for(const [field,value] of Object.entries(changes[route] || {})){
      if(routes.slice(0,2).includes(route)||!['categories','media','links','headings','copy','answers'].includes(field)) throw Error('Invalid category change '+route+' '+field);
      if(field in fields)updated[field]=value;
    }
    if(updated.headings) updated.headings=updated.headings.map(label=>directHeadingLabels[label] || label);
    for(const [field,value] of Object.entries(directHeadingDigests[route]||{})) {
      if(field in fields) updated[field]=value;
    }
    // Only the approved hero H1s and Chinese title change these metadata hashes.
    if('metadata' in fields){
      if(route==='/')updated.metadata='bffdf129834ae64ec7a64da954a6156fe195bb45dea2c11b1acb0d8a5f528c97';
      if(route==='/zh/首頁/')updated.metadata='5eb9890a206c71d3b2317a85cffebf99d7b5d0080ba26ac8663f512a7d94f363';
      if(route==='/zh/棄置健身器材/')updated.metadata='a0b4b2fdef581d9f2e5239966dced623fba88f2122ec3022161ba4ce5759e4e0';
    }
    // 5C-4. Donation moves to FAQ, award joins story, EN guide switches to mattress.
    // Check the optional live rating link separately against the review profile.
    if(route==='/' || route==='/zh/首頁/'){
      const en=route==='/';
      if ('links' in updated) updated.links=en?'0c7fdee6c3abe67df2f749c6a418840bd0330445fe1b10f9f2e2b86f0e96b602':'6ae6accad93bade60f273a7e7516a3a413f6cefdab2dce6ece9d48bbd87a1a51';
      // Homepage contact update removes only the duplicate WhatsApp link and its icon.
      if ('media' in updated) updated.media=en?'ea4ccd4c091479f63cc12f8295c3b359bd7dfe617ce7a97a573f169cae7eb829':'4f1b25139cba49f4ac30d40330878b9894a7757670ebbc2db10621673131f493';
    }
    for (const [field,value] of Object.entries(furnitureBaselines[route]||{})) if(field in fields)updated[field]=value;
    for (const [field,value] of Object.entries(guideConsolidation[route] || {})) {
      if (field in fields) updated[field] = value;
    }
    for(const [field,value] of Object.entries(clearanceFaqChanges[route]||{})){
      if(field in fields)updated[field]=value;
    }
    for(const [field,value] of Object.entries(junkBaselines[route]||{}))if(field in fields)updated[field]=value;
    for(const [field,value] of Object.entries(applianceBaselines[route]||{}))if(field in fields)updated[field]=value;
    for(const [field,value] of Object.entries(furnitureRefresh[route]||{}))if(field in fields)updated[field]=value;
    return [route,updated];
  }));
}
const baseline = withApprovedChanges(require("./consistency-baseline.json"));
// Only the parent audit constructs this list, from its verified tree diff.
const scopedUI=process.argv[2]==='--affected-ui';
if(process.argv[2]==='--release-ui')throw Error('Use the affected-page release session. Unscoped release checks are retired.');
const releaseUI=scopedUI || localPreflight;
const affected=releaseUI?new Set(JSON.parse(process.env.SPEEDY_AUDIT_ROUTES)):null;
if(affected && !affected.size)throw Error('Empty affected routes');
// Checked against the full inventory of 871 questions and 24 FAQPage graphs.
// Each row contains question count, graph count, and the corresponding body IDs.
const faqByBody=new Map();
for(const [questions,graphs,ids] of [
  [0,0,'15 3518 4995 6970 7056 8767 zh-terms zh-about zh-blog'],
  [10,0,'3484 3779 zh-pricing'],
  [9,0,'10648 8524'],
  [10,1,'5531 6796'],
  [11,1,'12009 9540'],
  [12,1,'12001 9182'],
  [9,1,'12006 9068'],
  [9,1,'12008 9772'],
  [18,1,'3081 zh-faq'],
  [41,1,'12007 9510'],
  [4,0,'8395 10683 8515 10697 8570 10693'],
  [5,0,'10503 10627 10635 10645 10662 10665 10677 10688 10700 10704 10707 10712 10722 10727 10730 10743 10746 10749 10751 10754 10762 3543 6220 7706 8042 8508 8547 8582 8606 8615 8621 8632 8638 8651 8664 8669 8679 8702 8707 8712 8718 8725 8732 8739 oven-removal oven-removal-zh village-house-moving zh-discovery-bay'],
  [6,0,'10472 10488 10640 10672 10738 10766 10772 8560 8645 8696 office-relocation warehouse-moving'],
  [7,0,'10455 10714 10719 10735 10758 3836 3839 6326 8590 8627 8684 8691 residential-moving'],
  [7,1,'12003 12004 9256 9376'],
  [8,0,'4994 5198 6686 6737 7082 zh-locations'],
  [8,1,'12002 4993 5784 9138'],
  [9,1,'12005 9270'],
  [0,0,'removal-order-guide zh-removal-order-guide'],
  [9,0,'3209 5195 6705 6812'],
])for(const id of ids.split(' '))faqByBody.set(id,[questions,graphs]);
const origin = releaseUI && process.argv[3] || "http://localhost:3000";
if(releaseUI && !/^(?:http:\/\/(?:localhost|127\.0\.0\.1):[0-9]{4,5}|https:\/\/(?:speedy-move\.com|speedy-move-[a-z0-9-]+\.vercel\.app))$/.test(origin)) throw Error('Unexpected UI audit origin');
const pairs = require('../content/language-pairs.json');
const children = require('../content/pages.json').filter(x=>routes.slice(2).includes(x.parentPath));
const bicycle = ['/bicycle-removal/', pairs['/bicycle-removal/']];
const carpet = ['/carpet-removal/', pairs['/carpet-removal/']];
const junk = ['/junk-removal/', pairs['/junk-removal/']];
const records = require('../content/pages.json');
if (carpet.some((path,i)=>records.find(page=>page.path===path)?.parentPath!==junk[i]))
  throw Error("Carpet removal must belong to Junk Removal in both languages");
if (bicycle.some((path,i)=>records.find(page=>page.path===path)?.parentPath!==junk[i]))
  throw Error('Bicycle removal must belong to Junk Removal in both languages');
const items = children.filter(x=>x.parentPath===routes[2]).flatMap(x=>[x.path,pairs[x.path]]);
if(children.length!==18 || new Set(items).size!==18 || children.some(x=>!items.includes(x.path)))
  throw Error('Expected nine paired furniture sub-services');
const appliances=['/appliance-removal/',pairs['/appliance-removal/']];
// Legacy layout suite uses consistency-baseline. Specialist layouts use preservation-reference.

const widths = [320,360,375,390,430,431,438,767,768,799,800,820,1024,1086,1120,1440,1584,1920];
const specialistKeys = ["/dishwasher-removal/","/microwave-disposal/","/oven-removal/","/television-removal/","/computer-recycling/","/printer-recycling/","/electronic-waste-disposal/"];
const recreationPolicies = {
  '/exercise-equipment-removal/': [/commercial gym|商用健身室/i, /weight stack|配重組/, /floor bolts|螺栓/, /Structural work and repairs|結構工程及修補/],
  '/treadmill-removal/': [/manual and motorised|手動或電動/, /side photo showing the incline|卡在傾斜位置/, /rehabilitation|復康/, /cannot accept contaminated|受污染的器材恕不接收/, /reassembly|重裝/],
  '/pool-table-removal/': [/professional snooker|專業英式/, /slate|石板/, /antique|古董/i, /disposal only|只提供拆卸及棄置/, /levelling or felt replacement|校平或更換枱布/],
  '/trampoline-playset-removal/': [/schools and commercial playgrounds|學校及商用遊樂場/, /Concrete foundations|混凝土地基/, /Drain inflatable and above-ground|充氣泳池及地上式泳池須/, /sand depth|沙層深度/]
};
const recreationKeys = Object.keys(recreationPolicies);
const outdoorBatch = {
  '/trash-removal/': [/one bag|一袋/, /one-off|一次性/, /expired groceries|過期食品/, /hazardous|危險物品/, /don’t provide regular|不提供定期/, /non-refundable|不獲退還|不設退款|不會退還|不予退還|概不退還/, /Chinese New Year|農曆新年/],
  '/bbq-grill-disposal/': [/portable grill|便攜式/, /commercial smokers|商用煙燻爐/, /structural work separately|結構的工程另行報價/, /don’t disconnect gas supplies|不提供燃氣拆接/, /or collect LPG cylinders|不收取石油氣瓶/, /approved LPG distributor|認可石油氣分銷商/, /cool completely|完全冷卻/, /charcoal, ash, food and fuel|木炭、灰燼、食物及燃料/, /deep clean isn’t necessary|毋須徹底清洗/],
  '/yard-waste-removal/': [/bagging|入袋/, /soil or sand|泥土或沙/, /stump grinding|磨樹墩/, /root excavation|挖樹根/, /typhoon|颱風/, /Christmas trees|聖誕樹/, /don’t arrange plant reuse|不安排植物轉贈/, /Y·PARK/, /artificial grass|人造草皮/],
};
const outdoorKeys=Object.keys(outdoorBatch);
const outdoorGuides = {
  '/trash-removal/': ["/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#collection-points","/donation/","/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#recycling"],
  '/zh/家居垃圾處理/': ["/zh/香港十大最大垃圾處理場/","/zh/捐贈電器傢俬/","https://www.wastereduction.gov.hk/zh-hk/waste-reduction-programme/green-at-community"],
  '/bbq-grill-disposal/': ["/outdoor-furniture-removal/","/donation/","/pricing/#pricing-inclusions"],
  '/zh/棄置燒烤爐/': ["/zh/戶外傢俬棄置/","/zh/捐贈電器傢俬/","/zh/收費/#pricing-inclusions"],
  '/yard-waste-removal/': ["/outdoor-furniture-removal/","/trash-removal/","/moving/"],
  '/zh/清理園藝廢物/': ["/zh/戶外傢俬棄置/","/zh/家居垃圾處理/","/zh/搬屋/"],
};
async function auditOutdoor(){
  for(const key of outdoorKeys)for(const r of [key,pairs[key]]){
    const response=await fetch(origin+r,{redirect:'error'});
    check(response.ok,r+' HTTP '+response.status);
    const html=await response.text(),doc=parse(html),zh=r!==key;
    checkDisposalSteps(doc,r);
    const parent=zh?pairs['/junk-removal/']:'/junk-removal/';
    check(decodeURI(doc.querySelector('.service-breadcrumb a')?.getAttribute('href')||'')===parent,r+' Junk Removal breadcrumb');
    check(doc.querySelectorAll('header a').some(a=>decodeURI(a.getAttribute('href')||'')===r),r+' missing menu entry');
    const main=doc.querySelector('main');
    if(key==='/bbq-grill-disposal/')check(main.querySelector('a[href^="https://www.emsd.gov.hk/gsp/"]'),r+' LPG distributor guidance');
    main.querySelectorAll('.kind-grid,.home-reviews,script,style').forEach(el=>el.remove());
    const copy=main.text.replace(/\s+/g,' ');
    const area=main.querySelector('#service-areas');
    check(area?.text.includes(zh?'離島地區請於預約前先確認運輸安排':'confirm transport arrangements for outlying islands before booking'),r+' island transport confirmation');
    check(area?.querySelector('a')?.getAttribute('href')===(zh?'/zh/服務地區/':'/locations/'),r+' location link');
    const related=main.querySelector('#furniture-guides');
    check(related?.querySelector('h2')?.text===(zh?'相關服務及指南':'Related services and guides'),r+' related heading');
    const targets=related?.querySelectorAll('.blog-card a').map(a=>a.getAttribute('href'));
    check(JSON.stringify(targets)===JSON.stringify(outdoorGuides[r]),r+' related destinations');
    if(key==='/yard-waste-removal/'){
      const conditions=zh?['重量及體積','另行報價，安排搬運','挖樹根工程須另行評估及報價','費用或會較低']:['by weight and volume','quote separately for taking them','require a separate assessment and quote','may reduce the cost'];
      for(const phrase of conditions)check(copy.includes(phrase),r+' missing '+phrase);
      const epd='https://www.epd.gov.hk/epd/'+(zh?'tc_chi':'english')+'/environmentinhk/waste/manage_facility/ypark.html';
      check(main.querySelectorAll('a').some(a=>a.getAttribute('href')===epd),r+' EPD Y·PARK link');
    }
    for(const rule of outdoorBatch[key])check(rule.test(copy),r+' missing '+rule);
    check(!/gasoline tanks|clockwise|順時針|business hours|營業時間/i.test(copy),r+' obsolete advice or timing');
    preserve(html,r);
  }
}
const recreationRoutes=recreationKeys.flatMap(key=>[key,pairs[key]]);
routes.push(...items.filter(r=>!recreationRoutes.includes(r)), ...bicycle, ...carpet, ...appliances);
async function auditRecreation(){
  for(const key of recreationKeys)for(const r of [key,pairs[key]]){
    const response=await fetch(origin+r,{redirect:'error'});
    check(response.ok,r+' recreation HTTP '+response.status);
    const html=await response.text();
    preserve(html,r);
    checkDisposalSteps(parse(html),r);
  }
}
const quoteRoutes=new Set([...outdoorKeys,...recreationKeys,...specialistKeys,'/appliance-removal/','/carpet-removal/','/bicycle-removal/','/outdoor-furniture-removal/','/furniture-disposal/','/massage-chair-disposal/','/sofa-removal/','/mattress-disposal/','/bed-removal/','/table-desk-removal/','/wardrobe-removal/','/piano-removal/'].flatMap(r=>[r,pairs[r]]));
const errors = new Set(), notes = new Set(), references = new Map(), links = new Map(), covers = new Map();
const check = (ok, message) => { if (!ok) errors.add(message); };
// SiteHeader sets this inline property in its first client effect. Changing
// loading attributes before hydration creates a false server/client mismatch.
async function waitForSiteEffects(page) {
  await page.waitForFunction(()=>document.documentElement.style.getPropertyValue('--scrollbar-half')!=='',null,{timeout:15000});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
}
function monitorHydration(page) {
  page.on('console',m=>{
    if(/hydration failed|tree hydrated but|did not match.*server|server rendered html didn't match/i.test(m.text()))
      errors.add(decodeURI(page.url())+' hydration mismatch');
  });
}
const homeOrder = ['[data-shared^="how-it-works"]','.collection-pricing','.home-reviews','.home-services','.home-items','.home-clearance','.home-trust','#service-areas','[data-shared="faq"]','[data-shared="blog-teaser"]','[data-shared="contact-info"]'];
const serviceOrder = ['#furniture-collection-process','#furniture-quote','.home-reviews','[data-section="haul"]','#collection-scope','#commercial-furniture','#restaurant-clearance','#warehouse-clearance','#commercial-arrangements','#after-collection','#service-areas','#furniture-faq','#furniture-guides','[data-shared="contact-info"]'];

const applianceOrder = [
  ...serviceOrder.slice(0,3), '[data-section="haul"]', '.appliance-ovens', '.appliance-recycling',
  '#service-areas','#furniture-faq','[data-shared="all-kinds"]','#furniture-guides',
  '#quote-checklist','[data-shared="contact-info"]'
];
function inspect({order,home,zh,width,appliance=false}) {
  const q = s=>document.querySelector(s), all = s=>[...document.querySelectorAll(s)];
  const rect = e=>e.getBoundingClientRect(), css = e=>getComputedStyle(e);
  const failures=[], warnings=[], expect=(ok,msg)=>{if(!ok) failures.push(msg)};
  const heads=all('main h2').sort((a,b)=>rect(a).top-rect(b).top);
  expect(heads.length===order.length && heads.every((h,i)=>h.closest(order[i])), 'section order: '+heads.map(h=>h.innerText).join(' | '));
  expect(all('h1').length===1 && rect(q('h1')).top<rect(heads[0]).top && rect(q('footer')).top>rect(heads.at(-1)).top,'hero/footer order');
  expect(document.documentElement.scrollWidth<=innerWidth+1,'horizontal overflow');
  if(home){
    // 15D-AI-5C-4O — customer language and the conditions behind each promise.
    expect(q('.home-venues > strong')?.textContent.trim()===(zh?'客戶信賴':'Trusted by'),'homepage trust label');
    const track=q('.home-reviews .google-track');
    expect(track?.getAttribute('tabindex')==='0' && track.getAttribute('role')==='region' &&
      track.getAttribute('aria-label')===(zh?'Google 客戶評論':'Google customer reviews'),'named focusable homepage reviews');
    expect(q('header a[aria-label="'+(zh?'EN — English':'繁體中文')+'"]'),'language switch accessible name');
    const processItems=all('[data-shared^="how-it-works"] ol li');
    const processCopy=zh ? [
      ['傳送相片','WhatsApp','短片','傢俬或雜物相片','地區','日期'],['免費報價','收齊資料','一般','10 分鐘','視乎檔期','即日'],
      ['輕鬆清走','單位內','視乎檔期','最快','1 小時','15 至 30 分鐘']
    ] : [
      ['Send Photos.','WhatsApp us photos or a short video of your furniture or junk','district','preferred date'],['Get a Free Quote.','details','usually','10 minutes','same-day','when available'],
      ['Sit Back & Relax.','inside','when available','as little as','1 hour','15–30 minutes']
    ];
    processCopy.forEach(([label,...facts],i)=>{
      const step=processItems[i];
      expect(step?.querySelectorAll('strong').length===1 && [...step.querySelectorAll('.whitespace-nowrap')].every(e=>css(e).fontWeight===css(step).fontWeight),'homepage regular timing text '+(i+1));
      expect(step?.querySelector('strong')?.textContent===label && facts.every(t=>step.textContent.includes(t)), 'homepage process '+(i+1));
    });
    const faqRows=all('[data-shared="faq"] details');
    const schema=JSON.parse(q('[data-shared="faq"] script[type="application/ld+json"]')?.textContent||'{}');
    const normal=s=>s?.replace(/\s+/g,' ').trim();
    expect(schema.mainEntity?.length===8 && faqRows.length===8 && faqRows.every((row,i)=>{
      const entity=schema.mainEntity[i];
      return normal(row.querySelector('summary').textContent)===entity.name &&
        normal(row.querySelector('p').textContent)===normal(entity.acceptedAnswer.text);
    }),'homepage FAQ answers and schema');
    const fees=q('.collection-pricing')?.textContent || '';
    expect(fees.includes(zh?'開工前先跟你確認收費。':'We confirm your price before starting.') && fees.includes('HK$980') && fees.includes(zh?'泊車費及愉景灣車輛入閘費':'parking and Discovery Bay vehicle entry fees'),'homepage price confirmation, minimum and exceptions');
    expect((zh?['最低收費','一張梳化或床褥','上落樓梯','拆卸','收據','實報實銷']:['minimum charge','one sofa or mattress','stairs','dismantling','at cost','receipts']).every(t=>fees.includes(t)),'homepage pricing conditions');
    const slogan=q('.home-hero .hero-slogan'),title=q('.home-hero h1'),button=q('.home-hero .cta a');
    expect(slogan && title && button && parseFloat(css(slogan).fontSize)>parseFloat(css(title).fontSize)
      && rect(slogan).bottom<rect(title).top && rect(title).bottom<rect(button).top
      && [slogan,title,button].every(e=>e.scrollWidth<=e.clientWidth+1 && rect(e).left>=0 && rect(e).right<=width+1),
      'homepage slogan, H1 and CTA order or fit');
    const hero=q('.home-hero'), desktop=width>=1024;
    const shade=getComputedStyle(hero,'::before').backgroundImage;
    expect([slogan,title].every(e=>css(e).color==='rgb(255, 255, 255)') &&
      css(button).backgroundColor==='rgb(251, 186, 37)','white hero text and yellow WhatsApp action');
    // Production CSS may reverse the gradient stops or use degrees.
    const upward=shade.includes('to top') || (desktop
      ? shade.startsWith('linear-gradient(rgba(0, 0, 0, 0) 52%, rgba(0, 0, 0, 0.24))')
      : shade==='linear-gradient(rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.3) 58%, rgba(0, 0, 0, 0.6) 78%, rgba(0, 0, 0, 0.78) 100%)');
    expect(upward && (desktop
      ? (shade.includes('to left') || shade.includes('270deg')) && shade.includes('0.52)') && shade.includes('0.24)')
      : shade.includes('0.78)') && shade.includes('0.6)')), 'homepage photo shading');
    const bounds=rect(hero),right=bounds.right-parseFloat(css(hero).paddingRight);
    expect([slogan,title,button].every(e=>{
      const range=document.createRange();
      range.selectNodeContents(e);
      const box=e===button?rect(e):range.getBoundingClientRect();
      return desktop ? Math.abs(box.right-right)<2 : Math.abs(box.left+box.right-bounds.left-bounds.right)<4;
    }),'homepage hero alignment');
  }
  expect(all('.kind-grid details').length===(home?13:appliance?4:0),'category count');
  if(!home && !appliance){
    const viewport=document.documentElement.clientWidth;
    const shortcuts=all('.clearance-nav a');
    const commercialAction=q('#commercial-arrangements .cta a');
    expect(commercialAction && rect(commercialAction).height>=44 &&
      commercialAction.scrollWidth<=commercialAction.clientWidth+1 &&
      getComputedStyle(commercialAction).backgroundColor===getComputedStyle(q('.quote-actions .cta a')).backgroundColor,
      'commercial WhatsApp action size and colour');
    expect(!shortcuts.length && all('.flat-layout img').length===1 && all('.flat-copy > div').length===2 && q('.flat-copy .home-clearance-film') && /4,800/.test(q('.flat-copy strong')?.textContent),'flat video and example fee');
    const tiles=all('.furniture-tiles > a.item-card');
    const cols=width<768?2:3;
    expect(tiles.length===9 && tiles.every((t,i)=>t.querySelector('img') && t.innerText.trim() && t.scrollWidth<=t.clientWidth+1 &&
      Math.abs(rect(t).height-rect(tiles[0]).height)<2 && (i===0 || (rect(t).top===rect(tiles[i-1]).top)===(i%cols!==0)) &&
      Math.abs(rect(t).width-rect(width<768&&i===8?t.parentElement:tiles[0]).width)<2),'nine furniture tile layout');
    const info=all('details.clearance-info');
    expect(info.length===6 && q('#commercial-furniture #office-dismantling') && !q('.office-service-links') && all('#commercial-arrangements details').length===2 && all('#clearance-fees li').length===4 && all('#commercial-furniture .stacked-options li').length===4 && q('#clearance-fees') && q('#commercial-quote-details') && info.every(d=>!d.open && rect(d.querySelector('summary')).height>=44),'six collapsed disposal rows');
    for(const d of info) d.open=true;
    const terms=q('#clearance-fees .faq-a')?.innerText||'';
    expect(/Discovery Bay|愉景灣/.test(terms)&&/receipts|收據/.test(terms)&&/parking|泊車/i.test(terms),'expanded fee exceptions');
    expect(info.every(d=>rect(d.querySelector('.faq-a')).height>0 && d.scrollWidth<=d.clientWidth+1),'expanded clearance rows fit');
    for(const selector of ['#collection-scope','.flat-layout','#commercial-arrangements','#commercial-furniture',
      '#restaurant-clearance','#warehouse-clearance','.homepage-award','.homepage-award figure','#after-collection',
      '.furniture-routes','.furniture-alternatives','.office-comparison-photos']){
      const el=q(selector);
      const expected=Math.min(viewport-32,selector==='.office-comparison-photos'?768:1088);
      expect(el && Math.abs(rect(el).width-expected)<2 &&
        Math.abs(rect(el).left-(viewport-expected)/2)<2,
        selector+' expected centred '+expected+'px, got '+(el?rect(el).width:'missing'));
    }
    for(const d of info) d.open=false;
  }
  const faq=all('main details[name=faq]');
  expect(faq.length===(home?8:appliance?5:9),'FAQ count');
  const schema=all('script[type="application/ld+json"]').map(s=>JSON.parse(s.textContent)).find(x=>x['@type']==='FAQPage');
  if(home||schema) expect(schema?.mainEntity.length===faq.length && faq.every((e,i)=>{
    const item=schema.mainEntity[i];
    return item.name===e.querySelector('summary').textContent && item.acceptedAnswer.text===e.querySelector('p').textContent;
  }),'FAQ schema mismatch');
  const price=q('.collection-pricing,#furniture-quote'), steps=all('[data-shared^="how-it-works"] ol li,#furniture-collection-process > ol > li');
  const orange='rgb(173, 80, 0)';
  expect(steps.length===(appliance?4:3) && steps.every(e=>getComputedStyle(e,'::before').color===orange),'process markers');
  if(!home){
    const photo=rect(q('#furniture-collection-process .how-photo img'));
    const jump=rect(steps.at(-1));

    if(width<800){
      expect(rect(heads[0]).bottom<=rect(steps[0]).top &&
        steps.slice(1).every((e,i)=>rect(steps[i]).bottom<=rect(e).top) &&
        jump.bottom<photo.top && photo.bottom<rect(heads[1]).top,
        'stacked process order: heading, all steps, quote link, photo, pricing');
    }else{
      expect(photo.left>=rect(steps[0]).right && photo.top<jump.bottom && photo.bottom>rect(steps[0]).top,
        'desktop process photo beside steps');
    }
  }
  const process=steps.map(e=>e.textContent).join(' ');
  const payment=faq.map(e=>e.textContent).join(' ');
  expect(/10\s*(minutes|分鐘)/.test(process)&&/1\s*(hour|小時)/.test(process)&&/15.*30/.test(process),'process timing');
  if(!home&&!appliance) expect(price.innerText.includes('HK$980') && /minimum charge|最低收費/.test(price.innerText) &&
    /confirm the price|確認收費/.test(price.innerText) && !/Discovery Bay|愉景灣/.test(price.innerText) &&
    price.querySelectorAll('.stacked-options li').length===4,'visible minimum, inclusions and confirmation');
  else expect(price.innerText.includes('HK$980')&&/Discovery Bay|愉景灣/.test(price.innerText)&&/receipts|收據/.test(price.innerText),'minimum or fees');
  if(appliance){
    const oven=q('.appliance-ovens');
    const photo=rect(oven.querySelector('img[src="/oven-removal/assessment.webp"]'));
    const copy=rect(oven.querySelector('div:last-child'));
    expect(oven.querySelectorAll('ul.stacked-options > li').length===3 && oven.querySelector('p:last-child a') && !q('.appliance-prep'),'combined oven guidance');
    expect(width<768 ? photo.bottom<copy.top :
      photo.right<copy.left && Math.abs(photo.top+photo.bottom-copy.top-copy.bottom)<4,'oven photo alignment');
    const cards=all('.haul-grid article');
    expect(cards.length===10 && new Set(cards.map(c=>c.querySelector('a')?.pathname)).size===10 &&
      cards.every(c=>c.querySelectorAll('a').length===1 &&
      c.querySelector('a')?.innerText.trim() && c.querySelector('img') && c.querySelector('h3') &&
      css(c).position==='relative' && getComputedStyle(c.querySelector('a'),'::after').inset==='0px'),
      'ten distinct accessible full-card specialist links');
    expect(all('.furniture-hero-actions a').length===2 && q('.hero-price-link[href="#furniture-quote"]') &&
      all('#furniture-quote .quote-actions a').length===2,'hero or price actions');
    expect(q('.furniture-checklist .stacked-options') && all('.kind-grid details').length===4,'quote list or categories');

  }
  if(home) expect((payment.match(/50%/g)||[]).length>=2 && /4%/.test(payment),'payment terms');
  expect(all('.home-reviews .google-track blockquote').length===(home?6:3),'review count');
  expect(q('.google-count')?.innerText.trim(),'review count missing');
  const grid=q('.blog-grid'), cards=all('.blog-card'), mobile=width<768;
  const guidePair = home || ['/furniture-disposal/','/zh/棄置傢俬/'].includes(decodeURI(location.pathname));
  expect(cards.length===(guidePair?2:3) && (grid.scrollWidth>grid.clientWidth+2)===mobile,'guide layout');
  if(guidePair){
    const destinations=cards.map(c=>decodeURI(c.querySelector('a').pathname));
    expect(destinations.join('|')===(zh?'/zh/二手傢俬轉售捐贈回收/|/zh/香港十大最大垃圾處理場/':'/sell-donate-recycle-furniture-hong-kong/|/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/'),'paired guide destinations');
    if(!mobile && cards.length===2)expect(Math.abs(rect(cards[0]).width-rect(cards[1]).width)<2 &&
      Math.abs(rect(cards[1]).right-rect(grid).right)<2 && Math.abs(rect(cards[0]).top-rect(cards[1]).top)<2,'two equal guide columns');
  }
  expect(all('.carousel-frame:has(.blog-grid) .carousel-nav button').length===(mobile?2:0),'guide controls');
  if(home){
    const appliances=q('.kind-grid');
    const rating=q('.hero-rating'), profile=q('.home-reviews .google-score');
    const view=profile?.querySelector('.google-view');
    expect(view && view.textContent.trim()===(zh?'查看所有評論':'Read all reviews')+'→' &&
      view.querySelector('.home-link-arrow[aria-hidden="true"]') &&
      css(view).color==='rgb(173, 80, 0)' && css(profile).textDecorationLine==='none',
      'homepage Google profile label and arrow');
    expect(q('.google-count') ? rating && rating.href===profile.href &&
      rating.textContent.trim()===profile.querySelector('strong').textContent.trim()+' · '+q('.google-count').textContent.trim().split(' ')[0]+(zh?' 則 Google 評論':' Google reviews') &&
      rating.querySelector('.google-g') && rating.querySelectorAll('.review-stars span').length===5 &&
      css(rating).backgroundColor==='rgb(255, 255, 255)' && parseFloat(css(rating).borderRadius)>=22 &&
      rect(rating).height===36 && css(rating).boxShadow==='none' && rating.scrollWidth<=rating.clientWidth+1 &&
      rect(rating).top>rect(q('.home-hero h1')).bottom && Math.abs(rect(q('.home-hero .cta a')).top-rect(rating).bottom-16)<1 && rect(q('.home-hero .cta a')).height===48 && rect(rating).right<=width : !rating,'hero rating source or fit');
    const truck=q('.trust-photo img'), award=q('.homepage-award img'), caption=q('.homepage-award figcaption');
    const clearanceText=q('.home-clearance').textContent;
    expect((zh?['視乎檔期','送到前後','分次上門','交吉','上落貨','西九龍','2,000','兩天']:['subject to availability','before or after','separate collections','handover','Office, Shop & Restaurant Clearance','West Kowloon','2,000+','two days']).every(t=>clearanceText.includes(t)),'homepage clearance details');
    const areaText=q('#service-areas').textContent;
    expect((zh?['18 區','港島','九龍','新界','離島','村屋','村名','道路']:['18 districts','Hong Kong Island','Kowloon','New Territories','outlying islands','village name','nearest road']).every(t=>areaText.includes(t)),'homepage area coverage and access');
    const storyAction=q('.home-trust .cta a'), storyText=q('.home-trust').innerText;
    expect(truck.naturalWidth>0 && truck.src.includes('Speedy-Truck-1') &&
      decodeURI(storyAction.getAttribute('href'))===(zh?'/zh/關於我們/':'/our-story/') &&
      storyAction.innerText.trim()===(zh?'我們的故事 →':'Our Story →') &&
      (zh?['一輛貨車','家族企業','本地師傅','逾 20 年']:['one truck','family business','local workers','over 20 years']).every(t=>storyText.includes(t)),'homepage story details');
    const logo=rect(award), cap=rect(caption), middle=r=>r.top+r.height/2;
    const awardRow=rect(award.closest('figure'));
    expect(Math.abs(awardRow.left-rect(truck).left)<2 && Math.min(logo.top,cap.top)-awardRow.top>=16 &&
      awardRow.bottom-Math.max(logo.bottom,cap.bottom)>=16,'award divider alignment and padding');
    expect(award.getAttribute('src')==='/hkct-business-awards-2024.png' && award.naturalWidth===570 && award.naturalHeight===346 &&
      Math.abs(logo.height-logo.width*346/570)<1 && css(award).objectFit==='contain' &&
      (mobile ? logo.bottom<cap.top && Math.abs(logo.left*2+logo.width-document.documentElement.clientWidth)<2 :
        logo.right<cap.left && Math.abs(middle(logo)-middle(cap))<2) &&
      logo.top>rect(storyAction).bottom && cap.bottom<rect(q('#service-areas')).top,'HKCT logo and story alignment');
    expect([...caption.children].every(e=>css(e).textShadow==='none' && (mobile?css(e).textAlign==='center':['start','left'].includes(css(e).textAlign))) &&
      css(caption.querySelector('h3')).fontFamily===css(caption.querySelector('p')).fontFamily &&
      [zh?'香港商業時報企業大獎 2024':'Hong Kong Commercial Times Business Awards 2024',zh?'最傑出運輸服務':'Most Outstanding Moving Service','Speedy Move Company Limited'].every(t=>caption.textContent.includes(t)),'HKCT attribution or typography');
    const prompt=q('.home-directory + p');
    expect(prompt.querySelector('a[href*="wa.me"]') && rect(prompt).height<parseFloat(css(prompt).lineHeight)*1.5,'item enquiry should fit one line');
    const actions=all('main .cta a[href*="wa.me"]');
    expect(actions.length===3 && actions.every(e=>e.innerText.trim()===(zh?'免費報價':'Get a Free Quote') &&
      css(e).backgroundColor==='rgb(251, 186, 37)'),'three matching yellow quotation buttons');
    const navigation=all('.home-trust .cta a,#service-areas .cta a,[data-shared="faq"] .cta a,[data-shared="blog-teaser"] .cta a');
    const labels=zh?['我們的故事','查看服務地區','更多常見問題','查看所有指南']:['Our Story','View Service Areas','More FAQs','View All Guides'];
    expect(navigation.length===4 && navigation.every((e,i)=>e.innerText.trim()===labels[i]+' →' &&
      css(e).color===orange && css(e).backgroundColor==='rgba(0, 0, 0, 0)' && css(e).borderTopWidth==='0px' &&
      css(e).textDecorationLine==='none' && rect(e).height>=44),'homepage navigation arrow links');
    expect(all('.donation-line').length===4 && all('.donation-line').every(e=>css(e).display==='block'),'readable donation answer');
    if(width>=768 && width<960)expect(all('.home-service-link img').every(e=>rect(e).height<=209),'tablet service image height');
    expect(all('.home-services a,.home-items a,.home-clearance a').length===15 &&
      decodeURI(q('.home-clearance a')?.getAttribute('href')||'')===(zh?'/zh/棄置傢俬/':'/furniture-disposal/')+'#restaurant-clearance','homepage service, item or case links');
    const photo=q('.home-clearance .clearance-photo'), examples=all('.clearance-examples > div');
    expect(photo?.getAttribute('src')==='/furniture-disposal/whole-flat.webp' && photo.alt && examples.length===3,'clearance photo or scenario count');
    if(photo && examples.length===3){
      const first=rect(examples[0]), last=rect(examples[2]), pic=rect(photo);
      expect(examples.every((e,i)=>!i || rect(e).top>rect(examples[i-1]).bottom && parseFloat(css(e).borderTopWidth)>0),'clearance row order and dividers');
      expect(width>=960 ? pic.left>first.right && Math.abs(pic.top+pic.bottom-first.top-last.bottom)<4 : pic.bottom<first.top,'clearance image placement');
    }
    expect(all('.home-items .collection-links a').map(a=>a.innerText.trim()).join('|')===(zh?'棄置傢俬 →|清理垃圾 →':'Furniture Disposal →|Junk Removal →'),'item service labels');
    expect(all('.home-items .item-card').every(e=>Math.abs(rect(e).width/rect(e).height-(width<768?1.25:1))<.02),'item tile aspect ratio');
    all('.home-service-link').forEach((e,i)=>{
      const image=rect(e.querySelector('img')), body=rect(e.querySelector('div'));
      expect(width>=960 && i>=2 ? image.right<=body.left+1 : image.bottom<=body.top+1,'service image position '+i);
    });
    expect(q('div.home-copy:has(.home-items) + section .home-directory .kind-grid') && q('.home-trust .homepage-award h3') &&
      q('.home-minimum')?.textContent.includes('HK$980') && q('.home-trust').textContent.includes(zh?'本地師傅':'local workers'),'homepage directory, minimum, story or award');
    for(const slug of (zh ? ['棄置雪櫃','棄置洗衣機及乾衣機','棄置冷氣機','棄置洗碗機','棄置微波爐','棄置焗爐']
      : ['refrigerator-removal','washer-dryer-removal','air-conditioner-removal','dishwasher-removal','microwave-disposal','oven-removal'])){
      const href=(zh?'/zh/':'/')+slug+'/';
      expect([...appliances.querySelectorAll('a')].some(a=>decodeURI(a.getAttribute('href'))===href),'missing appliance link '+href);
    }
    const available=document.documentElement.clientWidth-32;
    const centred=(selector,max)=>{
      const el=q(selector);
      expect(el && Math.abs(rect(el).width-Math.min(available,max))<2 &&
        Math.abs(rect(el).left*2+rect(el).width-document.documentElement.clientWidth)<2,selector+' width or alignment');
    };
    for(const selector of ['.home-reviews','.home-items','.home-items .item-grid','[data-shared="contact-info"]'])centred(selector,1088);
    centred('.home-clearance',1088);
    centred('.homepage-contact-intro',896);
    centred('.contact-layout',896);
    const intro=q('.homepage-contact-intro');
    expect(css(intro).textAlign==='center' && intro.innerText.includes('WhatsApp'),'homepage contact intro');
    const expectedDraft=zh ? "1. 傢私垃圾相片或影片 2. 需要拆卸的物品： 3. 街名及大廈名: 4. 需要轉乘升降機嗎： 5. 搬運途中有樓梯嗎： 6. 有停車場嗎? 距離大廈幾遠： 7. 服務日期：" : "1. Photos or a video of the items 2. Items to dismantle: 3. Street and building name: 4. Do we need to change lifts? 5. Are there any stairs during the move? 6. Is parking available? How far is it from the building? 7. Service date:";
    const drafts=actions.map(a=>new URL(a.href).searchParams.get('text')||'');
    const contact=intro.parentElement;
    expect(contact.querySelector('h2').innerText.trim()===(zh?'聯絡我們':'Contact Us') &&
      intro.textContent.trim()===(zh?'透過 WhatsApp 傳送物品相片、所在地區及希望上門的日期，即可索取免費報價。':'WhatsApp us photos of your items, your location and preferred date for a free quote.') &&
      intro.nextElementSibling===actions[2].parentElement && !contact.querySelector('h3,.home-quote-list,.home-quote-followup'),
      'homepage contact heading, sentence and direct quote action');
    expect(q('.home-benefits').innerText.includes(zh?'中英文服務':'English & Chinese'),'homepage languages');

    expect(drafts.length===3 && drafts.every(text=>text===expectedDraft),'exact seven-item WhatsApp drafts');
    expect(rect(intro).bottom<=rect(actions[2]).top && rect(actions[2]).bottom<=rect(q('.contact-layout')).top &&
      contact.querySelectorAll('.contact-facts li').length===3 &&
      contact.querySelectorAll('a[href*="wa.me/"]').length===1 &&
      contact.querySelector('.contact-facts a[href="tel:+85298477838"]') &&
      contact.querySelector('.contact-facts a[href="mailto:info@speedy-move.com"]') &&
      contact.querySelector('.contact-facts li:last-child').textContent.includes('460') &&
      contact.querySelector('.contact-map')?.src.includes('hl='+(zh?'zh-TW':'en')), 'contact details, map and action placement');
    expect(all('.collection-pricing .pricing-factors li').length===4 && q('.collection-pricing').textContent.includes(zh?'更划算':'usually costs less'),'four inclusions and combined collection savings');
    expect(all('a[href*="wa.me/"]:not(main .cta a)').every(a=>!a.search),'general WhatsApp links stay blank');
    if(width<768)expect(rect(q('.whatsapp-float')).width===48,'mobile WhatsApp size');
    const tiles=all('.home-items .item-grid img');
    expect(tiles.length===8 && tiles.filter(img=>Math.abs(rect(img).top-rect(tiles[0]).top)<2).length===(width<768?2:4),'homepage tile rows');
    if(width>=880){
      centred('.home-reviews .google-carousel',1088);
      const track=rect(q('.google-track')), pinned=rect(q('.review-grid'));
      expect(Math.abs(track.left-pinned.left)<2 && Math.abs(track.right-pinned.right)<2 &&
        all('.google-track blockquote,.review-grid blockquote').every(card=>Math.abs(rect(card).width-(track.width-40)/3)<2),'homepage review columns');
    }
    const services=all('.home-service-link');
    expect(services.length===4 && services[1].querySelector('img').src.includes('sofa-removal'), 'service cards or sofa image');
    for(const card of services){
      const shown=mobile?'.service-short':'.service-full';
      const hidden=mobile?'.service-full':'.service-short';
      const summary=card.querySelector('p:not(.service-details)');
      expect(card.querySelectorAll('a').length===1 && card.querySelector('a').innerText.trim()===(zh?'查看詳情 →':'View details →'),'service card link');
      expect(card.querySelectorAll(shown).length===1 && [...card.querySelectorAll(shown)].every(e=>e.offsetHeight) &&
        [...card.querySelectorAll(hidden)].every(e=>!e.offsetHeight) && summary.innerText.trim() &&
        (!mobile || summary.offsetHeight<=parseFloat(css(summary).lineHeight)*4+1),'service copy density or visibility '+card.querySelector('h3').innerText);
    }
    if(mobile){
      expect(q('.home-services').offsetHeight<=800,'service section too tall');
      for(const i of [0,2]){
        const [a,b]=services.slice(i,i+2);
        expect(rect(a).top===rect(b).top && rect(a).right<rect(b).left &&
          Math.abs(rect(a.querySelector('a')).bottom-rect(b.querySelector('a')).bottom)<2,'service row '+i);
      }
      for(const card of services){
        const link=card.querySelector('a');
        expect(card.scrollWidth<=card.clientWidth+1 && link.innerText.trim()===(zh?'查看詳情 →':'View details →') &&
          link.getAttribute('aria-label')?.includes(card.querySelector('h3').textContent),'service action '+link.innerText);
      }
    }
    if(width<880){
      expect(!q('.review-grid').offsetHeight && all('.google-track [data-featured]').length===3 &&
        all('.google-track blockquote').every(e=>Math.abs(rect(e).top-rect(q('.google-track blockquote')).top)<2),
        'pinned reviews stacked or missing');
    }else expect(all('.review-grid blockquote').length===3 && q('.review-grid').offsetHeight,'desktop pinned reviews');
  }
  if(!home && mobile){
    const [action,pricing]=all('.furniture-hero-actions a');
    const hero=rect(action.closest('.page-hero'));
    expect(rect(action).height<=48 && rect(action).left>=hero.left && rect(pricing).bottom<=hero.bottom+1 &&
      (width>=375 || rect(action).bottom<=rect(pricing).top),'wrapped or misplaced hero actions');
  }
  // Measure rendered content, including standalone actions. The faded skyline
  // and award are full visual surfaces, so use their outer edges.
  const major=mobile?40:64, headingGap=mobile?20:24;
  let previousBottom;
  const measured = home || appliance ? order : order.flatMap(s=>s==='#commercial-furniture'?[s,'#office-clearance-comparison']:s==='#commercial-arrangements'?[s,'.homepage-award']:[s]);
  for(const selector of measured){
    const section=q(selector);
    if(!section)continue;
    const surface=section.matches('#service-areas,.homepage-award,.home-award');
    const visible=surface?[section]:[...section.querySelectorAll(
      'h2,h3,p,img,video,figure,blockquote,details,ol,a,.service-card,.haul-grid,.clearance-examples,.kind-grid,.blog-card,.clearance-scale,.office-comparison-photos,.furniture-alternatives,.trust-layout,.how-photo,.contact-layout'
    )].filter(el=>rect(el).height && !el.closest('details:not([open]) *'));
    const top=Math.min(...visible.map(el=>rect(el).top));
    if(previousBottom!==undefined){
      const distance=Math.round(top-previousBottom);
      expect(Math.abs(distance-major)<=2,selector+' visible gap '+distance+'px');
    }
    previousBottom=Math.max(...visible.map(el=>rect(el).bottom));
    if(home && selector==='.home-items'){
      const directory=q('.home-directory');
      expect(rect(directory).top>previousBottom && rect(directory).bottom<rect(q('.home-clearance')).top,'category placement');
      previousBottom=rect(directory.nextElementSibling).bottom;
    }
    const heading=section.querySelector(':scope > h2');
    if(heading && !surface){
      const nav=section.querySelector(':scope > .clearance-nav');
      if(nav)expect(Math.abs(rect(heading).top-rect(nav).bottom-24)<2,'clearance navigation spacing');
      const content=[...section.children].filter(el=>el!==heading && el!==nav && rect(el).height);
      const distance=Math.round(Math.min(...content.map(el=>rect(el).top))-rect(heading).bottom);
      expect(Math.abs(distance-headingGap)<=2,selector+' heading gap '+distance+'px');
    }
  }
  if(mobile){
    for(const button of all('.carousel-frame:has(.blog-grid) .carousel-nav button')){
      const img=rect(q('.blog-card img')), box=rect(button);
      expect(box.width>=40 && box.height>=40 && rect(button.querySelector('svg')).width>=16 &&
        Math.abs(box.top+box.height/2-img.top-img.height/2)<2 && css(button).visibility==='visible' &&
        css(button).opacity==='1' && css(button).backgroundColor.startsWith('rgba(255, 255, 255, 0.9'),'guide arrow size or visibility');
    }
  }
  for(const c of cards){
    const a=c.querySelector(':scope > a[href]');
    expect(['img','.blog-kicker','h3','.blog-excerpt','.blog-more span[aria-hidden=true]'].every(s=>a?.querySelector(s)?.offsetHeight),'missing card element');
    expect(a?.querySelector('.blog-more')?.innerText.trim()===(zh?'閱讀指南 →':'Read guide →'),'action label');
    expect(Math.abs(rect(c).bottom-rect(c.querySelector('.blog-more')).bottom-rect(cards[0]).bottom+rect(q('.blog-more')).bottom)<2,'guide action alignment');
    expect(cards.filter(x=>Math.abs(rect(x).top-rect(c).top)<2).every(x=>Math.abs(rect(x).height-rect(c).height)<2),'card heights');
  }
  const picture=price.querySelector('img'),row=price.querySelector('.quote-overview');
  if(width<800)expect(Math.abs(rect(picture).width/rect(picture).height-16/9)<.03,'pricing crop');
  else expect(Math.abs(rect(picture).top+rect(picture).bottom-rect(row).top-rect(row).bottom)<4,'pricing image centre');
  for(const e of all('main h1,main h2,main h3,main p,main li,main summary,footer p')){
    if(!e.offsetHeight||e.closest('.google-track,.review-grid,.kind-grid')||e.querySelector('li,p'))continue;
    if(e.scrollWidth>e.clientWidth+2||(css(e).overflowY!=="visible"&&e.scrollHeight>e.clientHeight+3))warnings.push('check clipping '+e.innerText.slice(0,40));
    if(e.offsetHeight<parseFloat(css(e).lineHeight)*1.7)continue;
    const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT), range=document.createRange();
    let top=-999,line='',count=0,node;
    while(node=walker.nextNode())for(let i=0;i<node.length;i++){
      range.setStart(node,i); range.setEnd(node,i+1);
      const box=range.getBoundingClientRect();if(!box.width)continue;
      if(Math.abs(box.top-top)>8){count++;top=box.top;line=''}
      line+=node.data[i];
    }
    // Two-line item names and short service labels can break naturally between words.
    if(!zh && count===2 && e.matches('.home-service-link h3, .haul-grid h3, .haul-grid p:has(a:only-child)') &&
       /^(Furniture Disposal|Demolition & Reinstatement|Beds and mattresses|Wardrobe removal|Massage chairs|Fridges and freezers|Air conditioners)$/.test(e.innerText.trim()))continue;
    if(appliance && e.matches('.haul-grid h3 + p') && e.innerText.trim()==='Countertop, freestanding and integrated dishwashers.'){
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.font=css(e).font;
      if(line.trim()==='dishwashers.' && ctx.measureText('integrated dishwashers.').width>e.clientWidth)continue;
    }
    if(count>1 && (zh ? /[一-龥]/.test(line)&&line.replace(/[^一-龥a-z0-9]/gi,'').length<2 : /^[a-z]{3,}[.?!]?$/i.test(line.trim())))
      warnings.push('short ending '+line.trim()+' '+e.textContent.trim().replace(/\s+/g,' ').slice(0,32));
  }
  const styles={};
  for(const sel of ['.blog-kicker','.blog-card h3','.blog-excerpt','.blog-more','.collection-pricing h2,#furniture-quote h2','.quote-intro p','.google-score']){
    const e=q(sel),s=css(e);
    styles[sel]=[s.fontFamily,s.fontSize,s.lineHeight,s.fontWeight,s.color].join('|');
  }
  // Two- and three-column guide rows have different photo heights at the same width.
  for(const img of all('.blog-card img')){
    expect(Math.abs(img.offsetHeight-img.offsetWidth*9/16)<=1,'guide image 16:9');
  }
  styles['guide dimensions']=[grid.clientWidth,css(grid).gap].join('|');
  return {failures,warnings,styles};
}

async function auditReviewLinks(browser){
  const pairs=require('../content/language-pairs.json');
  const english=[
    "/",
    "/air-conditioner-removal/",
    "/appliance-removal/",
    "/bbq-grill-disposal/",
    "/bed-removal/",
    "/bicycle-removal/",
    "/carpet-removal/",
    "/computer-recycling/",
    "/dishwasher-removal/",
    "/electronic-waste-disposal/",
    "/exercise-equipment-removal/",
    "/furniture-disposal/",
    "/glass-removal/",
    "/hot-tub-removal/",
    "/junk-removal/",
    "/locations/discovery-bay/",
    "/massage-chair-disposal/",
    "/mattress-disposal/",
    "/microwave-disposal/",
    "/moving/",
    "/moving/office-relocation/",
    "/moving/residential-moving/",
    "/moving/village-house-moving/",
    "/moving/warehouse-moving/",
    "/outdoor-furniture-removal/",
    "/oven-removal/",
    "/piano-removal/",
    "/pool-table-removal/",
    "/printer-recycling/",
    "/refrigerator-removal/",
    "/renovation-waste-disposal/",
    "/scrap-metal-disposal/",
    "/sofa-removal/",
    "/table-desk-removal/",
    "/television-removal/",
    "/trampoline-playset-removal/",
    "/trash-removal/",
    "/treadmill-removal/",
    "/wardrobe-removal/",
    "/washer-dryer-removal/",
    "/yard-waste-removal/"
];
  const queue=english.flatMap(path=>[path,pairs[path]]);
  check(new Set(queue).size===82 && queue.every(Boolean),'Google review route pairs');
  await Promise.all(Array.from({length:4},async()=>{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(12000);
    await page.route("**/*",route=>{const req=route.request(); return req.url().startsWith(origin+"/") && !["media","image"].includes(req.resourceType()) ? route.continue() : route.abort()});
    try{
      while(queue.length){
        const path=queue.shift();
        try{
          await page.setViewportSize({width:1440,height:900});
          await page.emulateMedia({reducedMotion:'no-preference'});
          await page.mouse.move(0,0);
          const res=await page.goto(origin+path,{waitUntil:'domcontentloaded',timeout:60000});
          check(res.status()===200 && !res.request().redirectedFrom(),path+' direct response');
          const link=page.locator('a.google-score');
          await page.evaluate(()=>document.fonts.ready);
          await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
          const reviewHover='rgb(196, 68, 0)';
          const read=()=>link.evaluate(e=>{
            const v=e.querySelector('.google-view'), a=v.querySelector('.home-link-arrow');
            return {text:v.textContent,color:getComputedStyle(v).color,move:getComputedStyle(a).translate,
              valid:e.href==='https://share.google/3IVMyLSjZERIBvTpV' && a.getAttribute('aria-hidden')==='true' &&
                getComputedStyle(e).textDecorationLine==='none' && v.offsetWidth && v.scrollWidth<=v.clientWidth+1+(getComputedStyle(a).translate==="4px"?4:0) && a.getBoundingClientRect().right<=innerWidth &&
                e.querySelector('.google-wordmark')!==null && !e.querySelector('.google-score-arrow'),
              colors:[...e.querySelectorAll('strong,.google-count,.review-stars span')].map(n=>getComputedStyle(n).color).join(),
              focus:e.matches(':focus-visible') && getComputedStyle(e).outlineStyle==='solid'};
          });
          const base=await read();
          check(base.valid && base.text===(path.startsWith('/zh/')?'查看所有評論→':'Read all reviews→') && base.color==='rgb(173, 80, 0)',path+' label '+base.color);
          await link.hover();
          let over=await read();
          for(let i=0;i<20 && (over.move!=='4px'||over.color!==reviewHover);i++){
            await page.waitForTimeout(50);
            over=await read();
          }
          check(over.valid && over.move==='4px' && over.color===reviewHover && over.colors===base.colors,path+' hover');
          await page.mouse.move(0,0);
          await page.keyboard.press('Tab');
          await link.focus();
          await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
          await page.waitForTimeout(250);
          const focus=await read();
          check(focus.focus && focus.color===reviewHover && focus.move==='4px',path+' keyboard');
          await page.emulateMedia({reducedMotion:'reduce'});
          for(const width of [1440,640,639,450,390,320]){
            await page.setViewportSize({width,height:800});
            const layout=await link.evaluate(e=>{
              const box=e.getBoundingClientRect();
              const parts=['strong','.review-stars','.google-count','.google-wordmark','.google-view'].map(sel=>{
                const r=e.querySelector(sel).getBoundingClientRect();
                return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,y:r.top+r.height/2};
              });
              const [rating,stars,count,logo,action]=parts;
              const aligned=(a,b)=>Math.abs(a.y-b.y)<2 && a.right<b.left;
              if(!parts.every(n=>n.left>=0 && n.right<=innerWidth && n.right>n.left))return 'bounds';
              if(innerWidth>=640)return parts.slice(1).every((n,i)=>aligned(parts[i],n))?'':'desktop row';
              const centered=(a,b)=>Math.abs((a.left+b.right-box.left-box.right)/2)<2;
              if(!aligned(rating,stars)||!aligned(count,logo)||!centered(rating,stars)||!centered(count,logo)||
                Math.max(rating.bottom,stars.bottom)>=Math.min(count.top,logo.top)||
                Math.max(count.bottom,logo.bottom)>=action.top||
                Math.abs((action.left+action.right-box.left-box.right)/2)>2)return 'three-row alignment';
              return box.height<=106?'':'height '+box.height;
            });
            check(!layout,path+' '+width+' '+layout);
          }
          await page.waitForTimeout(150);
          const mobile=await read();
          check(mobile.valid && mobile.move==='none' && await link.evaluate(e=>e.getBoundingClientRect().left>=0 && e.getBoundingClientRect().right<=innerWidth),path+' mobile reduced motion');
        }catch(e){errors.add(path+' '+e.message.slice(0,160))}
      }
    }finally{await page.close()}
  }));
  console.log('Google review links checked on',english.length,'language pairs');
}

async function checkClearanceInteractions(p,r){
  const test=(ok,label)=>check(ok,r+' '+label);
  const hero=p.locator('.hero-price-link');
  for(const width of [390,1440]){
    await p.setViewportSize({width,height:900});
    const verify=async (state,color)=>{
      await p.waitForTimeout(300);
      test(await hero.evaluate((e,{state,color})=>{
        const style=getComputedStyle(e);
        return style.color===color && style.textDecorationLine==='underline' &&
          (state!=='focus'||(e.matches(':focus-visible') && style.outlineStyle!=='none'));
      },{state,color}),width+' hero price '+state);
    };
    await p.mouse.move(1,300);
    await hero.blur();
    await verify('rest','rgb(255, 255, 255)');
    test(await p.locator('#furniture-quote a').first().evaluate(e=>{
      const style=getComputedStyle(e);
      return style.borderTopWidth==='1px' && style.textDecorationLine==='none';
    }),width+' separate pricing button');
    await hero.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await hero.hover();
    await verify('hover','rgb(251, 186, 37)');
    await p.mouse.move(1,300);
    await p.locator('.furniture-hero-actions a').first().focus();
    await p.keyboard.press('Tab');
    await verify('focus','rgb(251, 186, 37)');
    await hero.blur();
  }
  const nav=p.locator('#service-areas .cta a,#furniture-faq .cta a,#furniture-guides .cta a');
  test(await nav.evaluateAll(es=>es.length===3 && es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)' && getComputedStyle(e).color==='rgb(173, 80, 0)' && e.offsetHeight>=44 && getComputedStyle(e,'::after').content.includes('→'))),'secondary links');
  for(const card of await p.locator('.furniture-tiles a, #furniture-guides .blog-card').all()){
    const photo=card.locator('img').first();
    await card.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await p.mouse.move(1,300);
    await p.waitForTimeout(230);
    const shadow=await card.evaluate(e=>getComputedStyle(e).boxShadow);
    await photo.hover({force:true});
    await p.waitForTimeout(300);
    test(await card.evaluate((c,rest)=>{
      const img=c.querySelector('img'), b=img.getBoundingClientRect(), a=c.querySelector('a');
      const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('a');
      const s=getComputedStyle(c), zoom=getComputedStyle(img).transform;
      if(c.matches('.item-card'))return hit===c && new DOMMatrix(zoom).a>1.02;
      if(c.querySelectorAll('a').length===2){
        const links=[...c.querySelectorAll('a')];
        return !hit && s.translate==='0px -3px' && s.boxShadow!==rest && new DOMMatrix(zoom).a>1.02 &&
          links[0].href!==links[1].href && links.every(link=>{
            const rect=link.getClientRects()[0];
            return document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)?.closest('a')===link;
          });
      }
      return hit===a && s.translate==='0px -3px' && s.boxShadow!==rest &&
        new DOMMatrix(zoom).a>1.02 && getComputedStyle(c.querySelector('.blog-more')||a).color==='rgb(196, 68, 0)';
    },shadow),'card hit target, hover and motion '+await card.locator('h3, :scope > span').first().innerText());
  }
  await p.mouse.move(1,300);
  await p.emulateMedia({reducedMotion:'reduce'});
  for(const sel of ['.furniture-tiles a:first-child','.furniture-tiles a:last-child','#furniture-guides .blog-card']){
    const card=p.locator(sel).first();
    await card.locator('img').hover({force:true});
    await p.waitForTimeout(250);
    test(await card.evaluate(c=>getComputedStyle(c).translate==='none' && getComputedStyle(c.querySelector('img')).transform==='none'),'reduced motion '+sel);
  }
  await p.mouse.move(0,0);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
}

async function checkReviewButton(p,key){
  const buttons=p.locator('article:is(.home-page,.clearance-page) .home-reviews button.open-review');
  const count=await buttons.count();
  const expected=await p.locator('article:is(.home-page,.clearance-page) .home-reviews details:has(.review-more)').count();
  check(count===expected,key+' full review controls');
  for(let i=0;i<count;i++){
    const button=buttons.nth(i);
    if(!await button.isVisible())continue;
    await p.mouse.move(1,300);
    await button.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
    const read=()=>button.evaluate(e=>{
      const s=getComputedStyle(e);
      return {color:s.color,shadow:s.textShadow,line:s.textDecorationLine,outline:s.outlineStyle,
        width:e.offsetWidth,arrow:e.textContent.includes('→')||getComputedStyle(e,'::after').content.includes('→')};
    });
    const before=await read();
    await button.hover({timeout:3000});
    await p.waitForTimeout(300);
    const over=await read();
    check(before.color==='rgb(173, 80, 0)' && over.color==='rgb(196, 68, 0)' &&
      over.shadow.includes('0.45px') && over.line==='none' && !over.arrow && before.width===over.width,
      key+' full review hover '+JSON.stringify({before,over}));
    await p.mouse.move(1,300);
    await p.keyboard.press('Tab');
    await button.focus();
    check((await read()).outline!=='none',key+' full review keyboard outline');
    await button.press('Enter');
    const dialog=p.locator('dialog.home-review-dialog[open] .full-review-text');
    check(await dialog.isVisible() && !!(await dialog.textContent()).trim(),key+' full review dialog');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(100);
    check(!await dialog.isVisible() && await button.evaluate(e=>e===document.activeElement),key+' full review return focus');
    await button.evaluate(e=>e.blur());
  }
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
}

async function checkDirectionalLinks(p,key,width,home){
  if(!home){
    const gap=await p.locator('#after-collection .furniture-routes').evaluate(e=>e.nextElementSibling.getBoundingClientRect().top-e.getBoundingClientRect().bottom);
    check(Math.abs(gap-(width<768?16:24))<1,key+' recycling gap '+gap);
  }
  if(width!==1440)return;
  const links=await p.evaluate(()=>Array.from(document.links,(a,i)=>{
    const pseudo=getComputedStyle(a,'::after').content.includes('\u2192');
    return (pseudo||a.textContent.includes('\u2192'))&&a.closest('main, article')?{i,pseudo}:null;
  }).filter(Boolean));
  check(links.length>=(home?16:8),key+' directional links '+links.length);
  const reduced=await p.evaluate(()=>matchMedia('(prefers-reduced-motion:reduce)').matches);
  for(const {i,pseudo} of links){
    const a=p.locator('a[href],area[href]').nth(i);
    const opened=await a.evaluate(e=>{
      const d=e.closest('details');
      if(!d||d.open)return false;
      d.open=true;
      return true;
    });
    try{
      if(!await a.isVisible())continue;
      await a.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await a.hover({timeout:3000});
      const measure=()=>a.evaluate((e,pseudo)=>{
        const arrow=pseudo?e:[...e.querySelectorAll('span')].find(s=>s.textContent.trim()==='\u2192');
        if(!arrow)return null;
        const css=getComputedStyle(arrow,pseudo?'::after':null);
        const identity=css.transform==='none'||new DOMMatrix(css.transform).isIdentity;
        return [css.translate,identity,css.display];
      },pseudo);
      await p.waitForTimeout(250);
      let state=await measure();
      for(let attempt=0;attempt<12 && state && state[0]!== (reduced?'none':'4px');attempt++){
        await p.waitForTimeout(50);
        state=await measure();
      }
      check(state && state[0]===(reduced?'none':'4px') && state[1] && state[2]!=='inline',key+' arrow '+await a.getAttribute('href')+' '+state);
    }finally{
      if(opened)await a.evaluate(e=>e.closest('details').open=false);
    }
  }
  await p.mouse.move(1,300);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
}

async function checkLanguageFeedback(p,key,width){
  const toggle=p.locator('header a:is([aria-label="中文"],[aria-label="English"],[aria-label="繁體中文"],[aria-label="EN — English"])');
  await p.mouse.move(1,300);
  await toggle.evaluate(e=>e.blur());
  const state=()=>toggle.evaluate(e=>{
    const s=getComputedStyle(e), flag=e.querySelector('svg');
    return [s.outlineStyle,s.boxShadow,s.color,getComputedStyle(flag).opacity,flag.getBoundingClientRect().width];
  });
  const before=await state();
  await toggle.hover();
  await p.waitForTimeout(250);
  const after=await state();
  check(after[0]==='none' && after[1]===before[1] && (width<1024 ?
    after[4]===0 && after[2]==='rgb(251, 186, 37)' :
    after[4]>0 && after[3]==='0.8'),key+' language hover without border');
  await p.mouse.move(1,300);
  await p.keyboard.press('Tab');
  await toggle.focus();
  check(await toggle.evaluate(e=>e.matches(':focus-visible') && getComputedStyle(e).outlineStyle==='solid'),key+' language keyboard outline');
  await toggle.evaluate(e=>e.blur());
}

async function interactions(p,key,width,home){
  if(home || key.split(' ')[0] in furnitureBaselines)await checkDirectionalLinks(p,key,width,home);
  if((home || key.split(' ')[0] in furnitureBaselines) && [390,1440].includes(width)){
    await checkReviewButton(p,key);
    await checkLanguageFeedback(p,key,width);
  }
  if(home){
    if(width===1440){
      await p.keyboard.press('Tab');
      await p.emulateMedia({reducedMotion:'no-preference'});
      for(const selector of ['.home-service-link','.blog-card','.home-items .collection-links a:has(.home-link-arrow)','.home-reviews a.google-score']){
        const target=p.locator('.home-page '+selector).first();
        await target.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
        await target.hover();
        await p.waitForTimeout(260);
        check(await target.evaluate(e=>getComputedStyle(e.querySelector('.service-details a span,.blog-more span,.home-link-arrow')).translate==='4px' &&
          (e.matches('a') || (getComputedStyle(e).translate==='0px -3px' && getComputedStyle(e).boxShadow!=='none' &&
          getComputedStyle(e.querySelector('img')).transform.startsWith('matrix(1.03,')))),key+' hover '+selector);
        if(selector.includes('google-score')){
          check(await target.evaluate(e=>getComputedStyle(e.querySelector('.google-view')).color==='rgb(196, 68, 0)' &&
            getComputedStyle(e).textDecorationLine==='none' && getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'),key+' review link hover');
        }
        // Test a fresh hover under the user's preference after the prior hover has settled.
        await p.mouse.move(0,0);
        await p.waitForTimeout(260);
        await p.emulateMedia({reducedMotion:'reduce'});
        await p.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        await target.hover();
        await p.waitForTimeout(100);
        check(await target.evaluate(e=>getComputedStyle(e.querySelector('.service-details a span,.blog-more span,.home-link-arrow')).translate==='none' &&
          getComputedStyle(e).translate==='none'),key+' reduced motion '+selector);
        await p.mouse.move(0,0);
        await p.emulateMedia({reducedMotion:'no-preference'});
      }
      await p.emulateMedia({reducedMotion:'reduce'});
      const googleLink=p.locator('.home-reviews a.google-score');
      await p.keyboard.press('Tab');
      await googleLink.focus();
      check(await googleLink.evaluate(e=>e.matches(':focus-visible') && getComputedStyle(e).outlineStyle==='solid'),key+' Google profile focus');
      const track=p.locator('.home-reviews .google-track');
      await track.focus();
      check(await track.evaluate(e=>document.activeElement===e && getComputedStyle(e).outlineStyle==='solid'),key+' keyboard focus on Google reviews');
    }
    if([320,390,430].includes(width)){
      const persistent=await p.evaluate(async()=>{
        const btn=document.querySelector('.whatsapp-float');
        const visible=()=>{
          const box=btn.getBoundingClientRect(), style=getComputedStyle(btn);
          return style.position==='fixed' && style.opacity==='1' && box.width===48 && box.height===48 &&
            innerWidth-box.right>=12 && innerHeight-box.bottom>=12 &&
            document.elementFromPoint(box.left+24,box.top+24)===btn;
        };
        for(const selector of ['.home-hero','[data-shared^="how-it-works"] li:last-child','.homepage-contact-intro','[data-shared="contact-info"] .cta']){
          const target=document.querySelector(selector);
          target.scrollIntoView({block:'end',behavior:'instant'});
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          if(!visible())return false;
          await new Promise(resolve=>setTimeout(resolve,200));
          if(!visible())return false;
          if(target.matches('.cta')){
            const link=target.querySelector('a');
            link.scrollIntoView({block:'center',behavior:'instant'});
            const r=link.getBoundingClientRect();
            if(!link.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))return false;
          }
        }
        return true;
      });
      check(persistent,key+' persistent mobile WhatsApp and reachable final quote');
    }
    const directory=p.locator('.home-directory');
    const toggle=directory.locator(':scope > summary');
    await toggle.focus();
    await p.keyboard.press('Enter');
    check(await directory.evaluate(el=>{
      const entries=[...el.querySelectorAll('details.kind')];
      if(!el.open || entries.length!==13)return false;
      return entries.every(entry=>{
        const summary=entry.querySelector('summary');
        summary.click();
        const panel=entry.querySelector('.kind-body');
        const target=(innerWidth<768 ? entry.closest('.kind-grid') : entry).getBoundingClientRect();
        const bounds=panel.getBoundingClientRect();
        const valid=entry.open && summary.offsetHeight>=44 && summary.scrollWidth<=summary.clientWidth+1 &&
          panel.scrollWidth<=panel.clientWidth+1 && bounds.height>0 &&
          Math.abs(bounds.left-target.left)<1 && Math.abs(bounds.right-target.right)<1 &&
          el.querySelectorAll('details[open]').length===1;
        summary.click();
        return valid;
      });
    }),key+' keyboard directory and 13 category panels');
    await toggle.focus();
    await p.keyboard.press('Space');
    check(await directory.evaluate(el=>!el.open),key+' close directory');
    // Finish keyboard focus scrolling and layout after collapsing all 13 categories
    // before positioning the next carousel for the centre-point hit test.
    await directory.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  const grid=p.locator('.blog-grid');
  await grid.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  if(width<768){
    await grid.evaluate(e=>e.scrollTo({left:0,behavior:"instant"}));
    await p.waitForTimeout(120);
    const nav=p.locator('.carousel-frame:has(.blog-grid) .carousel-nav button');
    // Keyboard focus scrolling can finish after the grid scroll. Centre the controls
    // once layout settles, then test the actual hit target on every slide.
    await nav.first().evaluate(async button=>{
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      for(let i=0;i<8;i++){
        const y=button.getBoundingClientRect().top;
        await frame();
        await frame();
        if(Math.abs(button.getBoundingClientRect().top-y)<1)break;
      }
      button.scrollIntoView({block:'center',behavior:'instant'});
      await frame();
      await frame();
    });
    for(const direction of (await grid.locator(".blog-card").count()===2?[1,0]:[1,1,0,0])){
      const before=await grid.evaluate(e=>e.scrollLeft);
      check(await nav.nth(direction).evaluate(e=>{
        const r=e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }),key+' guide arrow obscured '+direction+' at '+before);
      await nav.nth(direction).click();
      await p.waitForTimeout(60);
      check((await grid.evaluate(e=>e.scrollLeft)-before)*(direction?1:-1)>5,key+' guide navigation');
    }
  }
  if(width===390||width===1440){
    for(const card of await p.locator('.blog-card a').all()){
      await p.mouse.move(0,0);
      await card.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
      const read=()=>card.evaluate(a=>[...a.querySelectorAll('.blog-kicker,h3,.blog-excerpt,.blog-more,.blog-more span')].map(e=>getComputedStyle(e).color));
      const before=await read();
      await card.locator('h3').hover();
      await p.waitForTimeout(250);
      const after=await read();
      check(before.length===5 && after.slice(0,3).every((v,i)=>v===before[i]) && before.slice(3).every(v=>v==='rgb(173, 80, 0)') && after.slice(3).every(v=>v===((home || key.includes('/furniture-disposal/') || key.includes('/zh/棄置傢俬/'))?'rgb(196, 68, 0)':'rgb(251, 186, 37)')),key+' guide hover '+after);
    }
    await p.mouse.move(0,0);
    if(width===390){
      const track=p.locator('.google-track');
      await track.evaluate(e=>e.scrollTo({left:0,behavior:'instant'}));
      for(const dir of ['prev','next']){
        await p.locator('.google-arrow-'+dir).click();
        await p.waitForTimeout(80);
        check(await track.evaluate((e,last)=>Math.abs(e.scrollLeft-(last?e.scrollWidth-e.clientWidth:0))<3,dir==='prev'),key+' review wrap '+dir);
      }
    }
    for(const summary of await p.locator('main details[name=faq] summary').all()){
      await summary.click();
      check(await summary.evaluate(e=>e.parentElement.open && e.parentElement.scrollWidth<=e.parentElement.clientWidth+1),key+' FAQ interaction');
    }
    await p.locator('main details[name=faq][open] summary').click();
  }
}

// Measure the content itself where a full-width section contains a narrower grid.
function serviceWidths(){
  return [...document.querySelectorAll('main h2')].map(h=>{
    const section=h.closest('#commercial-furniture,#office-clearance-comparison,#furniture-faq,#after-collection,section') || h.parentElement;
    const content=h.closest('.service-split,.piano-reuse,.near-layout,.home-award') ||
      section.querySelector(':scope > .office-comparison-photos,:scope > .clearance-scale,:scope > .furniture-routes') ||
      section.querySelector('.yard-types, .haul-grid, .kind-grid, .contact-layout') || section;
    const box=content.getBoundingClientRect();
    return {heading:h.innerText.trim().replace(/\s+/g,' '),width:Math.round(box.width),
      left:Math.round(box.left),right:Math.round(document.documentElement.clientWidth-box.right),
      standard:content.matches('.yard-types,.piano-reuse,.service-split,.haul-grid')};
  }).concat([...document.querySelectorAll('main .furniture-alternatives,main .home-award:not(:has(h2))')].map(el=>{
    const box=el.getBoundingClientRect();
    return {heading:el.className,width:Math.round(box.width),left:Math.round(box.left),
      right:Math.round(document.documentElement.clientWidth-box.right)};
  }));
}

function specialityWidths(){
  const failures=[];
  const viewport=document.documentElement.clientWidth;
  const expected=Math.min(1088,viewport-32);
  const grid=document.querySelector('.yard-scope .yard-types');
  if(!grid || grid.children.length!==3)return ['missing three type cards'];
  for(const el of [grid.closest('.yard-scope'),grid,...document.querySelectorAll('.piano-reuse')]){
    const bounds=el.getBoundingClientRect();
    if(Math.abs(bounds.width-expected)>1 || Math.abs(bounds.left-(viewport-expected)/2)>1)
      failures.push((el.querySelector('h2')?.innerText || 'type grid')+' expected centred '+expected+'px, got '+bounds.width+'px at '+bounds.left);
  }
  return failures;
}

function carpetLayout(){
  const failures=[];
  const box=e=>e.getBoundingClientRect();
  const note=document.querySelector('.carpet-types > p');
  const cards=document.querySelector('.carpet-types .yard-types');
  if(!note || !cards || !note.querySelector('a'))return ['missing carpet furniture link'];
  const range=document.createRange();
  range.selectNodeContents(note);
  const lines=range.getBoundingClientRect();
  if(getComputedStyle(note).textAlign!=='center' ||
     Math.abs(lines.left+lines.width/2-box(cards).left-box(cards).width/2)>2 ||
     Math.abs(box(note).top-box(cards).bottom-24)>1)
    failures.push('carpet card note alignment or gap');
  if(innerWidth>=1024 && lines.height>parseFloat(getComputedStyle(note).lineHeight)*1.5)
    failures.push('carpet card note wraps on desktop');
  const rows=document.querySelectorAll('.piano-reuse');
  if(rows.length!==3)failures.push('missing carpet photo rows');
  for(const row of rows){
    const photo=box(row.querySelector('.split-photo img'));
    const copy=row.querySelector('div:not(.split-photo)');
    const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT);
    const rects=[];
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(!node.textContent.trim())continue;
      range.selectNodeContents(node);
      rects.push(...Array.from(range.getClientRects()).filter(r=>r.width && r.height));
    }
    if(!rects.length || !photo.height){failures.push('missing carpet photo or copy');continue;}
    const top=rects[0].top, bottom=rects.at(-1).bottom;
    const offset=Math.abs(photo.top+photo.bottom-top-bottom)/2;
    const beside=photo.right<=box(copy).left+1 || photo.left>=box(copy).right-1;
    if(beside && offset>6)failures.push(row.querySelector('h2').textContent+' photo offset '+Math.round(offset)+'px');
    if(!beside && photo.bottom>top && photo.top<bottom)failures.push('stacked carpet photo overlaps text');
  }
  return failures;
}

function processLayout({width,categories}){
  const root=document.querySelector('#furniture-collection-process');
  const steps=[...root.querySelectorAll(':scope > ol > li')];
  const bounds=e=>e.getBoundingClientRect();
  const img=bounds(root.querySelector('.how-photo img')), list=bounds(root.querySelector('ol'));
  const title=root.querySelector('h2'), failures=[];
  const style=(e,pseudo)=>{
    const s=getComputedStyle(e,pseudo);
    return [s.fontFamily,s.fontSize,s.lineHeight,s.fontWeight,s.color];
  };
  const count=root.closest('.clearance-page')?3:4;
  if(steps.length!==count || steps.some(e=>getComputedStyle(e,'::before').color!=='rgb(173, 80, 0)'))
    failures.push(count+' orange steps');
  if(document.documentElement.scrollWidth>width+1 || document.querySelectorAll('.kind-grid details').length!==categories)
    failures.push('page overflow or category count');
  const text=steps.map(e=>{
    const range=document.createRange();
    range.selectNodeContents(e);
    return range.getBoundingClientRect();
  });
  if(list.width<width*.27 && list.width<300 || list.height>1250 || img.width<180 ||
     text.some((t,i)=>!t.height || t.left<list.left-1 || t.right>list.right+1 || t.top<(i?text[i-1]:bounds(title)).bottom-1))
    failures.push('collapsed or overlapping steps '+[list.width,list.height]);
  if(width<800){
    if(img.top<=list.bottom || img.width<list.width*.9) failures.push('photo must follow steps');
  }else{

    const end=text.at(-1).bottom;
    const offset=(img.top+img.bottom-text[0].top-end)/2;
    if(img.left<list.right-1 || Math.abs(offset)>15) failures.push('photo alignment '+Math.round(offset));
  }
  const signatures=steps.map(e=>JSON.stringify([style(e),style(e,'::before')]));
  if(new Set(signatures).size!==1)failures.push('inconsistent step typography');
  return {failures,fonts:JSON.stringify([style(title),signatures[0]])};
}

async function checkReviewCoverage(p,r){
  const section=p.locator('main .home-reviews');
  const required = r==="/locations/discovery-bay/" || [...outdoorKeys,...recreationKeys,...specialistKeys,'/air-conditioner-removal/','/washer-dryer-removal/','/carpet-removal/','/bicycle-removal/','/outdoor-furniture-removal/','/piano-removal/','/massage-chair-disposal/','/sofa-removal/','/mattress-disposal/','/bed-removal/','/wardrobe-removal/','/table-desk-removal/'].some(path=>r===path||r===pairs[path]);
  const table=r==='/table-desk-removal/'||r===pairs['/table-desk-removal/'];
  if(!await section.count()){
    if(required||routes.indexOf(r)<4||process.argv.includes("--all-reviews"))errors.add(r+' missing service reviews');
    const quotes=await p.locator('main blockquote').count();
    const state=quotes?'standalone quotes: '+quotes:'no review cards';
    console.log('REVIEWS',r,state);
    notes.add(r+' review coverage: '+state);
    return;
  }
  console.log('REVIEWS',r,'shared section');
  check(await section.locator('.google-count').count()>0,r+' review count missing');
  check(await section.locator('.google-track blockquote').count()>=3,r+' missing review cards');
  const score=section.locator('a.google-score[href="https://share.google/3IVMyLSjZERIBvTpV"]');
  check(await score.isVisible(),r+' missing visible Google profile link');
  check(await score.locator('.google-wordmark').isVisible() && await score.locator('.google-view').isVisible(),r+' missing logo or review link label');
  check(await score.locator('.review-stars > span:visible').count()===5,r+' missing five visible Google stars');
  const rating=Number(await score.locator('strong').first().textContent({timeout:1000}).catch(()=>''));
  check(rating>0&&rating<=5&&/\d/.test(await score.innerText()),r+' invalid Google rating');
  check(/\d/.test(await score.locator('.google-count').innerText()),r+' invalid Google count');
  if(!required)return;
  const cards=section.locator('.google-track blockquote');
  check(await cards.count()===3 && await cards.locator('.review-stars > span').count()===15,r+' expected three rated reviews');
  check(await cards.locator('time[datetime]:visible').count()===3,r+' missing review dates');
  if(carpet.includes(r)){
    check((await cards.locator('.google-person strong').allTextContents()).join('|')==='Gary Lui|Hk Mok|Ching-tsz Yu',r+' incorrect carpet review selection');
    const zh=r.startsWith('/zh/');
    check(await cards.filter({hasText:zh?'譯自英文':'Translated from Chinese'}).count()===(zh?1:2),r+' missing carpet translation disclosure');
  }
  if(r==='/bicycle-removal/'||r===pairs['/bicycle-removal/']){
    check((await cards.locator('.google-person strong').allTextContents()).join('|')==='Brenda Ho|Ling Ling|Ching-tsz Yu',r+' incorrect bicycle review selection');
    const zh=r.startsWith('/zh/');
    check(await cards.filter({hasText:zh?'譯自英文':'Translated from Chinese'}).count()===(zh?1:2),r+' missing bicycle translation disclosure');
  }
  if(r==='/outdoor-furniture-removal/'||r===pairs['/outdoor-furniture-removal/']){
    check((await cards.locator('.google-person strong').allTextContents()).join('|')==='Iain|Diana Wong|Ching-tsz Yu',r+' incorrect outdoor review selection');
    const zh=r.startsWith('/zh/');
    check(await cards.filter({hasText:zh?'譯自英文':'Translated from Chinese'}).count()===(zh?1:2),r+' missing outdoor translation disclosure');
  }
  if(r==='/piano-removal/'||r===pairs['/piano-removal/']){
    check((await cards.locator('.google-person strong').allTextContents()).join('|')==='Stephanie Cuvelier|Ching-tsz Yu|Terese Lee',r+' incorrect piano review selection');
    const zh=r.startsWith('/zh/');
    check(await cards.filter({hasText:zh?'譯自英文':'Translated from Chinese'}).count()===(zh?2:1),r+' missing piano translation disclosure');
  }
  if(r==='/massage-chair-disposal/'||r===pairs['/massage-chair-disposal/']){
    check((await cards.locator('.google-person strong').allTextContents()).join('|')==='Ckayee Nicole|Wai Keung Liu|Kyle YU',r+' incorrect chair review selection');
    if(!r.includes('/zh/'))check(await cards.filter({hasText:'Translated from Chinese'}).count()===3,r+' missing translation disclosure');
  }
  if(table){
    const names=await cards.locator('.google-person strong').allTextContents();
    check(names.join('|')==='Gloria Li|Iain|Justine SI',r+' incorrect review selection');
    if(r.includes('/zh/'))check(await cards.filter({hasText:'英文評價中譯'}).count()===3,r+' missing translation disclosure');
  }
  await p.setViewportSize({width:390,height:880});
  const track=section.locator('.google-track');
  for(const dir of ['prev','next']){
    const button=section.locator('.google-arrow-'+dir);
    if(!await button.isVisible()){errors.add(r+' missing review '+dir);continue}
    await button.click();
    await p.waitForTimeout(180);
    check(await track.evaluate((e,last)=>e.scrollWidth>e.clientWidth && Math.abs(e.scrollLeft-(last?e.scrollWidth-e.clientWidth:0))<3,dir==='prev'),r+' review wrap '+dir);
  }
}

function reviewSections({categories,expectQuote,allowTypesIntro}){
  const issues=new Set(), failures=[], seen=new Set();
  const all=s=>[...document.querySelectorAll(s)], box=e=>e.getBoundingClientRect();
  const visible=e=>e && e.getClientRects().length && box(e).height;
  const main=document.querySelector('main');
  const label=e=>e.textContent.trim().replace(/\s+/g,' ').slice(0,32);
  const report=(e,why)=>issues.add(why+' '+label(e));
  if(document.documentElement.scrollWidth>innerWidth+1)failures.push('page overflow');
  if(!visible(document.querySelector('h1')) || !visible(document.querySelector('footer')))failures.push('hero or footer missing');
  if(all('.kind-grid details').length!==categories)failures.push('category count');
  for(const grid of main.querySelectorAll('.chair-alternatives, .yard-scope:has(.yard-types)')){
    const title=grid.querySelector(':scope > h2');
    const types=grid.querySelector(':scope > .yard-types');
    const intro=types?.previousElementSibling;
    const hasIntro=allowTypesIntro && intro?.matches('p') && intro.previousElementSibling===title;
    if(types && ((!hasIntro && intro!==title) || grid.querySelectorAll(':scope > h2').length!==1 ||
       types.querySelectorAll(':scope > article').length!==3 || (title && box(title).bottom>box(types).top)))
      failures.push('item-type grid needs its own heading directly above three cards');
    const cards=[...grid.querySelectorAll(':scope > div:not(.yard-types), .yard-types > article')].filter(visible).map(box);
    if(!visible(title)||!cards.length){failures.push('missing options heading or cards');continue}
    const center=(Math.min(...cards.map(c=>c.left))+Math.max(...cards.map(c=>c.right)))/2;
    const lines=new Map(), range=document.createRange(), walker=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      range.selectNodeContents(walker.currentNode);
      for(const rect of range.getClientRects()){
        if(!rect.width)continue;
        const y=Math.round(rect.top), line=lines.get(y)||rect;
        lines.set(y,{left:Math.min(line.left,rect.left),right:Math.max(line.right,rect.right)});
      }
    }
    if(!lines.size||[...lines.values()].some(line=>Math.abs((line.left+line.right)/2-center)>2))
      failures.push('heading text off centre above cards: '+label(title));
  }
  if(location.pathname===encodeURI('/zh/棄置冷氣機/')){
    for(const heading of main.querySelectorAll('h2')){
      const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT), range=document.createRange();
      let previous='',top;
      while(walker.nextNode()){
        const node=walker.currentNode;
        for(let i=0;i<node.length;i++){
          range.setStart(node,i); range.setEnd(node,i+1);
          const y=range.getBoundingClientRect().top, ch=node.data[i];
          if(Math.abs(y-top)>5 && ['冷氣','氣機','可以'].includes(previous+ch)) failures.push('Split AC heading phrase '+heading.textContent);
          previous=ch; top=y;
        }
      }
    }
  }
  const quote=main.querySelector('#quote-checklist:not(li)');
  if(main.querySelector('#commercial-arrangements')){
    const link=main.querySelector('[data-shared="contact-info"] .cta a');
    if(quote || !link || !visible(link) || box(link).height<44 || main.querySelector('.clearance-number')) failures.push('clearance contact CTA');
  } else if(expectQuote || quote){
    const buttons=quote?.querySelectorAll('.cta a[href="https://wa.me/85298477838"]');
    const button=buttons?.[0];
    const expectedLabel=location.pathname.startsWith('/zh/')?'WhatsApp 查詢報價':'Get a WhatsApp quote';
    if(buttons?.length!==1 || !visible(button) || button.innerText.trim()!==expectedLabel ||
       getComputedStyle(button).visibility!=='visible' || box(button).height<44){
      failures.push('missing or invalid final WhatsApp quote button');
    }
    if(button && (!button.matches('#quote-checklist > div > .cta:last-child > a') ||
       box(button).top < box(button.closest('.cta').previousElementSibling || quote).bottom))
      failures.push('WhatsApp button must follow the quotation instructions');
    const photo=quote?.querySelector(':scope > img'), copy=quote?.querySelector(':scope > div');
    const pricing=main.querySelector('#furniture-quote .quote-overview');
    if(!visible(photo)||!visible(copy)||!visible(pricing))failures.push('missing quotation or pricing columns');
    else {
      const a=box(photo), b=box(copy), ref=box(pricing);
      const near=(x,y)=>Math.abs(x-y)<=1;
      if(innerWidth>=800){
        if(!near(a.left,ref.left)||!near(b.right,ref.right)||b.right-a.left>1089)
          failures.push('quotation width differs from pricing or exceeds 1088px');
        if(!near(a.width,b.width)||!near(b.left-a.right,48)||!near(a.top+a.height/2,b.top+b.height/2))
          failures.push('quotation columns, gap or vertical alignment');
      }else if(!near(a.left,ref.left+16)||!near(a.right,ref.right-16)||!near(a.left,b.left)||!near(a.right,b.right)||a.bottom>b.top)
        failures.push('stacked quotation order or gutters');
    }
  }
  if(main.querySelector('.piano-comparison')){
    const rows=all('main .item-open .service-split');
    const panel=main.querySelector('.piano-guidance');
    if(rows.length!==3 || !panel)failures.push('missing piano photo row or guidance');
    else {
      for(const el of [...rows,main.querySelector('.piano-comparison')]){
        if(Math.abs(box(el).left-box(panel).left)>1 || Math.abs(box(el).right-box(panel).right)>1)
          failures.push('piano section edges differ');
      }
      for(const row of rows){
        const [photo,copy]=row.children;
        if(!visible(photo)||!visible(copy) || (innerWidth>=768
          ? box(photo).right>box(copy).left
          : box(photo).top-box(copy).bottom<16))failures.push('piano photo layout');
      }
      if(all('.piano-comparison :is(td,th)').some(cell=>getComputedStyle(cell).fontSize!==getComputedStyle(panel.querySelector('p')).fontSize))
        failures.push('piano table text size');
    }
  }
  const list=main.querySelector('.mattress-checklist ul');
  if(main.querySelector('.mattress-price')){
    const note=list?.nextElementSibling;
    if(!visible(list)||!visible(note)||!note.matches('p:not(.cta)'))failures.push('missing mattress quotation list or note');
    else {
      const gap=box(note).top-box(list.lastElementChild).bottom;
      if(Math.abs(gap-(innerWidth<800?12:16))>1)failures.push('mattress quote list to note '+gap);
    }
  }
  // Measure from the last list item to the next content edge. A CTA wrapper
  // may contain its own top padding or a link with an additional margin.
  const prose=':is(.service-split,.chair-row,.yard-feature,.piano-reuse,.near-layout,.trust-layout,.homepage-donation,.mattress-after-collection,#quote-checklist,.bedding-inclusions,.faq-a,details[name=faq])';
  const expected=innerWidth<800?12:16;
  function checkFlow(container){
    for(const next of container.querySelectorAll(':is(p,ul,ol) + :is(p,ul,ol)')){
      const prev=next.previousElementSibling;
      if(!next.closest(prose)||next.closest('.kind-grid')||!visible(prev)||!visible(next))continue;
      const bottom=box(prev.matches('ul,ol')?prev.lastElementChild:prev).bottom;
      const cta=next.matches('p.cta');
      const first=cta?next.querySelector('a'):next.matches('ul,ol')?next.firstElementChild:next;
      if(!visible(first))continue;
      const gap=box(first).top-bottom;
      // Homepage and main clearance navigation text links retain normal paragraph spacing.
      const button=cta && !next.closest(':is(.home-page,.clearance-page) :is(.home-trust, #service-areas, [data-shared="faq"], [data-shared="blog-teaser"])');
      const min=button?expected+8:expected;
      const max=button?expected+12:expected;
      if(gap<min-1||gap>max+1)failures.push(prev.tagName+' to '+(button?'button':next.tagName)+' gap '+gap.toFixed(1)+'px before '+label(next));
    }
  }
  checkFlow(main);
  const keepTogether = new Map([
    ['Furniture Disposal','Furniture Disposal'],
    ['Massage Chair Removal','Chair Removal'],
    ['Outdoor Furniture Removal','Furniture Removal'],
    ['Massage chair recycling','chair recycling'],
    ['How collection works','collection works'],
    ['Multiple bicycle collection','bicycle collection'],
    ['View 1823 disposal guidance','disposal guidance']
  ]);
  function checkEnding(e){
    if(!visible(e)||e.closest('.kind-grid,.google-track,.review-grid')||e.querySelector('p,li'))return;
    if(e.querySelector('.collection-ending')&&e.clientWidth&&e.scrollWidth>e.clientWidth+2)failures.push('phrase exceeds column '+label(e));
    if(e.matches('h1,h2,h3,p,li,summary')&&e.offsetHeight>parseFloat(getComputedStyle(e).lineHeight)*1.7){
      const w=document.createTreeWalker(e,4),range=document.createRange();
      let node,y=-999,last='',lines=0;
      while(node=w.nextNode())for(let i=0;i<node.length;i++){
        range.setStart(node,i);range.setEnd(node,i+1);
        const r=range.getBoundingClientRect();if(!r.width)continue;
        if(Math.abs(r.top-y)>8){
          if(e.matches('.haul-grid h3 + p') && last.trim()==='and') failures.push('isolated conjunction '+label(e));
          lines++;last='';y=r.top
        }
        last+=node.data[i];
      }
      const phrase=keepTogether.get(e.innerText.trim());
      const text=e.innerText.trim();
      if(lines===2 && (
        (e.matches('footer li,.home-service-link h3') && text==='Demolition & Reinstatement') ||
        (e.matches('.haul-grid h3') && /^(Beds and mattresses|Massage chairs|Fridges and freezers|Air conditioners)$/.test(text)) ||
        (e.matches('.haul-grid p:has(a:only-child)') && text==='Wardrobe removal')
      ))return;
      if(e.matches('.haul-grid h3 + p') && text==='Countertop, freestanding and integrated dishwashers.' && last.trim()==='dishwashers.'){
        const ctx=document.createElement('canvas').getContext('2d');
        ctx.font=getComputedStyle(e).font;
        if(ctx.measureText('integrated dishwashers.').width>e.clientWidth)return;
      }
      if(phrase && e.matches('.home-service-link h3,h1,h2,.piano-guidance p') && !last.trim().endsWith(phrase))
        failures.push('split closing phrase '+phrase);
      if(lines>1&&/^(?:[一-龥][。，！？]?|[a-z]{3,}[.!?]?|[。，！？])$/i.test(last.trim())){
        if(/^[一-龥。，！？]/.test(last.trim())&&e.matches('h1,h2,h3,summary'))failures.push('isolated heading ending '+label(e));
        else report(e,'short ending '+last.trim());
      }
    }
  }
  for(const e of all('main :is(h1,h2,h3,p,li,summary),footer li'))checkEnding(e);
  if(![320,390,768,1086,1440].includes(innerWidth))return {failures,issues:[]};
  for(const e of all('main :is(h1,h2,h3,p,li,summary),footer :is(p,li)')){
    if(!visible(e)||e.closest('.kind-grid,.google-track,.review-grid,nav')||e.querySelector('p,li'))continue;
    if(e.clientWidth && e.scrollWidth>e.clientWidth+2)report(e,'overflow');
    const next=e.nextElementSibling;
    // Footer navigation labels, award captions and hero actions use compact spacing.
    if(visible(next)&&next.matches('p,ul,ol,.cta')&&e.matches('h2,h3,p')&&
       !e.closest('footer,.homepage-award,.home-award,.page-hero,.home-hero,.quote-actions')){
      const edge=next.matches('.cta')&&next.querySelector('a')?box(next.querySelector('a')).top:
        box(next).top+parseFloat(getComputedStyle(next).paddingTop);
      if(edge>=box(e).bottom-1&&edge-box(e).bottom<5)report(e,e.tagName+' to '+next.tagName+' tight');
    }
    if(e.matches('p:not(.cta)')&&innerWidth===1440){
      const text=e.innerText.trim();
      if(text.length>45&&seen.has(text))report(e,'duplicate paragraph');
      seen.add(text);
      if(text.length>(document.documentElement.lang.startsWith('zh')?160:420))report(e,'long paragraph');
    }
    for(const a of e.querySelectorAll('a'))if(e.matches('p:not(.cta)')&&!e.matches('.haul-grid article > p:last-child')&&a.previousSibling?.nodeType===3&&a.previousSibling.textContent.trim()&&getComputedStyle(a).fontSize!==getComputedStyle(e).fontSize)report(a,'inline link size');

  }
  for(const list of all('main ul,main ol')){
    const p=list.nextElementSibling;
    if(visible(list)&&visible(p)&&p.matches('p')&&!list.closest('.kind-grid')&&box(p).top-box(list).bottom<8&&box(p).top>=box(list).bottom-1)report(p,'list to paragraph tight');
  }
  for(const img of all('main :is(.service-split,#quote-checklist,.mattress-bulk,.chair-row) > img')){
    const col=img.nextElementSibling;
    if(!visible(col)||!visible(img)||box(img).right>box(col).left+1)continue;
    const parts=[...col.querySelectorAll('h2,h3,p,li')].filter(visible);
    if(parts.length&&Math.abs(box(img).top+box(img).bottom-box(parts[0]).top-box(parts.at(-1)).bottom)>24)report(parts[0],'photo centre');
  }
  for(const card of all('main .chair-alternatives article,main .blog-card,main .haul-grid article')){
    if(!visible(card))continue;
    const sibling=card.nextElementSibling;
    if(visible(sibling)&&Math.abs(box(card).top-box(sibling).top)<2&&Math.abs(box(card).height-box(sibling).height)>2)report(card,'unequal cards');
  }
  for(const btn of all('.home-reviews button,.carousel-nav button'))if(visible(btn)&&!btn.getAttribute('aria-label')&&!btn.textContent.trim())report(btn,'unnamed control');
  for(const d of all('main .service-faq details,main details[name=faq]')){
    const open=d.open; d.open=true;
    checkFlow(d);
    d.querySelectorAll("p,li").forEach(checkEnding);
    const answer=d.querySelector('p');
    if(answer&&(!visible(answer)||answer.scrollWidth>answer.clientWidth+2))report(d,'expanded FAQ');
    d.open=open;
  }
  return {failures,issues:[...issues]};
}

function collectionTypography(){
  const root=document.querySelector('main');
  const issues=[];
  const metrics=e=>{
    const s=getComputedStyle(e);
    return [s.fontSize,s.lineHeight,s.fontFamily.split(",")[0]].join(' / ');
  };
  function compare(reference,selector){
    const ref=root.querySelector(reference);
    if(!ref){issues.push('missing reference '+reference);return}
    const target=metrics(ref);
    for(const e of root.querySelectorAll(selector)){
      if(metrics(e)!==target)issues.push(e.tagName+' '+e.textContent.trim().slice(0,30)+' '+metrics(e)+' expected '+target);
    }
  }
  compare('#furniture-collection-process h2,[data-shared^="how-it-works"] h2','h2:not(.kind-grid *, .homepage-award *, .home-award *)');
  compare('#furniture-collection-process ol li,[data-shared^="how-it-works"] li',
    ':is(p,li,details summary):not(.kind-grid *, .cta, .quote-actions *, .page-hero *, .home-hero *, nav *, .home-reviews *, .blog-card *, .service-card *, .haul-grid *, .homepage-award *, .home-award *, .collection-links, #furniture-items > p, #furniture-collection-process p, .collection-testimonial *, .bedding-actions *)');
  const action='.haul-grid article > p:last-child a';
  if(root.querySelector(action))compare(action,action);
  return issues;
}


const standardArrival=['/air-conditioner-removal/','/washer-dryer-removal/','/piano-removal/','/bed-removal/','/bicycle-removal/','/carpet-removal/','/mattress-disposal/','/outdoor-furniture-removal/','/sofa-removal/','/table-desk-removal/','/wardrobe-removal/'];
const specialistArrival=['/massage-chair-disposal/','/pool-table-removal/'];
async function checkArrival(p,r,zh){
  const route=[...standardArrival,...specialistArrival].find(path=>path===r||pairs[path]===r);
  check(!!route,r+' unclassified arrival policy');
  const step=p.locator('#furniture-collection-process > ol > li').nth(2);
  const text=(await step.textContent()).replace(/\s+/g,' ').trim();
  if(specialistArrival.includes(route)){
    check(text.includes(route==='/pool-table-removal/'?(zh?'最快 1 小時內上門':'we can arrive in as little as 1 hour'):(zh?'最快可在 1 小時內上門':'we can arrive in as little as 1 hour')),r+' chair arrival');
    return;
  }
  if(route==='/washer-dryer-removal/'||route==='/air-conditioner-removal/'){
    const wording=zh?'視乎檔期，最快可在 1 小時內上門。':'Depending on availability, we can arrive in as little as 1 hour.';
    check(text.includes(wording)&&text.split(wording).length===2,r+' conditional one-hour arrival');
    return;
  }
  const wording=route==='/wardrobe-removal/'&&!zh
    ? 'Depending on availability, we can arrive in as little as 1 hour for freestanding wardrobes.'
    : zh?'可安排即日清走，視乎檔期，最快可在 1 小時內上門。':'Depending on availability, we can arrive in as little as 1 hour.';
  check(text.includes(wording)&&text.split(wording).length===2,r+' conditional one-hour arrival');
  if(route==='/wardrobe-removal/')check(text.includes(zh?'獨立式衣櫃':'freestanding wardrobes'),r+' missing freestanding wardrobe restriction');
  if(route==='/carpet-removal/')check(text.includes(zh?'非固定式地毯':'loose rugs'),r+' missing rug restriction');
  if(route==='/outdoor-furniture-removal/')check(text.includes(zh?'棄置':'disposal'),r+' disposal scope');
}

async function checkMattress(p,r,zh){
  const steps=await p.locator('#furniture-collection-process > ol > li').allTextContents();
  const faq=p.locator('#furniture-faq details');
  check(await faq.count()===5,r+' mattress FAQ count');
  check(steps.length===3&&/10 (minutes|分鐘)/.test(steps[1])&&/15(–| 至 )30/.test(steps[2]),r+' quote and call timing');
  const duration=await faq.first().textContent();
  check(/within an hour of arrival|到場後通常可在一小時內/.test(duration),r+' collection duration after arrival');

  check(await p.locator('#quote-checklist,a[href="#quote-checklist"]').count()===0,r+' obsolete quote checklist');
}

function checkItemSpacing(){
  const errors=[], rect=e=>e.getBoundingClientRect();
  const bulk=document.querySelector('.mattress-bulk');
  if(bulk){
    const paragraphs=[...bulk.querySelectorAll(':scope > div > p')];
    if(paragraphs.length!==3)errors.push('commercial mattress paragraph count');
    const gap=innerWidth<768?12:16;
    paragraphs.slice(1).forEach((p,i)=>{
      const actual=rect(p).top-rect(paragraphs[i]).bottom;
      if(Math.abs(actual-gap)>1)errors.push('commercial mattress paragraph gap '+actual+' expected '+gap);
    });
  }
  if(document.querySelector('.sofa-price') && (document.querySelector('main').textContent.match(/HK[$]980/g)||[]).length!==1)
    errors.push('expected one sofa minimum price in page copy');
  const major=innerWidth<768?40:64, heading=innerWidth<768?20:24;
  const sections=[...document.querySelectorAll('article.furniture-subservice .imported-stack > *')]
    .flatMap(e=>e.matches('div.home-copy')?[...e.children]:[e])
    .filter(e=>e.offsetHeight);
  let previous;
  for(const e of sections.slice(sections.findIndex(x=>x.id==='furniture-collection-process'))){
    const nodes=e.matches('#service-areas,.bedding-inclusions,.piano-guidance,.piano-comparison')?[e]:
      [...e.querySelectorAll('h2,h3,img,p,ol,ul,a,.yard-types,figure,blockquote,details,.kind-grid,.chair-alternatives > div,video')]
        .filter(x=>rect(x).height&&!x.closest('details:not([open]) *'));
    const gap=Math.round(Math.min(...nodes.map(x=>rect(x).top))-previous);
    if(previous!==undefined && Math.abs(gap-major)>2) errors.push((e.id||e.className)+' visible gap '+gap);
    previous=Math.max(...nodes.map(x=>rect(x).bottom));
  }
  for(const h of document.querySelectorAll('main h2')){
    if(!h.nextElementSibling)continue;
    const next=h.closest('#quote-checklist,#furniture-collection-process,.mattress-bulk')?
      [...h.parentElement.children].filter(x=>x!==h && rect(x).height):[h.nextElementSibling];
    const gap=Math.round(Math.min(...next.map(x=>rect(x).top))-rect(h).bottom);
    if(Math.abs(gap-heading)>2)errors.push(h.textContent+' heading gap '+gap);
  }
  for(const row of document.querySelectorAll('.item-open,.yard-details,.mattress-advice')){
    const children=[...row.children].filter(x=>rect(x).height);
    children.slice(1).forEach((x,i)=>{
      const gap=Math.round(rect(x).top-rect(children[i]).bottom);
      if(Math.abs(gap-major)>2)errors.push(row.className+' inner gap '+gap);
    });
  }
  const cards=[...document.querySelectorAll('.chair-alternatives > div')];
  if(document.querySelector('.sofa-price') && cards.length!==3)errors.push('sofa alternative count');
  for(const card of cards){
    if(getComputedStyle(card).backgroundColor!=='rgb(247, 244, 237)' ||
       getComputedStyle(card.querySelector('svg')).color!=='rgb(173, 80, 0)')errors.push('alternative colours');
    if(cards.some(x=>Math.abs(rect(x).top-rect(card).top)<2 && Math.abs(rect(x).height-rect(card).height)>1)) errors.push('alternative heights');
  }
  return errors;
}

function coverageLayout() {
  const section = document.querySelector('#service-areas');
  if (!section) return {errors:['missing service areas']};
  const box = e => e.getBoundingClientRect();
  const mobile = innerWidth < 768;
  const errors = [];
  const layout = section.querySelector('.near-layout');
  const heading = layout.querySelector('h2');
  const paragraphs = [...layout.querySelectorAll('p:not(.cta)')];
  const button = layout.querySelector('.cta a');
  const banner = getComputedStyle(section, '::before');
  const faq = section.nextElementSibling?.querySelector('h2');
  const edge = box(layout).left;
  const actual = el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };
  const question = section.nextElementSibling?.querySelector('summary');
  if (!question || Math.abs(actual(question).left-edge)>2) errors.push('coverage differs from FAQ text');
  if (Math.abs(box(section).width - document.documentElement.clientWidth)>2 || !banner.maskImage.includes('gradient')) errors.push('skyline width or fade');
  if (!button || paragraphs.length!==2 || !/18/.test(paragraphs[0].textContent) || !/nearest accessible road|道路/.test(paragraphs[1].textContent)) errors.push('coverage copy or action');
  for (const p of paragraphs) if (Math.abs(actual(p).left-edge)>2) errors.push('coverage text inset');
  if (mobile && actual(heading).top < box(section).top+parseFloat(banner.height)) errors.push('coverage text overlaps skyline');
  for (const rect of [actual(heading),box(button)]) {
    if (Math.abs(mobile ? (rect.left+rect.right-document.documentElement.clientWidth)/2 : rect.left-edge)>2) errors.push('coverage heading or action alignment');
  }
  if (!faq || !section.nextElementSibling.matches('.service-faq') || Math.abs(box(faq).top-box(section).bottom-(mobile?40:64))>2) errors.push('coverage to FAQ gap');
  return {edge,errors};
}

// Verify customer-facing steps independently of the shared rendering template.
function checkMainSteps(doc,r){
  if(appliances.includes(r)){
    const zh=r.startsWith('/zh/'),steps=doc.querySelectorAll('#furniture-collection-process ol li');
    check(steps.length===3 && (zh?['電器相片','10 分鐘','1 小時']:['your appliances','10 minutes','1 hour']).every((term,i)=>steps[i].text.includes(term)),r+' appliance steps');
    const tiles=doc.querySelectorAll('.appliance-tiles a.item-card');
    if(zh){
      for(const tile of tiles){
        const item=decodeURI(tile.getAttribute('href')).split('/')[2];
        check(item.startsWith('棄置') && tile.querySelector('span')?.text.trim(),r+' paid disposal link '+item);
      }
      const oven=doc.querySelector('.appliance-ovens');
      check(oven.querySelector('h3').text==='嵌入式焗爐及蒸焗爐拆卸' && oven.querySelector('a').text.trim()==='了解焗爐棄置服務 →',r+' oven positioning');
      for(const el of doc.querySelectorAll('.page-hero, .appliance-tiles, .appliance-ovens, .appliance-intro'))check(!el.text.includes('回收'),r+' ambiguous recycling service offer');
      check(doc.querySelector('#after-collection').text.includes('回收設施') && doc.querySelector('#furniture-faq').text.includes('政府免費回收'),r+' recycling guidance');
    }else{
      for(const path of ['/washer-dryer-removal/','/dishwasher-removal/'])check(tiles.some(t=>t.getAttribute('href')===path),r+' appliance link '+path);
    }
    check(doc.querySelectorAll('.appliance-intro').length===1 && !doc.querySelector('.appliance-examples,.haul-more'),r+' one appliance intro without extra list');
    check(!doc.querySelector('#furniture-items,.kind-grid'),r+' no duplicate item catalogue');
    const targets=doc.querySelectorAll('#furniture-quote .mixed-collection a').map(a=>decodeURI(a.getAttribute('href')));
    check(targets.join('|')===(zh?'/zh/棄置傢俬/|/zh/清理垃圾/':'/furniture-disposal/|/junk-removal/'),r+' localised mixed collection links');
    const note=doc.querySelector('.appliance-intro')?.text.trim();
    check(note===(zh?'熱水爐、吸塵機、風扇、抽濕機及其他小型家電也可一併清走。':'We can also collect water heaters, vacuum cleaners, fans, dehumidifiers and other small appliances.'),r+' supplementary collection wording');
    const buyback=doc.querySelectorAll('#furniture-faq details').find(e=>e.querySelector('summary')?.text.includes(zh?'收購':'buy used'))?.querySelector('.faq-a')?.text || '';
    check((zh?['不收購二手電器或廢料','上門清走需收費']:['charge for collection','don’t buy used appliances or scrap']).every(term=>buyback.includes(term)),r+' paid collection and no buyback');
    check(!doc.querySelector('main').text.includes('熱水爐回收服務'),r+' water heater positioning');
    for(const word of zh?['熱水爐','蒸焗爐拆卸','商用','分體式冷氣機請先另約專人拆卸。','收據','15 至 30 分鐘']:['water heaters','steam ovens','commercial','Have split air conditioners dismantled separately.','receipts','15–30 minutes'])check(doc.querySelector('main').text.includes(word),r+' missing '+word);
    return;
  }
  if(furnitureHeadings[r]){
    const zh=r.startsWith('/zh/');
    const steps=doc.querySelectorAll('#furniture-collection-process > ol > li');
    const expected=zh?[['相片或短片','所在地區','日期'],['10 分鐘','大型清場'],['預約','1 小時','15 至 30 分鐘','核對']]:[['photos or a short video','district','preferred date'],['10 minutes','details'],['collection time','1 hour','15–30 minutes','check everything']];
    check(steps.length===3 && expected.every((terms,i)=>terms.every(word=>steps[i].text.includes(word))),r+' clearance timing and scope');
    const services=['sofa-removal','mattress-disposal','bed-removal','wardrobe-removal','table-desk-removal','massage-chair-disposal','piano-removal','outdoor-furniture-removal','pool-table-removal'].map(slug=>'/'+slug+'/');
    const tileLinks=doc.querySelectorAll('.furniture-tiles a').map(a=>decodeURI(a.getAttribute('href')));
    check(tileLinks.length===9 && services.every((url,i)=>tileLinks[i]===(zh?pairs[url]:url)),r+' nine furniture services');
    check(doc.querySelector('main').text.includes(zh?'無隱藏收費':'No Hidden Fees') && !doc.querySelector('#commercial-arrangements img') && doc.querySelectorAll('#commercial-arrangements details').length===2,r+' pricing and commercial layout');
    check(!doc.querySelector('.extra-items,#furniture-items,.kind-grid,.office-service-links') && doc.querySelectorAll('.furniture-tiles a.item-card img').length===9,r+' furniture grid without duplicate catalogue');
    const linksNav=doc.querySelectorAll('.clearance-nav a');
    const targets=['collection-scope','commercial-furniture','restaurant-clearance','warehouse-clearance'];
    check(!linksNav.length && targets.every(id=>doc.querySelectorAll('#'+id).length===1),r+' clearance shortcuts');
    check(doc.querySelector('#warehouse-clearance .stock-photo')?.getAttribute('src')==='/moving/warehouse-shelving.webp',r+' warehouse shelving photo');
    check(!doc.querySelector('.quote-jump') && !doc.querySelector('#quote-checklist') && doc.querySelector('#furniture-collection-process > ol + .how-photo'),r+' quote checklist');
    check(doc.querySelector('.page-hero .hero-rating') && !doc.querySelector('#warehouse-clearance a') && doc.querySelector('#office-dismantling a[href="'+(zh?pairs['/office-demolition/']:'/office-demolition/')+'"]') && doc.querySelector('.homepage-award img'),r+' clearance proof and warehouse link');
    const links=doc.querySelectorAll('main a[href^="https://wa.me/85298477838?text="]');
    // 6U — keep the policies in their approved locations.
    const policies = [
      ['#furniture-quote .quote-terms',['保護物料','另行報價','入閘費'],['protective coverings','separately in advance','entry fees']],
      ['#collection-scope',['免費簡單掃地'],['basic sweep is free']],
      ['#commercial-furniture .stacked-options li:last-child',['機密文件'],['confidential documents']],
      ['#office-dismantling',['分項報價','殘膠','屏風','接待枱','招牌'],['quoted separately','adhesive removal','workstation screens','reception counters','signs and logos']],
      ['.flat-copy',['按要求','專業清潔','HK$4,800','650'],['on request','Professional cleaning','HK$4,800','650']],
      ['#warehouse-clearance',['存貨','大型貨架','迷你倉'],['unwanted stock','racking','mini-storage']],
      ['#commercial-quote-details',['各工作區','最大件物品','上落貨區','存貨相片','種類','數量','尺寸','重量','搬運通道'],['each work area','largest item','loading bay','photos of unwanted stock','type and quantity','dimensions','weight','access']],
      ['#clearance-fees',['數量、大小、重量','多車次','泊車費','收據','保護物料'],['quantity, size, weight','truckloads','Parking','receipts','protective coverings']],
      ['#furniture-faq details:nth-of-type(1)',['各房間','免費報價','交吉限期'],['each room','handover deadline','based only on photos or video']],
      ['#furniture-faq details:nth-of-type(4)',['入牆櫃','另行評估','單獨拆卸'],['Built-in cabinets','separately','dismantling alone']],
      ['#commercial-furniture',['夾萬','學校','殘膠'],['safes','school office furniture','adhesive removal']],
      ['#commercial-arrangements',['初步評估','車輛資料','公眾假期'],['vehicle details','public holidays','initial assessment']],
      ['#after-collection .clearance-info .faq-a p:first-child',['住宅及商業客戶','免費索取','正式報價單','公司發票','Speedy Move 收據','抬頭','參考編號'],['formal quotes','invoices','Speedy Move receipts','free of charge','homes and businesses','billing name','reference number']],
      ['#after-collection .clearance-info .faq-a p:nth-child(2)',['廢物處理設施的收據與公司收據不同','專車清運','預約前','確認能否安排'],['disposal facility receipt is a separate document','dedicated truckload','before booking','check availability']],
      ['#furniture-faq details:nth-of-type(2)',['視乎檔期另約時間','分開安排及報價'],['arrange another collection','scheduled and quoted separately']],
      ['#furniture-faq details:nth-of-type(3)',['代理人','聯絡你','你的代表核對','免費 WhatsApp 清場相片'],['authorised agent','contact you','your representative','free completion photos on WhatsApp']],
      ['#furniture-faq details:nth-of-type(5)',['牆身及地板','石材','保護物料'],['walls and floors','marble','protective coverings']],
      ['#furniture-faq details:nth-of-type(7)',['自行向管理處','保險','上落貨限制'],['vehicle registration','insurance','loading restrictions']],
      ['main',['各房間','工作區','上落貨區','存貨相片','尺寸','重量','蟲患'],['each room','work area','largest item','photos of unwanted stock','dimensions','weight','pests']]
    ];
    for (const [selector,cn,en] of policies)
      check((zh?cn:en).every(term=>doc.querySelector(selector)?.text.includes(term)),r+' clearance policy '+selector);
    const stock=doc.querySelector('#warehouse-clearance');
    check(doc.querySelector('#commercial-arrangements')?.querySelectorAll('li').length===3 && doc.querySelectorAll('#after-collection details.clearance-info').length===2 && !/重型機械|heavy machinery/i.test(stock.text),r+' warehouse scope');
    const actions=doc.querySelector('#commercial-arrangements')?.querySelectorAll('.cta a')||[];
    check(actions.length===1 && actions[0].getAttribute('href')===doc.querySelector('.quote-actions .cta a')?.getAttribute('href') && links.includes(actions[0]),r+' commercial quote draft');
    check(links.length>=3 && links.every(a=>(new URL(a.getAttribute('href')).searchParams.get('text').match(/^[1-7]\. /gm)||[]).length===7),r+' seven WhatsApp prompts');
    return;
  }
  const zh=r.startsWith('/zh/'), appliance=appliances.includes(r);
  const item=zh?(appliance?'電器':'傢俬'):(appliance?'appliances':'furniture');
  const expected=zh?[
    ['傳送相片' ,'用 WhatsApp 傳送需要清走的'+item+'相片或短片。'],
    ['免費報價','資料齊全後，我們通常可在 10 分鐘內報價。'],
    ['預約時間','可安排即日清走，視乎檔期，最快可在 1 小時內上門。','1 小時'],
    ['輕鬆等候','師傅會在抵達前 15 至 30 分鐘致電通知您。']
  ]:[
    ['Send photos.','WhatsApp us photos or a short video of the '+item+' you want removed.'],
    ['Get a free quote.','We usually quote within 10 minutes once we have enough details.','10 minutes'],
    ['Same-day collection.','Depending on availability, we can arrive in as little as 1 hour.','1 hour'],
    ['Sit back and relax.','We’ll call 15–30 minutes before we arrive.']
  ];
  const steps=doc.querySelectorAll('#furniture-collection-process > ol > li');
  const clean=s=>s.replace(/\s+/g,' ').trim();
  check(steps.length===4,r+' expected four collection steps');
  expected.forEach(([label,copy,time],i)=>{
    const li=steps[i];
    if(!li)return;
    const jump=li.querySelector('.quote-jump a');
    if(i===3)check(jump?.getAttribute('href')==='#quote-checklist' &&
      jump.text.trim()===(zh?'查詢報價需要哪些資料？ →':'What to send for a quote →') &&
      doc.querySelector('#quote-checklist'),r+' missing or incorrect quote jump');
    check(clean(li.text.replace(jump?.text||'',''))===label+' '+copy &&
      li.querySelector('strong')?.text.trim()===label &&
      (!time||li.querySelectorAll('strong').some(e=>clean(e.text)===time)),r+' collection step '+(i+1)+' copy or emphasis');
  });
}

const installationChecks = new Set(['/dishwasher-removal/', '/microwave-disposal/', '/oven-removal/', '/refrigerator-removal/']);

const chinesePricingButtons=new Set([
  'air-conditioner-removal','appliance-removal','bbq-grill-disposal','exercise-equipment-removal',
  'glass-removal','pool-table-removal','printer-recycling','renovation-waste-disposal',
  'television-removal','trampoline-playset-removal','treadmill-removal','washer-dryer-removal'
].map(slug=>pairs['/'+slug+'/']));

function checkChinesePricing(doc,r){
  if(!r.startsWith('/zh/'))return;
  const target=pairs['/pricing/'];
  let buttons=0;
  for(const a of doc.querySelectorAll('main a[href]')){
    const url=new URL(a.getAttribute('href'),origin+r);
    if(![origin,'https://speedy-move.com'].includes(url.origin))continue;
    const path=decodeURI(url.pathname).replace(/\/?$/,'/');
    check(path!=='/pricing/',r+' English pricing destination');
    if(path===target && !a.closest('.kind-grid')){
      check(!a.text.includes('英文'),r+' outdated English pricing label');
      if(a.text.trim()==='查看服務收費')buttons++;
    }
  }
  if(chinesePricingButtons.has(r))check(buttons===1,r+' expected one 查看服務收費 button to '+target);
}

const paymentPages = ['/junk-removal/', ...outdoorKeys];
const feePages = [...paymentPages, ...specialistKeys, '/microwave-disposal/', '/scrap-metal-disposal/',
  '/yard-waste-removal/', '/dishwasher-removal/', '/oven-removal/'];

function checkDisposalFees(doc, r) {
  const zh = r.startsWith('/zh/');
  if (r === '/furniture-disposal/' || r === pairs['/furniture-disposal/']) {
    const sections=['#furniture-quote','[data-section="haul"]','#collection-scope'];
    const required=zh ? [
      ['HK$980','一件傢俬','最低收費','數量、大小、重量、拆卸及搬運通道'],
      ['梳化','床褥','床架','鋼琴'],
      ['全屋清場','退租及交吉','HK$4,800']
    ] : [
      ['HK$980','per collection','one item','quantity, size, weight','dismantling','access'],
      ['Sofas','Mattresses','Bed Frames','Pianos'],
      ['Full Flat Clearance','Handover','HK$4,800']
    ];
    for(const [i,selector] of sections.entries()){
      const section=doc.querySelector(selector);
      check(section?.querySelector('h2')?.text.trim()===furnitureHeadings[r][i],r+' heading '+selector);
      const intro=section?.text || '';
      for(const phrase of required[i])check(intro.includes(phrase),r+' '+selector+' missing '+phrase);
    }
    check(doc.querySelectorAll('.furniture-tiles a span').length===9,r+' furniture tile labels');

    const questions=doc.querySelectorAll('#furniture-faq details summary').map(e=>e.text.trim());
    check(JSON.stringify(questions)===JSON.stringify(furnitureQuestions[Number(zh)]),r+' nine ordered clearance questions');
    check(doc.querySelector('#furniture-quote .quote-actions a')?.text.trim()===(zh?'查看服務收費':'Full Pricing Guide'),r+' full pricing guide label');
    check(doc.querySelector('[data-shared="contact-info"] .homepage-contact-intro')?.text.trim()===(zh?'WhatsApp 傳送相片、所在地區及希望上門的日期，即可免費報價。':'WhatsApp us photos, your location and preferred collection date for a free quote.'),r+' concise quote invitation');
    const pricing=doc.querySelector('#furniture-quote').text;
    for(const phrase of zh?['HK$980','同日分多車次','只計一次最低收費','每次另計最低收費']:['HK$980','One minimum charge','multiple truckloads on the same day','separate minimums'])
      check(pricing.includes(phrase),r+' pricing missing '+phrase);
    check(!doc.querySelector('#furniture-items') && doc.querySelectorAll('#clearance-fees li').length===4,r+' four pricing conditions and no additional categories');





  }
  const key = feePages.find(route => (zh ? pairs[route] : route) === r);
  const compact = el => (el?.text || '').replace(/\s+/g, '');
  const copy = compact(doc.querySelector('main'));
  check(!/LammaIsland.{0,30}(?:receipt|entryfee)|entryfee.{0,60}LammaIsland|南丫島.{0,12}(?:進場費|入場費|入閘費)|(?:入場費|進場費).{0,12}南丫島|(?:extra|additional)transportcosts|額外交通費/i.test(copy), r+' obsolete transport fee');
  if (!key) return;
  const disclosure = junk.includes(r) ? (zh?'泊車費及愉景灣車輛入閘費按收據實報實銷。':'ParkingandDiscoveryBayvehicleentryfeesarechargedatcostwithreceipts.') : furnitureHeadings[r] ? (zh?'只有泊車費及愉景灣車輛入閘費另計，按收據實報實銷。':'OnlyparkingandDiscoveryBayvehicleentryfeesareextra,chargedatcostwithreceipts.') : zh ? '只有泊車費及愉景灣車輛入閘費另計，按收據實報實銷。'
    : key==='/treadmill-removal/' ? 'OnlyparkingandDiscoveryBayvehicleentryfeesareextra,chargedatcostagainstreceipts.'
    : 'OnlyparkingandDiscoveryBayvehicleentryfeesareextra,atcostagainstreceipts.';
  check(copy.split(disclosure).length === 2, r+' missing or repeated fee exceptions');
  check(!/restrictedvehicleaccessmaycostmore|偏遠地區.{0,22}(?:另收費用|涉及額外費用)/i.test(copy), r+' separate remote surcharge');

}

function checkSpecialist(doc, r, key, zh) {
  const main = doc.querySelector('main');
  const body = main.text.replace(/\s+/g,' ');
  if(key==='/pool-table-removal/'){
    const order=['#furniture-collection-process','#furniture-quote','.home-reviews','#after-collection','#furniture-faq','[data-shared="contact-info"]'];
    const positions=order.map(selector=>main.querySelector(selector)?.range[0]??-1);
    check(positions.every((n,i)=>n>=0&&(!i||n>positions[i-1])),r+' pool table section order');
    const quote=main.querySelector('#furniture-quote #quote-checklist');
    check(quote?.querySelectorAll('.stacked-options li').length===4 && quote.querySelector('#service-areas a'),r+' pool table quote details and coverage');
    check(main.querySelector('#furniture-quote')?.text.includes('HK$980') && main.querySelectorAll('#furniture-quote .quote-overview > div > ul.stacked-options li').length===4,r+' pool table minimum and inclusions');
    check(main.querySelectorAll('#after-collection .furniture-routes h3').length===3 && !main.querySelector('#after-collection details,a[href="/donation/"],a[href="/zh/捐贈電器傢俬/"]'),r+' pool table recycling without donation delivery');
    check(!main.querySelector('.chair-row.table-commercial') && !/Access and Loading|搬運通道及上落貨安排/.test(main.text),r+' pool table disposal without a moving access section');
    const reviews=main.querySelectorAll('.home-reviews .google-person strong').map(e=>e.text.trim());
    check(new Set(reviews).size===3 && reviews.length===3,r+' three distinct customer reviews');
    check(!main.querySelector('#furniture-guides .blog-card'),r+' pool table guides removed');
    return;
  }
  const dishwasher=key==='/dishwasher-removal/';
  const appliance=dishwasher?'dishwasher':key==='/microwave-disposal/'?'microwave':key==='/oven-removal/'?'oven':key==='/television-removal/'?'television':key==='/computer-recycling/'?'computer':key==='/printer-recycling/'?'printer':null;
  const order=appliance ? ['#furniture-collection-process','#furniture-quote','.home-reviews','.'+appliance+'-types','.chair-row','#after-collection','#furniture-faq'] : ['#furniture-collection-process','#furniture-quote','.home-reviews','#service-areas','#furniture-faq','#furniture-guides','#quote-checklist'];
  const positions = order.map(selector=>main.querySelector(selector)?.range[0] ?? -1);
  check(positions.every((n,i)=>n>=0 && (!i || n>positions[i-1])),r+' specialist section order');
  const quote = main.querySelector('#quote-checklist');
  if(appliance){
    if(appliance==='oven'){
      check(/registered gas contractor|註冊氣體工程承辦商/.test(main.querySelector('#furniture-quote .quote-terms > p:nth-child(2)')?.text||''),r+' visible gas disconnection requirement');
      check(!main.querySelector('.oven-steam, img[src="/oven-removal/steam.webp"]') && /steam ovens|蒸焗爐/i.test(main.querySelector('.oven-types')?.text||'') && main.querySelector('.oven-types a[href="'+(zh?pairs['/appliance-removal/']:'/appliance-removal/')+'"]'),r+' steam ovens and appliance parent');
    }
    check(main.querySelector('#'+appliance+'-fees #quote-checklist') && main.querySelector('#'+appliance+'-fees #service-areas') && main.querySelector('#'+appliance+'-fees a[href="'+(zh?pairs['/locations/']:'/locations/')+'"]') && main.querySelector('#furniture-quote a[href="https://wa.me/85298477838"]'),r+' '+appliance+' quote and coverage');
    check(!main.querySelector('.'+appliance+'-types details') && main.querySelectorAll('.'+appliance+'-types .item-card').length===3 && main.querySelectorAll('.chair-row').length===(['microwave','computer','printer'].includes(appliance)?1:dishwasher?3:2) && main.querySelectorAll('#after-collection .furniture-routes > div').length===3,r+' '+appliance+' cards and details');
    check(main.querySelector('#furniture-faq details') && (dishwasher?/Let the cycle finish|洗碗程序結束後/:appliance==='oven'?/cool completely|完全冷卻/:appliance==='television'?/sign out|登出/i:['computer','printer'].includes(appliance)?/don’t wipe devices|不提供資料清除/:/loose glass tray|活動玻璃轉盤/).test(main.querySelector('#furniture-faq').text),r+' '+appliance+' preparation FAQ');
  }else check(quote?.querySelectorAll('.stacked-options li').length===4 && quote.querySelector('img') &&
    quote.querySelector('a[href="https://wa.me/85298477838"]'),r+' item quotation checklist');
  const pricing = main.querySelector('#furniture-quote');
  check(pricing?.text.includes('HK$980') && pricing.querySelectorAll(appliance?'.quote-overview > div > ul.stacked-options li':'li').length===4,r+' minimum and inclusions');
  const faq = main.querySelector('#furniture-faq')?.text || '';

  const reviews=main.querySelectorAll('.home-reviews .google-person strong').map(e=>e.text.trim());
  check(new Set(reviews).size===3 && reviews.length===3,r+' three distinct customer reviews');
  const guides=main.querySelectorAll('#furniture-guides .blog-card a');
  if(appliance)check(main.querySelector('#furniture-guides a[href^="https://"]')?.getAttribute('href')==='https://www.wastereduction.gov.hk/'+(zh?'zh':'en')+(['television','computer','printer'].includes(appliance)?'-hk/waste-reduction-programme/weee-hk':'-hk/recycling-faq/greencommunity-faq') && main.querySelector('#after-collection a[href="'+(zh?pairs['/donation/']:'/donation/')+'"]'),r+' '+appliance+' alternatives');
  else check(guides.length===3 && guides.every(a=>{
    const href=a.getAttribute('href');
    if(href==='https://www.wastereduction.gov.hk/zh-hk/waste-reduction-programme/green-at-community')return r==='/zh/家居垃圾處理/';
    return href.startsWith('/zh/')===zh;
  }),r+' localised guides');
  const rules = {
    '/dishwasher-removal/': [/inlet and drain hoses|入水喉、去水喉/,/registered electrical contractor|註冊電業承辦商/,/plinth|地腳線/],
    '/microwave-disposal/': [/ventilation|排氣管/,/Ordinary dismantling|一般拆卸/],
    '/oven-removal/': [/professional gas disconnection|專業人員拆除氣體接駁/,/Ordinary dismantling|一般拆卸/],
    '/television-removal/': [/check the fixings and available space before confirming whether we can remove the bracket|先評估固定方式及拆卸空間，再確認能否一併拆走支架/,/Wall repairs and reinstatement are excluded|不包括修補牆身或還原/],
    '/printer-recycling/': [/condition of ink and toner|墨水匣及碳粉盒須視乎狀況/,/don’t offer cartridge-only|不設單獨收集/]
  };
  for(const rule of rules[key]||[])check(rule.test(body),r+' service condition '+rule);
  if(['/printer-recycling/','/computer-recycling/','/electronic-waste-disposal/'].includes(key))
    check(/don’t wipe devices, destroy drives or issue destruction certificates|不提供資料清除、硬碟銷毀或銷毀證明/.test(faq),r+' data exclusions');
  if(['/television-removal/','/computer-recycling/','/electronic-waste-disposal/'].includes(key))
    check(/cannot accept leaking, swollen or otherwise hazardous batteries|漏液、發脹或有其他危險的電池恕不接收/.test(key==='/television-removal/'?body:faq),r+' battery exclusions');
  if(key==='/television-removal/'){
    check(/cracked screen|螢幕爆裂/.test(faq),r+' TV damage FAQ');
    check(!faq.includes('UPS')&&body.includes('UPS'),r+' battery guidance outside TV FAQ');
  }
  if(key==='/printer-recycling/'){
    check(/condition of ink and toner.*cartridge-only|墨水匣及碳粉盒須視乎狀況.*不設單獨收集/.test(faq),r+' cartridge FAQ');
    if(zh)check(doc.querySelector('title')?.text==='打印機及影印機回收｜香港上門清走服務｜Speedy Move',r+' copier search title');
  }
  if(key==='/computer-recycling/')check(/school computer clearance|企業電腦回收/.test(body)&&/servers and racks|伺服器及機架/.test(body),r+' bulk IT collection');
  if(key==='/electronic-waste-disposal/'){
    check(/routers, cables|路由器、電線/.test(body),r+' mixed devices');
    for(const suffix of ['recycling-faq/greencommunity-faq','waste-reduction-programme/weee-hk']){
      const url='https://www.wastereduction.gov.hk/'+(zh?'zh':'en')+'-hk/'+suffix;
      check(!!main.querySelector('a[href="'+url+'"]'),r+' missing '+url);
    }
  }
}

function checkRenovationWaste(doc,r,zh){
  const root=doc.querySelector('main');
  const all=s=>root.querySelectorAll(s),copy=s=>root.querySelector(s)?.text.replace(/\s+/g,' ')||'';
  const order=['.page-hero','#furniture-collection-process','#furniture-quote','#collection-scope','.renovation-types','.chair-row','.sofa-commercial','#after-collection','#furniture-faq','[data-shared="contact-info"]'];
  const positions=order.map(s=>root.querySelector(s)?.range[0]??-1);
  check(positions.every((v,i)=>v>=0&&(!i||v>positions[i-1])),r+' renovation section order');
  check(all('.kind-grid details').length===categoryCount(r)&&all('#collection-scope .google-person').length===3,r+' categories and reviews');
  check(all('#furniture-collection-process ol li').length===3 && !all('.quote-jump,.furniture-checklist,#furniture-guides article').length &&
    /10 (minutes|分鐘).*?(depending on our schedule|視乎檔期).*1 (hour|小時).*15(–30| 至 30)/.test(copy('#furniture-collection-process')),r+' renovation timing and steps');
  const fees=copy('#furniture-quote');
  check(!fees.includes('HK$980')&&/quoted separately|另行報價/.test(copy('#furniture-quote .quote-intro'))&&/agreed packing|議定的包裝/.test(fees)&&
    /Discovery Bay|愉景灣/.test(fees)&&/does not reserve|不代表已預留/.test(fees)&&all('#clearance-fees li').length===4&&
    all('#furniture-quote li').length===8,r+' renovation quotation terms');
  check(all('.renovation-types .material-photo img').length===6&&all('.renovation-types h3').length===6&&
    all('#after-collection .furniture-routes h3').length===3&&/appropriate facility|合適的設施/.test(copy('#after-collection')),r+' material cards and disposal');
  const packing=copy('.chair-row:not(.sofa-commercial)');
  for(const re of [/loose and bagged|散裝及袋裝/,/do not collect asbestos|不接收石棉/,/hazardous chemicals|危險化學品/,/contaminated materials|受污染物料/,/other hazardous waste|其他危險廢物/])
    check(re.test(packing)&&!all('.chair-row:not(.sofa-commercial) details').length,r+' visible scope '+re);
  check(all('#furniture-faq details').length===5&&/walk-up building.*staircase|唐樓.*樓梯/.test(copy('#furniture-faq')),r+' access and FAQs');
  const links=all('a[href]').map(a=>decodeURI(a.getAttribute('href')));
  for(const path of ['/home-demolition/','/office-demolition/','/junk-removal/','/locations/','/scrap-metal-disposal/','/pricing/'])
    check(links.includes(zh?pairs[path]:path),r+' link '+path);
  check(links.includes(zh?'/zh/香港十大最大垃圾處理場/#disposal-options':'/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#separate-handling')&&
    links.filter(h=>h.startsWith('https://wa.me/')).length===3,r+' guide and quote links');
  const draft=zh?'你好，我想查詢上門清走裝修廢料的收費。':"Hi, I'd like a quote for renovation waste disposal.";
  for(const section of ['.page-hero','#furniture-quote','[data-shared="contact-info"]']){
    const buttons=all(section+' a[href^="https://wa.me/"]');
    check(buttons.length===1 && buttons[0].getAttribute('href')==='https://wa.me/85298477838?text='+encodeURIComponent(draft),r+' renovation WhatsApp '+section);
  }
}
function checkSpecialCollections(doc, r, key) {
  const rules = {
    '/glass-removal/': [/fixed panels|固定玻璃板/i, /exclude scaffolding|不承接搭棚/, /rope access|吊繩/, /high-rise exterior|高層外牆/, /reinstatement are quoted separately|還原須另行評估/],
    '/hot-tub-removal/': [/on its own|單獨拆走/, /specialist plumbing|專業人員/, /electrical|水電/, /reinstatement are quoted separately|還原工程另行報價/, /drain the tub before|上門前放清/i, /cannot drain|無法排水/],
    '/renovation-waste-disposal/': [/quote separately|獨立報價/, /loose and bagged|散裝及袋裝/, /agreed packing|議定的包裝/i, /appropriate disposal|合適的棄置/, /do not take asbestos|不接收石棉/, /hazardous chemicals|危險化學品/, /contaminated materials|受污染物料/, /other hazardous waste|其他危險廢物/],
    '/scrap-metal-disposal/': [/do not buy metal|不收購廢金屬/, /exclude lead|不接收含鉛/, /cylinders|氣瓶/, /iron and steel|上門回收廢鐵/i],
    '/tire-recycling/': [/heavy-duty truck tyres|重型貨車胎/, /commercial quantities|商業批量/, /rubber parts individually|橡膠零件須個別評估/, /removed from the rims before collection|上門前安排將輪胎與輪圈分開/, /permission and suitable access|獲准進入並確認車輛可以到達/]
  };
  if (!rules[key]) return;
  const main = doc.querySelector('main');
  const order = ['#furniture-collection-process','#furniture-quote','#collection-scope','#service-areas','#furniture-faq','#furniture-guides','#quote-checklist','[data-shared="contact-info"]'];
  const nodes = main.querySelectorAll(order.join(','));
  order.forEach((selector,i) => check(nodes[i] && nodes[i] === main.querySelector(selector), r+' section order '+selector));
  check(main.querySelectorAll('.kind-grid details').length === categoryCount(r), r+' disposal categories');
  check(main.querySelectorAll('#collection-scope .google-person').length === 3, r+' selected reviews');
  check(main.querySelectorAll('#furniture-guides article').length === 3, r+' related guides');
  const zh = r.startsWith('/zh/');
  const local = path => zh ? pairs[path] : path;
  const recycle = zh ? '/zh/香港十大最大垃圾處理場/#recycling' : '/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#recycling';
  const demolition = local('/home-demolition/');
  const furniture = local('/furniture-disposal/');
  const guides = {
    '/glass-removal/': [furniture, recycle],
    '/hot-tub-removal/': [local('/outdoor-furniture-removal/'), demolition],
    '/renovation-waste-disposal/': [demolition, zh ? '/zh/香港十大最大垃圾處理場/#disposal-options' : '/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#separate-handling'],
    '/scrap-metal-disposal/': [furniture, recycle],
    '/tire-recycling/': [local('/junk-removal/'), recycle]
  };
  const cards = main.querySelectorAll('#furniture-guides article');
  const expected = [...guides[key],local('/pricing/')+'#pricing-inclusions'];
  check(expected.every((href,i)=>decodeURI(cards[i]?.querySelector('a')?.getAttribute('href')||'')===href),r+' local guide targets');
  check(new Set(cards.map(c=>c.querySelector('img')?.getAttribute('src')).filter(Boolean)).size===3,r+' distinct guide images');
  check(!main.querySelector('#furniture-guides')?.text.includes('舊電器可以送到哪裡'),r+' guide subject');
  const faq = main.querySelectorAll('#furniture-faq details');
  const checklist = main.querySelector('#quote-checklist')?.text || '';
  check(faq.length===localFaqCounts[key],r+' specialist FAQ count');
  if (key==='/glass-removal/') check(/if known|如已知/.test(checklist),r+' optional dimensions');
  if (key==='/renovation-waste-disposal/') check(faq.some(e=>/upper floor|上樓/.test(e.text)&&/stairs|樓梯/.test(e.text)),r+' upstairs access');
  if (key==='/scrap-metal-disposal/') check(faq.some(e=>/Chemical containers are excluded|不接收化學品容器/.test(e.text)),r+' scrap exclusion in FAQ');
  if (key==='/tire-recycling/') check(/photos showing the tyres off the rims|已拆離輪圈的相片/.test(checklist),r+' evidence of loose tyres');
  const price = main.querySelector('#furniture-quote')?.text || '';
  const minimum = !['/hot-tub-removal/','/renovation-waste-disposal/'].includes(key);
  check(price.includes('HK$980') === minimum, r+' minimum charge policy');
  const copy = main.querySelectorAll('.page-hero,#furniture-quote,.fridge-detail,.yard-scope,#furniture-faq').map(e=>e.text).join(' ');
  for (const rule of rules[key]) check(rule.test(copy), r+' service policy '+rule);
}

function checkExerciseEquipment(doc,r,zh){
  const main=doc.querySelector('main');
  const order=['.page-hero','#furniture-collection-process','#furniture-quote','.home-reviews','.exercise-types','.chair-row','.sofa-commercial','#after-collection','#furniture-faq','[data-shared="contact-info"]'];
  const positions=order.map(s=>main.querySelector(s)?.range[0]??-1);
  check(positions.every((v,i)=>v>=0&&(!i||v>positions[i-1])),r+' exercise equipment section order');
  const copy=s=>main.querySelector(s)?.text.replace(/\s+/g,' ')||'';
  const hasLink=(s,url)=>main.querySelectorAll(s+' a').some(a=>decodeURI(a.getAttribute('href')||'')===url);
  const steps=main.querySelectorAll('#furniture-collection-process ol li');
  check(steps.length===3 && /WhatsApp.*(district|所在地區)/.test(steps[0].text) &&
    /10 (minutes|分鐘)/.test(steps[1].text) && /availability.*1 hour.*15–30|視乎檔期.*1 小時.*15 至 30/.test(steps[2].text),r+' exercise quote, conditional arrival and advance call');
  check(!main.querySelector('.quote-jump,.furniture-checklist,#furniture-guides .blog-card') &&
    hasLink('.page-hero','#furniture-quote') && copy('#clearance-fees summary')===(zh?'收費詳情及服務地區':'Pricing Details and Service Areas'),r+' exercise pricing and coverage');
  check(copy('#furniture-quote').includes('HK$980') && main.querySelectorAll('#furniture-quote li').length===8 &&
    main.querySelectorAll('#clearance-fees li').length===4,r+' exercise four inclusions and four pricing and coverage details');
  check(main.querySelector('#service-areas') && hasLink('#clearance-fees',zh?'/zh/服務地區/':'/locations/') &&
    (zh ? /18區.*離島.*村屋.*貨車可到達的道路/ : /18 districts.*outlying islands.*village houses.*nearest road/).test(copy('#clearance-fees')),
    r+' exercise coverage and access in pricing');
  check(main.querySelectorAll('.exercise-types .item-card img').length===4 &&
    /Dumbbells and Weights|啞鈴及重量訓練器材/.test(copy('.exercise-types')) &&
    hasLink('.exercise-types',zh?pairs['/treadmill-removal/']:'/treadmill-removal/') &&
    hasLink('.exercise-types',zh?pairs['/bicycle-removal/']:'/bicycle-removal/'),r+' exercise types and fitness referrals');
  check(/weight stack|配重組/.test(copy('.chair-row')) && /Structural work and repairs|結構工程及修補/.test(main.text) &&
    /commercial gym|商用健身室/i.test(main.text) &&
    !/Exercise Equipment Moving|健身器材搬運|agreed move|搬遷服務|reassembly|重裝/.test(main.text),r+' exercise dismantling and commercial clearance');
  const faq=copy('#furniture-faq');
  check(main.querySelectorAll('#furniture-faq details').length===7 && /HK\$980/.test(faq) &&
    /do not buy|不收購/.test(faq) && /just the dismantling|只預約拆卸/.test(faq) &&
    /as part of collection|拆卸須配合清運/.test(faq),r+' exercise paid collection and no standalone dismantling');
  check(copy('#after-collection > div#furniture-guides > h3')===(zh?'其他處理方法':'Other Disposal Options') &&
    main.querySelectorAll('#furniture-guides > ul > li').length===3 &&
    !main.querySelector('#furniture-guides details,details #furniture-guides'),r+' visible exercise alternatives');
  check(main.querySelectorAll('#after-collection .furniture-routes h3').length===3 &&
    hasLink('#after-collection',zh?'/zh/捐贈電器傢俬/':'/donation/') &&
    hasLink('#after-collection',zh?'/zh/香港十大最大垃圾處理場/':'/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#collection-points') &&
    ![...main.querySelectorAll('a')].some(a=>decodeURI(a.getAttribute('href')||'')===(zh?pairs['/moving/']:'/moving/')) &&
    hasLink('.sofa-commercial',zh?pairs['/pool-table-removal/']:'/pool-table-removal/'),r+' exercise recycling and pool table links');
  check(hasLink('.service-breadcrumb',zh?pairs['/junk-removal/']:'/junk-removal/'),r+' exercise breadcrumb');
  if(zh)check(copy('h1')==='棄置健身器材服務',r+' preserve exercise H1');
  for(const rule of recreationPolicies['/exercise-equipment-removal/'])check(rule.test(main.text),r+' recreation policy '+rule);
}

function checkTreadmill(doc,r,zh){
  const main=doc.querySelector('main');
  const order=['.page-hero','#furniture-collection-process','#furniture-quote','.home-reviews','.treadmill-types','.chair-row','.sofa-commercial','#after-collection','#furniture-faq','[data-shared="contact-info"]'];
  const positions=order.map(s=>main.querySelector(s)?.range[0]??-1);
  check(positions.every((v,i)=>v>=0&&(!i||v>positions[i-1])),r+' treadmill section order');
  const copy=s=>main.querySelector(s)?.text.replace(/\s+/g,' ')||'';
  const hasLink=(s,url)=>main.querySelectorAll(s+' a').some(a=>decodeURI(a.getAttribute('href')||'')===url);
  const steps=main.querySelectorAll('#furniture-collection-process ol li');
  check(steps.length===3 && /WhatsApp.*(district|所在地區)/.test(steps[0].text) &&
    /10 (minutes|分鐘)/.test(steps[1].text) && /availability.*1 hour.*15–30|視乎檔期.*1 小時.*15 至 30/.test(steps[2].text),r+' treadmill quote, conditional arrival and advance call');
  check(!main.querySelector('.quote-jump,.furniture-checklist,#furniture-guides .blog-card') &&
    hasLink('.page-hero','#furniture-quote') && copy('#clearance-fees summary')===(zh?'收費詳情及服務地區':'Pricing Details and Service Areas'),r+' treadmill pricing and coverage');
  const draft=zh?'你好，我想查詢上門清走跑步機的收費。':"Hi, I'd like a quote for treadmill removal.";
  for(const section of ['.page-hero','#furniture-quote','[data-shared="contact-info"]']){
    const links=main.querySelectorAll(section+' a[href^="https://wa.me/"]');
    check(links.length===1 && links[0].getAttribute('href')==='https://wa.me/85298477838?text='+encodeURIComponent(draft),r+' treadmill WhatsApp draft '+section);
  }
  check(copy('#furniture-quote').includes('HK$980') && main.querySelectorAll('#furniture-quote li').length===8 &&
    main.querySelectorAll('#clearance-fees li').length===4,r+' treadmill four inclusions and four pricing and coverage details');
  check(!main.querySelector('#service-areas') && hasLink('#clearance-fees',zh?'/zh/服務地區/':'/locations/') &&
    (zh ? /18區.*離島.*村屋.*偏遠地區.*貨車可到達的最近道路/ : /18 districts.*outlying islands.*village houses.*remote locations.*nearest road/).test(copy('#clearance-fees')),
    r+' treadmill coverage and access in pricing');
  const reviews=main.querySelectorAll('.home-reviews .google-person strong').map(x=>x.text.trim());
  check(reviews.length===3 && new Set(reviews).size===3 && reviews[0]==='Wingsea',r+' treadmill selected reviews');
  check(main.querySelectorAll('.treadmill-types .item-card img').length===4 &&
    /Walking Pads|走步機/.test(copy('.treadmill-types')) && /broken models.*power on|損壞或無法開機/.test(copy('.treadmill-types')) &&
    hasLink('.treadmill-types',zh?pairs['/exercise-equipment-removal/']:'/exercise-equipment-removal/'),r+' treadmill types, faults and fitness referral');
  check(/deck width.*powers on|跑台展開後的闊度.*能否開機/.test(copy('.chair-row details')),r+' treadmill incline and access assessment');
  const faq=copy('#furniture-faq');
  check(main.querySelectorAll('#furniture-faq details').length===5 && /HK\$980/.test(faq) &&
    /resale value|轉售價值/.test(faq) && /assessment.*reassembly.*dismantling alone|評估.*重裝.*不提供單獨拆卸/.test(faq) &&
    hasLink('#furniture-faq',zh?pairs['/moving/']:'/moving/'),r+' treadmill paid collection and assessed relocation');
  check(copy('#after-collection > div#furniture-guides > h3')===(zh?'其他處理方法':'Other Disposal Options') &&
    main.querySelectorAll('#furniture-guides > ul > li').length===3 &&
    !main.querySelector('#furniture-guides details,details #furniture-guides'),r+' visible treadmill alternatives');
  check(main.querySelectorAll('#after-collection .furniture-routes h3').length===3 &&
    hasLink('#after-collection',zh?'/zh/捐贈電器傢俬/':'/donation/') &&
    hasLink('#after-collection',zh?'/zh/香港十大最大垃圾處理場/':'/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#collection-points'),r+' treadmill recycling and local alternatives');
  check(hasLink('.service-breadcrumb',zh?pairs['/junk-removal/']:'/junk-removal/'),r+' treadmill breadcrumb');
  if(zh)check(doc.querySelector('title').text==='棄置跑步機服務'&&copy('h1')==='棄置跑步機服務',r+' preserve treadmill title and H1');
  for(const rule of recreationPolicies['/treadmill-removal/'])check(rule.test(main.text),r+' recreation policy '+rule);
}

function checkDisposalSteps(doc,r){
  checkDisposalFees(doc,r);
  checkChinesePricing(doc,r);
  if(carpet.includes(r)){
    const price=doc.querySelector('#furniture-quote');
    const quote=doc.querySelector('#quote-checklist');
    check(price?.querySelectorAll('li').length===3 && price.text.includes('HK$980') &&
      !/number of rolls|truck space|building protection|地毯卷數|車廂空間|保護大廈設施/i.test(price.text),r+' carpet pricing summary');
    check(quote?.querySelectorAll('div > p:not(.cta)').length===2 &&
      /address|地址/i.test(quote.text) && /approximate area|大約面積/i.test(quote.text) &&
      /fixed|固定位置/i.test(quote.text) && !/no obligation|自行決定/.test(quote.text),r+' carpet quote instructions');
  }
  const zh=r.startsWith('/zh/'), key=zh?pairs[r]:r;
  if(key==='/renovation-waste-disposal/')return checkRenovationWaste(doc,r,zh);
  checkSpecialCollections(doc,r,key);
  if(key==='/treadmill-removal/')return checkTreadmill(doc,r,zh);
  if(key==='/exercise-equipment-removal/')return checkExerciseEquipment(doc,r,zh);
  const sections=doc.querySelectorAll('main [data-shared^="how-it-works"]');
  if(outdoorKeys.includes(key)||specialistKeys.includes(key)||recreationKeys.includes(key))checkSpecialist(doc,r,key,zh);
  if(recreationKeys.includes(key)){
    const main=doc.querySelector('main');
    const content=[...main.querySelectorAll('.fridge-detail, .chair-row')].map(el=>el.text).join(' ') + ' ' + main.querySelector('#furniture-faq')?.text;
    for(const rule of recreationPolicies[key])check(rule.test(content),r+' recreation policy '+rule);
    const detail=main.querySelector('.fridge-detail');
    const faqItems=main.querySelectorAll('#furniture-faq details');
    const localLink=(root,path)=>root.querySelectorAll('a').some(a=>decodeURI(a.getAttribute('href')||'')===(zh?pairs[path]:path));
    if(key==='/exercise-equipment-removal/'){
      check(localLink(detail,'/moving/')&&/dismantling alone|just the dismantling of gym equipment|不提供單獨拆卸|只預約拆卸/.test(content),r+' assessed move and no standalone dismantling');
      check(detail.querySelectorAll('.stacked-options li').length===3&&/Moving exercise equipment|健身器材搬運/.test(detail.querySelector('h3')?.text||'')&&/both locations|兩邊/.test(detail.text),r+' gym groups and relocation scope');
      check(localLink(detail,'/treadmill-removal/')&&localLink(detail,'/bicycle-removal/'),r+' fitness referrals');
    }else if(key==='/pool-table-removal/'){
      check(!main.querySelector('#furniture-guides') && !localLink(main,'/donation/'),r+' pool table has no donation delivery or outdated guides');
      check(faqItems.some(el=>/move or reassemble a pool table|搬遷或重新安裝桌球枱/.test(el.querySelector('summary').text)&&/disposal only|只提供拆卸及棄置/.test(el.text)) && faqItems.some(el=>/remain intact|部件完好/.test(el.text)),r+' all tables disposal only and antique limits');
    }else{
      const pool=faqItems.find(el=>/empty the pool|泳池要先/.test(el.querySelector('summary').text));
      const sand=faqItems.find(el=>/sandbox|沙池/.test(el.querySelector('summary').text));
      check(pool&&sand&&pool!==sand&&/before we arrive|到達前/.test(pool.text)&&/sand depth|沙層深度/.test(sand.text),r+' separate pool and sandbox preparation');
      check(/Fixed and commercial|固定式及商用/.test(detail.querySelector('h3')?.text||''),r+' fixed play equipment');
    }
    const parent=key==='/pool-table-removal/'?'/furniture-disposal/':'/junk-removal/';
    check(decodeURI(main.querySelector('.service-breadcrumb a')?.getAttribute('href')||'')===(zh?pairs[parent]:parent),r+' recreation breadcrumb');
    const materials=(key==='/pool-table-removal/'?main.querySelector('#after-collection'):main.querySelector('#quote-checklist'))?.text||'';
    check(main.querySelector('#furniture-quote')?.text.includes('HK$980') && /recycled|recycling|回收/.test(materials),r+' paid collection and materials');
  }
  if(key==='/air-conditioner-removal/'){
    const scope=doc.querySelectorAll('main .chair-row').map(el=>el.text).join(' ');
    check((zh?/搭棚.*繩索/s:/scaffolding.*rope access/is).test(scope),r+' AC access limits');
    const faq=doc.querySelector('#furniture-faq')?.text||'';
    check((zh?/分體機須先由您另約專人拆卸/:/have split systems dismantled before collection/i).test(doc.querySelector('.page-hero')?.text||''),r+' split unit notice');
    check((zh?/切勿自行拆機或拆除冷媒喉管.*另約專人拆機/s:/disconnect refrigerant lines yourself.*specialist dismantling first/is).test(faq),r+' AC preparation and split unit limits');
    const fees=doc.querySelector('#furniture-quote')?.text||'';
    check(/HK\$980/.test(fees)&&/quote separately for window unit dismantling|窗口機拆卸費另計/.test(fees),r+' AC fees');
    check(doc.querySelector('#ac-fees #quote-checklist')&&doc.querySelector('#ac-fees #service-areas')&&!doc.querySelector('#furniture-guides'),r+' AC quote and coverage in fees');
    check(doc.querySelectorAll('.ac-types .item-card').length===3&&doc.querySelectorAll('#after-collection .furniture-routes > div').length===3,r+' AC cards');
    check(!/business hours|office hours|辦公時間|營業時間|工作時間/i.test(sections.map(el=>el.text).join(' ')),r+' AC quotation hours qualifier');
  }
  if(key==='/washer-dryer-removal/'){
    const prep=doc.querySelector('main .washer-connections')?.text || '';
    check((zh?/可代為拆除洗衣機的一般水喉及電源接駁.*專人/s:/can disconnect washing machines with standard water and power connections.*specialist/s).test(prep),r+' standard disconnection and specialist scope');
    const builtInFaq=[...doc.querySelectorAll('#furniture-faq details')].map(el=>el.text).join(' ');
    check((zh?/從廚櫃內清走洗衣機.*拆下櫃門或面板.*另行報價/s:/collect it from a kitchen cabinet.*take off the cabinet door or panel.*quoted separately/s).test(builtInFaq),r+' built-in washer collection and cabinet door or panel');
    check((zh?/不負責安裝新的洗衣機或乾衣機/:/don’t install new washers or dryers/).test(prep),r+' replacement installation stays separate');
    check(!doc.querySelector('#furniture-guides, [data-shared="blog-teaser"]'),r+' washer related guides removed');
    check(doc.querySelector('#after-collection a[href="'+(zh?'/zh/香港十大最大垃圾處理場/#weee':'/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#collection-points')+'"]'),r+' washer recycling guide link');
    check(doc.querySelector('#after-collection a[href="'+(zh?'/zh/捐贈電器傢俬/':'/donation/')+'"]'),r+' washer donation guide link');
    check(!doc.querySelector('#quote-checklist'),r+' washer quote checklist removed');
    const fees=doc.querySelector('#washer-fees')?.text || '';
    const stacked=doc.querySelector('.washer-stacked')?.text || '';
    check((zh?/只透過 WhatsApp.*不設上門報價.*毋須預約/s:/WhatsApp only.*without a site visit.*no obligation to book/s).test(fees),r+' washer remote quote terms');
    check((zh?/樓層.*升降機.*樓梯.*新機送貨日期/s:/floor.*lift.*stairs.*replacement delivery date/s).test(fees),r+' washer quote access details');
    check((zh?/清空機內衣物.*清理通道/s:/Empty the drum.*clear a path/s).test(stacked),r+' washer collection preparation');
    check(/Washing Machine & Dryer|洗衣機及乾衣機/.test(doc.querySelector('title')?.text) && /HK\$980/.test(doc.querySelector('meta[name=description]')?.getAttribute('content')),r+' washer search metadata');
    const names=doc.querySelectorAll('main .home-reviews .google-person strong').map(x=>x.text.trim());
    check(names.join('|')==='Josephine Yee|Kennard Riffendy|Ching-tsz Yu',r+' washer review selection');
    const headings=doc.querySelectorAll('main h2').map(x=>x.text.trim());
    if(zh)for(const h of ['洗衣機及乾衣機種類','洗衣機及乾衣機回收','洗衣機及乾衣機清運常見問題'])check(headings.includes(h),r+' missing '+h);
    check(/30(?:–| 至 )60/.test(doc.querySelector('#furniture-faq')?.text),r+' on-site duration');
  }
  if (key === '/piano-removal/') {
    const handling = doc.querySelector('main .service-split img[src="/piano-removal/doorway.webp"]')?.parentNode.text || '';
    check(zh ? /升降機及地板保護要求.*議定的保護措施已包括在報價內/s.test(handling)
      : /lift or floor protection.*include agreed protection in your quote/s.test(handling), r+' piano protection scope');
    check(!/HK\$300|每段樓梯另加|extra per flight/i.test(doc.querySelector('main').text), r+' outdated piano stair surcharge');
  }
  if(carpet.includes(r)||appliances.includes(r)){

    if (carpet.includes(r)) {
      const card = doc.querySelectorAll('.carpet-types article').find(el => /Fitted carpets|全鋪地毯/.test(el.querySelector('h3')?.text || ''));
      const types = zh ? ['羊毛','尼龍','聚酯纖維','聚丙烯','防污','圈絨、割絨及割圈絨']
        : ['wool','nylon','polyester','polypropylene','stain-resistant','loop, cut or cut-and-loop pile'];
      for (const type of types) check(card?.text.includes(type), r+' fitted carpet card missing '+type);
    }
    const [processTitle,priceTitle]=carpet.includes(r)
      ? (zh?['上門清走地毯的流程','上門清走地毯收費']:['How carpet removal works','Carpet removal prices'])
      : (zh?['上門清走電器流程','棄置電器收費']:['How Appliance Removal Works','Appliance Removal Fees']);
    check(sections[0]?.querySelector('h2')?.text.trim()===processTitle,r+' expected process heading '+processTitle);
    check(doc.querySelector('#furniture-quote h2')?.text.trim()===priceTitle,r+' expected pricing heading '+priceTitle);
  }
  if(appliances.includes(r)){
    check(doc.querySelector('#furniture-quote')?.text.includes('HK$980'),r+' paid appliance collection');
    checkMainSteps(doc,r);
  }
  const list=sections[0]?.querySelectorAll('ol li')||[];
  const chair=key==='/massage-chair-disposal/';
  const pool=key==='/pool-table-removal/';
  const fridge=fridgePaths.includes(r);
  const washer=washerPaths.includes(r);
  const ac=key==='/air-conditioner-removal/';
  const fitted=['/dishwasher-removal/','/microwave-disposal/','/oven-removal/'].includes(key);
  const tv=key==='/television-removal/';
  const computer=key==='/computer-recycling/';
  const printer=key==='/printer-recycling/';
  const expectedSteps=fridge||washer||ac||fitted||tv||computer||printer||chair||pool||furnitureHeadings[r]||appliances.includes(r)?3:4;
  check(sections.length===1 && list.length===expectedSteps,r+' expected '+expectedSteps+' steps');
  if(list.length!==expectedSteps)return;
  const steps=list.map(li=>li.text.replace(li.querySelector('.quote-jump')?.text||'','').replace(/\s+/g,' ').trim());
  const hour=/\b(?:1|one)\s*[- ]?hour|[一1]\s*小時/i.test(steps[2]);
  check(hour,r+' missing conditional arrival');
  for(const [i,time] of [[1,zh?'10 分鐘':'10 minutes'],[2,zh?'1 小時':'1 hour']]){
    if(fridge || washer || ac || fitted || tv || computer || printer || chair || pool || furnitureHeadings[r] || appliances.includes(r))check(list[i].querySelector('.whitespace-nowrap')?.text.includes(time),r+' keep timing together '+time);
    else check(list[i].querySelectorAll('strong').filter(e=>e.text.trim()===time).length===1,r+' expected bold '+time);
  }
  const arrival = chair ? (zh ? /視乎檔期及大廈出入安排，最快 1 小時 ?內上門/ : /Depending on availability and building access, we can arrive in as little as 1 hour/)
    : pool ? (zh ? /視乎檔期，最快 1 小時內上門/ : /Depending on availability, we can arrive in as little as 1 hour/)
    : furnitureHeadings[r] || appliances.includes(r)
    ? (zh ? /視乎檔期，最快 1 小時內上門/ : /We can arrive within 1 hour, subject to availability\./)
    : (zh ? /視乎檔期.*最快可[在於] 1 小時內上門/ : /availability.*arrive in as little as 1 hour|arrive in as little as 1 hour.*subject to availability/i);
  check(arrival.test(steps[2]),r+' conditional one-hour arrival');
  if(fridge){
    const labels=zh?['傳送相片','免費報價','輕鬆清走']:['Send Photos.','Get a Free Quote.','Sit Back & Relax.'];
    check(list.every((li,i)=>li.querySelector('strong')?.text.trim()===labels[i]),r+' fridge step labels');
    check(/WhatsApp/.test(steps[0]) && /district|地區/.test(steps[0]) && /usually|一般/.test(steps[1]),r+' photo quote');
    check(/安裝情況|how the appliance is installed/.test(steps[2]) && /即日|same-day/.test(steps[2]) && /15 至 30 分鐘|15–30 minutes/.test(steps[2]),r+' installation, same day and advance call');
    check(!doc.querySelector('.quote-jump') && /WhatsApp only|只透過 WhatsApp/.test(doc.querySelector('#quote-checklist')?.text||''),r+' final remote quote');
    return;
  }
  if(washer || ac || fitted || tv || computer || printer){
    const labels=zh?['傳送相片','免費報價','輕鬆清走']:['Send Photos.','Get a Free Quote.','Sit Back & Relax.'];
    check(list.every((li,i)=>li.querySelector('strong')?.text.trim()===labels[i]),r+' appliance step labels');
    check(/WhatsApp/.test(steps[0]) && /district|地區/.test(steps[0]) && /usually|一般/.test(steps[1]),r+' photo quote');
    check(/15 至 30 分鐘|15–30 minutes/.test(steps[2]),r+' advance call');
    if(printer){
      check(!doc.querySelector('.quote-jump') && /machine size, access and availability|檔期、機身大小及搬運通道/.test(steps[2]),r+' printer arrival conditions');
      const intro=doc.querySelector('#furniture-quote .quote-intro')?.text||'';
      check(/one printer|一部打印機/.test(intro) && /don’t collect cartridges separately|不設單獨收集/.test(intro),r+' printer minimum and cartridge restrictions');
      check(doc.querySelector('#furniture-guides a[href="tel:+85226768888"]') && /saved scans|掃描檔案/.test(doc.querySelector('.chair-row')?.text||''),r+' printer hotline and copier data');
      return;
    }
    if(computer){
      check(!doc.querySelector('.quote-jump') && /once we have the details|收齊資料後/.test(steps[1]),r+' computer photo quote');
      check(doc.querySelector('#furniture-guides a[href="tel:+85226768888"]') && /erase your data|自行清除資料/.test(doc.querySelector('#furniture-quote')?.text||''),r+' computer hotline and customer data responsibility');
      check(/drive has failed|硬碟故障/.test(doc.querySelector('#furniture-faq')?.text||''),r+' failed drive preparation');
      return;
    }
    if(tv){
      check(!doc.querySelector('.quote-jump') && /once we have the details|收齊資料後/.test(steps[1]),r+' TV photo quote');
      const alternatives=doc.querySelector('#furniture-guides')?.text||'';
      check(alternatives.includes('2676 8888') && /don’t buy used TVs|不收購二手電視/.test(doc.querySelector('#furniture-faq')?.text||''),r+' TV free collection and purchase limits');
      return;
    }
    if(fitted){
      check(!doc.querySelector('.quote-jump') && (zh?steps[2].includes('安裝情況'):steps[2].includes('how the '+key.split('-')[0].slice(1)+' is fitted')),r+' installation condition');
      return;
    }
    if(ac){check(!doc.querySelector('.quote-jump') && /once we have the details|收齊資料後/.test(steps[1]),r+' AC photo quote');return;}
    check(!doc.querySelector('.quote-jump') && !doc.querySelector('#quote-checklist') && /WhatsApp only|只透過 WhatsApp/.test(doc.querySelector('#washer-fees')?.text||''),r+' final remote quote');
    return;
  }
  if(installationChecks.has(key))check(/安裝情況|how the appliance is installed/.test(steps[2]),r+' installation condition');
  if(chair){
    check(/大廈出入安排|building access/.test(steps[2]),r+' building access');
    check(/翌日清走|next-day collection/.test(steps[2]) && /15 至 30 分鐘|15–30 minutes/.test(steps[2]),r+' next day and arrival call');
    check(/通常|一般|usually/.test(steps[1]) && /WhatsApp/.test(steps[0]),r+' photo quote process');
    check(!doc.querySelector('#quote-checklist, .quote-jump') && doc.querySelectorAll('.massage-chair-types .item-card').length===4,r+' compact massage chair layout');
    return;
  }
  if(pool){
    const labels=zh?['傳送相片','免費報價','預約清運']:['Send Photos.','Get a Free Quote.','Arrange Collection.'];
    check(list.every((li,i)=>li.querySelector('strong')?.text.trim()===labels[i]),r+' pool table step labels');
    check(/WhatsApp/.test(steps[0]) && /photos or a short video|相片或短片/.test(steps[0]) && /district|地區/.test(steps[0]),r+' pool table photo quote');
    check(/usually|通常/.test(steps[1]) && /15–30 minutes|15 至 30 分鐘/.test(steps[2]),r+' pool table quote and arrival call');
    check(!doc.querySelector('.quote-jump') && doc.querySelector('#quote-checklist') && doc.querySelector('.pool-table-types'),r+' pool table Stage 1 keeps the quote checklist');
    return;
  }
  if(furnitureHeadings[r] || appliances.includes(r)){
    checkMainSteps(doc,r);
    const names=zh?['傳送相片','免費報價','輕鬆清走']:['Send Photos.','Get a Free Quote.','Sit Back & Relax.'];
    check(list.every((li,i)=>li.querySelector('strong')?.text.replaceAll('&amp;','&')===names[i]),r+' clearance step headings');
    check(steps[1].includes(zh?'大型清場可能需時較長':'Larger jobs may take longer'),r+' large job qualification');
    return;
  }
  if(zh && key!=='/hot-tub-removal/')check(list[3].querySelector('strong')?.text.trim()==='輕鬆等候',r+' expected 輕鬆等候 in step four');
  const piano=key==='/piano-removal/';
  if(key==='/hot-tub-removal/'){
    check(/評估|assessment/i.test(steps[2])&&/通常|usually/.test(steps[1]),r+' assessment timing');
    return;
  }

  if(piano){
    check(steps[0]===(zh?'傳送相片 透過 WhatsApp 傳送鋼琴的相片。':'Send photos. WhatsApp us photos of your piano.'),r+' piano photos');
    check(list[1].querySelectorAll('strong')[1]?.text===(zh?'10 分鐘':'10 minutes'),r+' piano quote emphasis');
  }
  if(appliances.includes(r))checkMainSteps(doc,r);
  const labels=zh?['傳送相片','免費報價','輕鬆等候']:['Send photos.','Get a free quote.','Sit back and relax.'];
  check([0,1,3].every((j,i)=>list[j].querySelector('strong')?.text.trim()===labels[i]),r+' step headings');
  check(/WhatsApp/.test(steps[0]) && /photos?|相片/i.test(steps[0]) && steps[0].length<125 &&
    !/district|所在地區|全屋清場|full clearance/i.test(steps[0]),r+' concise photo request');
  check(steps[1]===(zh?(piano?'免費報價 收到所需資料後，我們通常可在 10 分鐘內報價。':'免費報價 資料齊全後，我們通常可在 10 分鐘內報價。'):'Get a free quote. We usually quote within 10 minutes once we have enough details.'),r+' quote timing');
  check(steps[3]===(zh?'輕鬆等候 師傅會在抵達前 15 至 30 分鐘致電通知您。':'Sit back and relax. We’ll call 15–30 minutes before we arrive.'),r+' call timing');
    if(key==='/wardrobe-removal/')check(/freestanding wardrobes|獨立式衣櫃/.test(steps[2]),r+' wardrobe restriction');
    if(key==='/carpet-removal/')check(/loose rugs|非固定式地毯/.test(steps[2]),r+' rug restriction');
  const jump=list[3].querySelector('.quote-jump a');
  check(doc.querySelector('#quote-checklist')?jump?.getAttribute('href')==='#quote-checklist':!jump,r+' quotation link');
}

const cardServices = [
  'furniture-disposal','junk-removal','table-desk-removal','outdoor-furniture-removal',
  'piano-removal','refrigerator-removal','dishwasher-removal','microwave-disposal',
  'oven-removal','computer-recycling','electronic-waste-disposal','scrap-metal-disposal',
  'yard-waste-removal','hot-tub-removal'
];

const fridgePaths=['/refrigerator-removal/',pairs['/refrigerator-removal/']];
const washerPaths=['/washer-dryer-removal/',pairs['/washer-dryer-removal/']];
function checkWasherWidths(){
  const viewport=document.documentElement.clientWidth;
  const expected=Math.min(1088,viewport-32);
  const failures=[];
  for(const [selector,count] of [['.chair-row.washer-connections',1],['.chair-row.washer-stacked',1],['#after-collection',1]]){
    const groups=document.querySelectorAll('main '+selector);
    if(groups.length!==count)failures.push('expected '+count+' '+selector);
    for(const group of groups){
      const {left,right,width}=group.getBoundingClientRect();
      if(Math.abs(width-expected)>1 || Math.abs(left+right-viewport)>2)
        failures.push((group.querySelector('h2')?.textContent||selector)+' expected centred '+expected+'px, got '+width+'px at '+left);
    }
  }
  const cards=[...document.querySelectorAll('#after-collection .furniture-routes > div')];
  if(cards.length!==3)failures.push('expected 3 recycling cards');
  for(const card of cards){
    const style=getComputedStyle(card);
    if(style.backgroundColor==='rgba(0, 0, 0, 0)' || style.backgroundColor==='transparent')
      failures.push((card.querySelector('h3')?.textContent||'recycling card')+' missing card background');
    if(style.borderRadius==='0px')
      failures.push((card.querySelector('h3')?.textContent||'recycling card')+' missing card radius');
  }
  if(viewport>=800 && cards.length===3 && new Set(cards.map(card=>card.offsetTop)).size!==1)
    failures.push('recycling cards should sit in one row');
  if(document.querySelector('#furniture-guides, [data-shared="blog-teaser"]'))
    failures.push('related guides should stay off the washer page');
  return failures;
}
function checkFridgeWidths(){
  const viewport=document.documentElement.clientWidth;
  const expected=Math.min(1088,viewport-32);
  const failures=[];
  for(const [selector,count] of [['.chair-row.fridge-built-in',1],['.fridge-detail',2],['#service-areas .near-layout',1],['#quote-checklist',1]]){
    const groups=document.querySelectorAll('main '+selector);
    if(groups.length!==count)failures.push('expected '+count+' '+selector);
    for(const group of groups){
      const {left,right,width}=group.getBoundingClientRect();
      if(Math.abs(width-expected)>1 || Math.abs(left+right-viewport)>2)
        failures.push(group.querySelector('h2')?.textContent+' expected centred '+expected+'px, got '+width+'px at '+left);
    }
  }
  return failures;
}

function checkCardSections({expectedCount,categories}){
  const failures=[];
  const viewport=document.documentElement.clientWidth;
  const expected=Math.min(1088,viewport-32);
  const grids=document.querySelectorAll('main .haul-grid,main .yard-types');
  if(grids.length!==expectedCount)failures.push('expected '+expectedCount+' card sections');
  if(document.querySelectorAll('main .kind-grid details').length!==categories)failures.push('incorrect category count');
  for(const grid of grids){
    const section=grid.closest('section');
    const name=section.querySelector('h2')?.innerText || 'cards';
    const heading=section.querySelector('h2');
    if(!heading)failures.push('missing card heading');
    else {
      const range=document.createRange();
      range.selectNodeContents(heading);
      const lines=new Map();
      for(const r of range.getClientRects()){
        if(!r.width)continue;
        const y=Math.round(r.top);
        const line=lines.get(y)||r;
        lines.set(y,{left:Math.min(line.left,r.left),right:Math.max(line.right,r.right)});
      }
      const edges=Array.from(grid.children,c=>c.getBoundingClientRect());
      const centre=(Math.min(...edges.map(b=>b.left))+Math.max(...edges.map(b=>b.right)))/2;
      if([...lines.values()].some(line=>Math.abs((line.left+line.right)/2-centre)>2))
        failures.push(name+' heading off centre');
    }
    for(const el of [section,grid]){
      const box=el.getBoundingClientRect();
      if(Math.abs(box.width-expected)>1 || Math.abs(box.left-(viewport-expected)/2)>1)
        failures.push(name+' expected centred '+expected+'px, got '+box.width+'px at '+box.left);
    }
    for(const card of grid.children){
      if(card.scrollWidth>card.clientWidth+1 || card.scrollHeight>card.clientHeight+1)
        failures.push(name+' clipped card '+card.querySelector('h3')?.innerText);
    }
  }
  return failures;
}

async function auditCards(browser){
  const page=await browser.newPage({reducedMotion:'reduce'});
  try{
    await page.route('**/*',req=>req.request().url().startsWith(origin+'/')?req.continue():req.abort());
    for(const slug of process.argv.includes('--fridge')?['refrigerator-removal']:process.argv.includes('--washer')?['washer-dryer-removal']:process.argv.includes('--ac')?['air-conditioner-removal']:process.argv.includes('--dishwasher')?['dishwasher-removal']:process.argv.includes('--microwave')?['microwave-disposal']:process.argv.includes('--oven')?['oven-removal']:process.argv.includes('--tv')?['television-removal']:process.argv.includes('--computer')?['computer-recycling']:process.argv.includes('--ewaste')?['electronic-waste-disposal']:process.argv.includes('--printer')?['printer-recycling']:cardServices){
      const path='/'+slug+'/';
      const count=['electronic-waste-disposal','scrap-metal-disposal','yard-waste-removal'].includes(slug)?2:1;
      for(const route of [path,pairs[path]]){
        if(!route)throw Error('Missing counterpart for '+path);
        const res=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
        check(res.status()===200 && decodeURI(page.url())===origin+route,route+' card route unavailable or redirected');
        if(fridgePaths.includes(route)||washerPaths.includes(route)||slug==='air-conditioner-removal'||slug==='dishwasher-removal'||slug==='microwave-disposal'||slug==='oven-removal'||slug==='television-removal'||slug==='computer-recycling'||slug==='electronic-waste-disposal'||slug==='printer-recycling'){
          const html=await res.text();
          preserve(html,route);
          checkDisposalSteps(parse(html),route);
        }
        await page.evaluate(()=>document.fonts.ready);
        for(const width of widths){
          await page.setViewportSize({width,height:880});
          for(const issue of await page.evaluate(checkCardSections,{expectedCount:count,categories:categoryCount(route)}))check(false,route+' '+width+' '+issue);
          if(fridgePaths.includes(route))for(const issue of await page.evaluate(checkFridgeWidths))check(false,route+' '+width+' '+issue);
          if(washerPaths.includes(route))for(const issue of await page.evaluate(checkWasherWidths))check(false,route+' '+width+' '+issue);
        }
        console.log('Checked card sections',route,count,widths.length+' widths');
      }
    }
  }finally{await page.close()}
}

// Include services outside the curated disposal suite without imposing its layout on them.
// Runs in the browser for both the cross-service inventory and the focused audit.
function junkWidthIssues() {
  const issues = [];
  const width = document.documentElement.clientWidth;
  const content = Math.min(width - 32, 1088);
  function bounds(selector, expected = content, minimum = expected) {
    const nodes = [...document.querySelectorAll(selector)];
    if (!nodes.length) issues.push(selector + ' missing');
    for (const node of nodes) {
      const {left,right,width:w} = node.getBoundingClientRect();
      if (Math.abs(left + right - width) > 2 || w < minimum - 1 || w > expected + 1)
        issues.push(selector + ' width ' + w + ' margins ' + left + '/' + (width-right));
    }
  }
  bounds('main .page-hero, #service-areas, footer', width);
  bounds('footer > div', Math.min(width,1152));
  for (const selector of [
    '#furniture-collection-process', '#junk-pricing .quote-overview', '.home-reviews',
    '#collection-scope', '.clearance-scale', '[data-section="haul"]', '.junk-services',
    '#after-collection', '#after-collection .furniture-routes', '.blog-grid', '.homepage-award'
  ]) bounds(selector);
  bounds('.home-comparison-videos', Math.min(content,620));
  bounds('.homepage-award figure', content, 0);
  bounds('.near-layout', content, width>=768 && width<1024 ? Math.min(896,width-48) : content);
  bounds('[data-shared="faq"] details', Math.min(content,800));
  if(document.querySelector('.kind-grid'))bounds('.kind-grid', Math.min(content,704));
  bounds('.contact-layout', Math.min(content,896));
  const edge = (width-content)/2;
  for (const selector of [
    '#furniture-collection-process :is(ol,.how-photo img)', '#junk-pricing :is(.quote-photo,.quote-intro)',
    '.clearance-scale article', '.junk-services .item-card',
    ...(width>=768?['.blog-grid .blog-card']:[])
  ]) {
    const rects = [...document.querySelectorAll(selector)].map(e=>e.getBoundingClientRect());
    const inset = selector.startsWith('#quote-checklist') && width<800 ? 16 : 0;
    if (Math.abs(Math.min(...rects.map(r=>r.left))-edge-inset)>1 ||
        Math.abs(Math.max(...rects.map(r=>r.right))-width+edge+inset)>1)
      issues.push(selector+' visible edges');
  }
  const photo=document.querySelector('#after-collection details:last-of-type .refuse-point-photo');
  if(!photo)issues.push('missing disposal options photo');
  else {
    const panel=photo.closest('details'), open=panel.open;
    panel.open=true;
    const rect=photo.getBoundingClientRect();
    if(!rect.width || !rect.height || rect.left<edge-1 || rect.right>width-edge+1)issues.push('disposal photo bounds');
    panel.open=open;
  }
  return issues;
}

// Editorial signals only. Assess in the context of neighbouring sections.
function serviceLayoutReview(){
  const flags=[], box=e=>e.getBoundingClientRect();
  const visible=e=>e.offsetHeight && e.innerText.trim();
  let previousDense=false;
  for(const h of [...document.querySelectorAll('main h2')].filter(visible)){
    const section=h.closest('.estate-block,section') || h.parentElement;
    if(section.querySelector('h2')!==h) continue;
    const all=q=>[...section.querySelectorAll(q)].filter(visible);
    const warn=reason=>flags.push(h.innerText.trim().replace(/\s+/g,' ')+' / '+reason);
    for(const el of all('h2,h3,p,li,summary')){
      if(el.querySelector('p,li') || el.offsetHeight<1.5*parseFloat(getComputedStyle(el).lineHeight)) continue;
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange();
      let node,top,last='',wrapped=false;
      while((node=walker.nextNode())){
        for(const m of node.data.matchAll(/[A-Za-z0-9’'-]+|[\u3400-\u9fff]/g)){
          range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
          const r=range.getBoundingClientRect();
          if(!r.width)continue;
          if(top!==undefined && r.top>top+8){last='';wrapped=true;}
          last+=(last?' ':'')+m[0];top=r.top;
        }
      }
      if(wrapped && last && !last.includes(' ')) warn('check final line '+last);
    }
    const dense=all('p,li').filter(e=>!e.querySelector('p,li') && e.offsetHeight>3.5*parseFloat(getComputedStyle(e).lineHeight)).length>=3;
    if(dense) warn(previousDense?'successive dense sections':'long text blocks');
    previousDense=dense;
    if(section.offsetHeight>innerHeight*1.5) warn('review scrolling length');
    if(!section.querySelector('img,table,details,button') && section.innerText.length-h.innerText.length<100 && parseFloat(getComputedStyle(h).fontSize)>=30) warn('large heading with little content');
    for(const e of all('p')){
      const prev=e.previousElementSibling;
      if(!prev || !visible(prev))continue;
      const gap=box(e).top-box(prev).bottom;
      if(gap>=0 && gap<8 && (prev.matches('ol,ul,table') || prev.querySelector('table'))) warn('tight supporting note');
      if(e.children.length===1 && e.firstElementChild.matches('a') && (gap>28 || prev.children.length>1 && getComputedStyle(prev).display==='grid')) warn('check link placement');
    }
    for(const row of all('ul,ol,div')){
      const cells=[...row.children].filter(visible);
      if(cells.length===2 && Math.abs(box(cells[0]).top-box(cells[1]).top)<2 && Math.abs(cells[0].offsetHeight-cells[1].offsetHeight)>150 && Math.max(...cells.map(c=>c.offsetHeight))>1.6*Math.min(...cells.map(c=>c.offsetHeight))) warn('uneven columns');
      if(innerWidth>=390 && innerWidth<768 && cells.length>=6 && cells.every(c=>c.matches('li') && c.innerText.length<100) && box(cells[0]).bottom<=box(cells[1]).top) warn('consider two columns');
    }
  }
  return [...new Set(flags)];
}

async function auditWidths(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    await page.route('**/*',req=>req.request().url().startsWith(origin+'/')?req.continue():req.abort());
    for(const {path} of records.filter(x=>['core-service','item-service','moving','demolition'].includes(x.template))){
      const res=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      if(!res.ok())throw Error(path+' HTTP '+res.status());
      for(const width of [1440,768,390,320]){
        await page.setViewportSize({width,height:860});
        await page.evaluate(()=>document.fonts.ready);
        for(const warning of await page.evaluate(serviceLayoutReview)) console.log('LAYOUT REVIEW',path,width,warning);
        const sections=await page.evaluate(serviceWidths);
        if(junk.includes(path))for(const issue of await page.evaluate(junkWidthIssues)){
          console.error('FAIL',path,width,issue);
          process.exitCode=1;
        }
        if(fridgePaths.includes(path))for(const issue of await page.evaluate(checkFridgeWidths)){
          console.error('FAIL',path,width,issue);
          process.exitCode=1;
        }
        if(washerPaths.includes(path))for(const issue of await page.evaluate(checkWasherWidths)){
          console.error('FAIL',path,width,issue);
          process.exitCode=1;
        }
        console.log(path,width,sections.map(s=>s.heading+' '+s.width+'px ('+s.left+'/'+s.right+')').join(' | '));
        if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)){
          console.error('Overflow',path,width);
          process.exitCode=1;
        }
      }
    }
  }finally{await browser.close()}
}

async function auditProcesses(){
  const pricing=await fetch(origin+pairs['/pricing/'],{redirect:'manual'});
  check(pricing.status===200 && parse(await pricing.text()).querySelector('main h1')?.text.trim()==='收費','Chinese pricing page unavailable');
  const services=Object.keys(pairs).filter(r=>/^\/[a-z][^/]*-(removal|disposal|recycling)\/$/.test(r));
  const queue=services.flatMap(key=>[key,pairs[key]]);
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  try{
    const db=await browser.newPage();
    for(const route of ['/locations/discovery-bay/',pairs['/locations/discovery-bay/']]){
      await db.goto(origin+route,{waitUntil:'domcontentloaded'});
      await checkDiscoveryProcess(db,route.startsWith('/zh/'));
    }
    await db.close();
    console.log('Discovery Bay booking process checked');
    await Promise.all(Array.from({length:3},async()=>{
      const page=await browser.newPage({reducedMotion:'reduce'});
      monitorHydration(page);
      await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
      while(queue.length){
        const r=queue.shift();
        try{
          const response=await page.goto(encodeURI(origin+r),{waitUntil:'domcontentloaded'});
          check(response.status()===200&&!response.request().redirectedFrom(),r+' process route');
          const html=await response.text();
          preserve(html,r);
          checkDisposalSteps(parse(html),r);
          if(baseline[r])check(fingerprint(html).categories===baseline[r].categories,r+' changed categories');
          await waitForSiteEffects(page);
          await page.evaluate(async()=>{
            await document.fonts.ready;
            const img=document.querySelector('main [data-shared^="how-it-works"] img');
            img.loading='eager';
            await img.decode();
          });
          for(const width of [320,390,768,799,800,1440]){
            await page.setViewportSize({width,height:900});
            const valid=await page.evaluate(categories=>{
              const root=document.querySelector('main [data-shared^="how-it-works"]');
              const items=[...root.querySelectorAll('ol li')];
              const box=e=>e.getBoundingClientRect();
              const list=box(root.querySelector('ol')),photo=box(root.querySelector('img'));
              const link=root.querySelector('.quote-jump a');
              return document.querySelectorAll('.kind-grid details').length===categories &&
                list.width>=innerWidth*.2 && items.length===(document.querySelector("article.clearance-page, .fridge-built-in")?3:4) && items.every((e,i)=>e.scrollWidth<=e.clientWidth+2 &&
                  (!i||box(e).top>=box(items[i-1]).bottom-1)) &&
                (photo.left>=list.right-1||photo.top>=list.bottom-1||photo.right<=list.left+1) &&
                (!link||(box(link).height&&document.getElementById(link.hash.slice(1))!==null));
            },categoryCount(r));
            check(valid,r+' '+width+' process layout, checklist link or category count');
          }
        }catch(error){errors.add(r+' '+error.message)}
      }
    }));
  }finally{
    await browser.close();
  }
  for(const error of errors)console.error(error);
  console.log(services.length,'service pairs;',errors.size,'failures');
  if(errors.size)process.exitCode=1;
}

// Compare rendered components, not only selectors or counts.
function applianceMetrics(){
  const measure=s=>{
    const e=document.querySelector('main '+s),style=getComputedStyle(e);
    return [style.fontFamily,style.fontSize,style.fontWeight,style.lineHeight,style.letterSpacing];
  };
  const result={};
  for(const s of ['.quote-overview','.furniture-routes']){
    const e=document.querySelector('main '+s),b=e.getBoundingClientRect();
    result[s]=[Math.round(b.left),Math.round(b.width)];
  }
  for(const s of ['#furniture-collection-process li','.quote-intro p','.homepage-contact-intro','[data-shared="contact-info"] a[href^="tel:"]'])result[s]=measure(s);
  const cards=[...document.querySelectorAll('main .furniture-routes > div')];
  result.outcomes=cards.map(el=>[el.offsetWidth,getComputedStyle(el).backgroundColor,el.offsetTop===cards[0].offsetTop]);
  return result;
}
async function auditAppliance(browser,r){
  const zh=r.startsWith('/zh/');
  const page=await browser.newPage({viewport:{width:390,height:850}});
  const reference=await browser.newPage();
  try {
    await reference.route('**/*',req=>req.request().url().startsWith(origin+'/') && !['image','media'].includes(req.request().resourceType())?req.continue():req.abort());
    await reference.goto(origin+(zh?pairs['/furniture-disposal/']:'/furniture-disposal/'),{waitUntil:'domcontentloaded'});
    await reference.evaluate(()=>document.fonts.ready);
    await page.route('**/*',req=>req.request().url().startsWith(origin+'/') && !req.request().url().includes('/api/gbp/photo') ? req.continue():req.abort());
    const res=await page.goto(origin+r,{waitUntil:'domcontentloaded'});
    check(res.status()===200,r+' HTTP');
    const raw=await res.text(),doc=parse(raw);
    if(inventory[r])preserve(raw,r);
    checkDisposalSteps(doc,r);
    checkMainSteps(doc,r);
    const source=doc.querySelector('.page-hero')?.getAttribute('style');
    check(source?.includes('/wp-content/uploads/appliance-removal-768x512.webp'),r+' hero asset');
    const photos=await page.evaluate(async()=>{
      const imgs=[...document.querySelectorAll('main img')].filter(i=>!i.closest('.home-reviews'));
      return (await Promise.all(imgs.map(async i=>{i.loading='eager';try{await i.decode()}catch{return i.src}}))).filter(Boolean);
    });
    check(!photos.length,r+' image errors '+photos.join(','));
    const hashes=fingerprint(raw);
    for(const [key,value] of Object.entries(hashes))check((key==='links'?inventory:baseline)[r][key]===value,r+' changed '+key);
    await page.evaluate(()=>document.fonts.ready);
    for(const width of [390,1440,1024,768,438,431,430,375,360,320]){
      await page.setViewportSize({width,height:850});
      await reference.setViewportSize({width,height:850});
      const [actual,expected]=await Promise.all([page.evaluate(applianceMetrics),reference.evaluate(applianceMetrics)]);
      for(const field of Object.keys(expected))check(JSON.stringify(actual[field])===JSON.stringify(expected[field]),r+' '+width+' Furniture Disposal mismatch '+field+' '+JSON.stringify(actual[field])+' vs '+JSON.stringify(expected[field]));
      const issues=await page.evaluate(({zh,width})=>{
        const q=s=>document.querySelector('main '+s),all=s=>[...document.querySelectorAll('main '+s)],errors=[];
        const expect=(ok,what)=>{if(!ok)errors.push(what)};
        expect(document.documentElement.scrollWidth<=width,'overflow');
        const grid=q('.appliance-tiles'),tiles=all('.appliance-tiles a.item-card'),links=tiles;
        expect(tiles.length===10 && new Set(links.map(a=>a.pathname)).size===10,'specialist catalogue');
        expect(links.every(a=>a.pathname.startsWith('/zh/')===zh),'card language');
        const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        expect(cols===(width<768?2:3),'grid columns '+cols);
        expect(grid.offsetWidth<=1088 && Math.abs(grid.getBoundingClientRect().left-(width-grid.offsetWidth)/2)<2,'grid centring');
        const photo=q('.appliance-ovens img').getBoundingClientRect(),copy=q('.appliance-ovens div:last-child').getBoundingClientRect();
        expect(width<768 ? photo.bottom<=copy.top : photo.right<=copy.left && Math.abs(photo.top+photo.bottom-copy.top-copy.bottom)<5,'oven alignment');
        expect(tiles.every(t=>t.scrollWidth<=t.clientWidth+1),'tile overflow');
        const order=['.hero-rating','.home-venues','#furniture-collection-process','#furniture-quote','.home-reviews','.appliance-tiles','.appliance-ovens','.furniture-routes','#service-areas','#furniture-faq','.blog-grid','[data-shared="contact-info"]'].map(q);
        expect(order.every((el,i)=>el && (!i || order[i-1]?.compareDocumentPosition(el)&4)),'section order '+order.map(e=>!!e));
        expect(all('.home-venues').length===1 && document.querySelector('main').innerText.includes(zh?'最低收費 HK$980':'From HK$980'),'minimum');
        if(width>=1024){
          expect(Math.abs(tiles[9].getBoundingClientRect().left-tiles[1].getBoundingClientRect().left)<2,'centred last tile');
          expect(all('.furniture-routes > div').length===3 && new Set(all('.furniture-routes > div').map(e=>e.offsetTop)).size===1,'three outcome columns');
          for(const selector of ['.quote-overview','.furniture-routes','#furniture-guides .blog-grid']){
            const box=q(selector).getBoundingClientRect();
            expect(box.width<=1088 && Math.abs(box.left*2+box.width-width)<2,'centred '+selector);
          }
        }
        const mixed=q('#furniture-quote .mixed-collection');
        expect(!q('#furniture-items,.kind-grid') && mixed?.offsetHeight>0 && mixed.querySelectorAll('a').length===2 && mixed.scrollWidth<=mixed.clientWidth+1 && mixed.getBoundingClientRect().bottom<=q('#furniture-quote .quote-actions').getBoundingClientRect().top+1,'mixed collection links above pricing actions');
        expect(q('h2 + .appliance-intro + .appliance-tiles')===grid && q('.appliance-intro').offsetHeight>0, 'single visible appliance note');
        expect(q('.appliance-cost summary')?.innerText===(zh?'收費計算方式':'How We Calculate Your Quote'),'price breakdown');
        expect(all('#furniture-guides .blog-card a').map(a=>decodeURI(a.getAttribute('href'))).join('|')===(zh?'/zh/二手傢俬轉售捐贈回收/|/zh/香港十大最大垃圾處理場/':'/sell-donate-recycle-furniture-hong-kong/|/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/'),'current blog destinations');
        expect(all('#furniture-faq details').length===9 && all('#furniture-faq details:nth-of-type(4) .faq-a li').length===3 && all('#furniture-faq summary').every(e=>e.innerText.split(/[?？]/).length===2),'FAQs');
        expect(all('.blog-card').length===2 && all('.furniture-routes svg').length===3,'guides and outcomes');
        const guideTrack=q('#furniture-guides .blog-grid');
        expect(all('#furniture-guides .carousel-nav button').length===2 && guideTrack.scrollWidth>=2*guideTrack.clientWidth-1 &&
          all('#furniture-guides .blog-card').every(card=>Math.abs(card.offsetWidth-guideTrack.clientWidth)<=1),'single-card guide carousel and arrows');
        const cta=q('[data-shared="contact-info"] a[href*="wa.me"]')?.getBoundingClientRect();
        expect(cta && Math.abs(cta.left+cta.width/2-width/2)<2,'contact alignment');
        const expectedDraft=zh ? "1. 傢私垃圾相片或影片 2. 需要拆卸的物品： 3. 街名及大廈名: 4. 需要轉乘升降機嗎： 5. 搬運途中有樓梯嗎： 6. 有停車場嗎? 距離大廈幾遠： 7. 服務日期：" : "1. Photos or a video of the items 2. Items to dismantle: 3. Street and building name: 4. Do we need to change lifts? 5. Are there any stairs during the move? 6. Is parking available? How far is it from the building? 7. Service date:";
        const actions=all('a[href*="wa.me"]');
        expect(actions.length===3 && actions.every(a=>a.origin==='https://wa.me'&&a.pathname==='/85298477838'&&new URL(a.href).searchParams.get('text')===expectedDraft),'seven WhatsApp fields');
        expect(all('.appliance-ovens .stacked-options > li').length===3,'fitted appliance guidance');
        expect(all('.appliance-cost .stacked-options > li').length===3 && q('.quote-terms > p')?.innerText.includes(zh?'愉景灣':'Discovery Bay'),'fee conditions');
        const outcomes=all('#after-collection .furniture-routes > div');
        expect(outcomes.length===3 && outcomes.every(el=>{
          const icon=el.querySelector('svg').getBoundingClientRect(),title=el.querySelector('h3').getBoundingClientRect();
          return width<800 ? icon.right<=title.left : icon.bottom<=title.top+1;
        }),'recycling card layout');
        expect(all('.cta a').filter(a=>!a.href.includes('wa.me')).every(a=>getComputedStyle(a).backgroundColor!=='rgb(251, 186, 37)'),'secondary CTA');
        expect(all('h1').length===1 && q('.hero-price-link')?.hash==='#furniture-quote','hero');
        return errors;
      },{zh,width});
      issues.forEach(e=>check(false,r+' '+width+' '+e));
    }
    await page.setViewportSize({width:1440,height:900});
    for(const prefix of ['tel:','mailto:']){
      const l=page.locator('main [data-shared="contact-info"] a[href^="'+prefix+'"]').first();
      await l.hover({timeout:3000});
      await page.waitForTimeout(350);
      check(await l.evaluate(a=>[a,a.querySelector('svg'),a.querySelector('strong')].filter(Boolean).every(e=>getComputedStyle(e).color==='rgb(173, 80, 0)')),r+' deep orange '+prefix);
    }
    const pricing=page.locator('.appliance-cost summary');
    await pricing.focus();await page.keyboard.press('Enter');
    check(await pricing.evaluate(e=>e.parentElement.open && e.nextElementSibling.offsetHeight>0),r+' expandable pricing');
    const cards=page.locator('main .appliance-tiles a.item-card');
    for(const tile of await cards.all()){
      await tile.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await tile.hover({timeout:3000});
      const settled=await page.waitForFunction(e=>e.matches(':hover') && getComputedStyle(e).textDecorationLine==='none' &&
        getComputedStyle(e.querySelector('img')).transform!=='none',await tile.elementHandle(),{timeout:2500}).then(()=>true,()=>false);
      check(settled,r+' whole card hover '+await tile.innerText());
    }
    const card=cards.first();
    await card.focus();
    check(await card.evaluate(e=>e.matches(':focus-within')),r+' card focus');
    for(const el of await page.locator('#furniture-faq summary').all()){
      await el.click({timeout:2500});check(await el.evaluate(e=>e.parentElement.open),r+' FAQ toggle');
    }
    console.log('Appliance checks complete',r);
  }finally{await Promise.all([reference.close(),page.close()])}
}

async function audit(browser,r,index){
  const appliance=appliances.includes(r);
  const item=index>=4 && !appliance;
  const home=index<2,zh=r.includes('/zh/');
  if(home){
    const first=await browser.newPage({javaScriptEnabled:false,viewport:{width:447,height:947}});
    try{
      await first.goto(origin+r,{waitUntil:'load'});
      for(const width of [447,879,880,390]){
        await first.setViewportSize({width,height:947});
        check(await first.evaluate(()=>{
          const track=document.querySelector('.home-reviews .google-track');
          const cards=[...track.querySelectorAll('blockquote')];
          return cards.length===6 && cards.every((c,i)=>c.hasAttribute('data-featured')===(i>=3)) &&
            !document.querySelector('.home-reviews .review-grid').offsetHeight &&
            (innerWidth<880 ? cards.every(c=>c.offsetTop===cards[0].offsetTop && Math.abs(c.offsetWidth-track.clientWidth)<2) &&
            track.scrollWidth>track.clientWidth*5 : cards[3].offsetTop>cards[0].offsetTop);
        }),r+' initial review layout without scripts '+width);
      }
    }finally{await first.close()}
  }
  const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:320,height:880}});
  p.setDefaultTimeout(4000);
  monitorHydration(p);
  p.on('pageerror',err=>errors.add(r+' '+err.message));
  try{
    const res=await p.goto(origin+r,{waitUntil:'domcontentloaded',timeout:30000});
    check(res.ok(),r+' HTTP '+res.status());
    const html=await res.text();
    await waitForSiteEffects(p);
    const hashes=fingerprint(html);
    if(inventory[r])preserve(html,r);
    if(!home)checkDisposalSteps(parse(html),r);
    if (r in furnitureBaselines) {
      const scrollMode=()=>p.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior);
      check(await scrollMode()==='auto',r+' reduced motion scrolling');
      const commercial=p.locator('#furniture-faq details').nth(6);
      await commercial.locator('summary').focus();
      await p.keyboard.press('Enter');
      check(await commercial.evaluate(el=>el.open),r+' commercial requirements open');
      await p.keyboard.press('Space');
      check(await commercial.evaluate(el=>!el.open),r+' commercial requirements close');
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await p.emulateMedia({reducedMotion:'no-preference'});
      check(await scrollMode()==='smooth',r+' standard scrolling');
      await checkClearanceInteractions(p,r);
      await p.emulateMedia({reducedMotion:'reduce'});
    }
    if(item && zh){
      const faqLink=p.locator('.service-faq .cta a');
      check(await faqLink.count()===1 && decodeURI(await faqLink.getAttribute('href') || '')==='/zh/常見問題/' &&
        !(await faqLink.innerText()).includes('英文'),r+' incorrect localised FAQ destination or label');
    }
    if(['/bicycle-removal/','/carpet-removal/','/outdoor-furniture-removal/','/piano-removal/'].some(path=>r===path||r===pairs[path])){
      const copy=await p.locator('main').textContent();
      check(!/Lamma Island|南丫島/.test(copy)&&/Discovery Bay|愉景灣/.test(copy)&&/parking|泊車/i.test(copy)&&/receipts|收據/.test(copy),r+' fee disclosure');
    }
    if(r==='/sofa-removal/'||r===pairs['/sofa-removal/'])check(await p.locator(`#service-areas a[href="${r.startsWith("/zh/")?"/zh/服務地區/":"/locations/"}"]`).count()===1,r+' sofa locations link missing');
    const mattress=r==='/mattress-disposal/' || r===pairs['/mattress-disposal/'];
    if(mattress)await checkMattress(p,r,zh);
    if(item)await checkArrival(p,r,zh);
    if(r==='/bicycle-removal/' || r===pairs['/bicycle-removal/']){
      const clean=s=>s.replace(/\s+/g,' ').trim();
      check(decodeURI(await p.locator('.service-breadcrumb a').getAttribute('href'))===junk[Number(zh)],r+' bicycle breadcrumb');
      const steps=(await p.locator('#furniture-collection-process > ol > li').allTextContents()).map(clean);
      check(steps[0]===(zh?'傳送相片 請用 WhatsApp 傳送單車及搬運通道的相片。':'Send photos. WhatsApp us photos of the bike and the route out.'),r+' bicycle photo step');
      check(steps[2]===(zh?'預約時間 可安排即日清走，視乎檔期，最快可在 1 小時內上門。':'Same-day collection. Depending on availability, we can arrive in as little as 1 hour.'),r+' bicycle arrival step');
      const quote=p.locator('#quote-checklist');
      const paragraphs=(await quote.locator('div > p:not(.cta)').allTextContents()).map(clean);
      const terms=zh?['相片','單車','搬運通道','WhatsApp']:['photos','bicycle','route out','WhatsApp'];
      check(paragraphs.length===2 && terms.every(term=>paragraphs[0].includes(term)) &&
        (zh?/免費報價.*自行決定/:/free quote.*no obligation/i).test(paragraphs[1]) &&
        !(await quote.locator('ul,ol').count()),r+' simple bicycle quote missing or overloaded');
      const copy=(await p.locator('#furniture-quote, .service-split, #quote-checklist').allTextContents()).join(' ');
      const pricing=clean(await p.locator('#furniture-quote').innerText());
      check((zh?/單車及搬運通道的相片/:/photos of the bike and the route out/i).test(pricing) &&
        !/weight|condition|sweep|wrapping|dismantl|protection|address|preferred date|重量|狀況|清掃|打掃|包裹|包裝|拆卸|保護|地址|日期/i.test([pricing,...paragraphs].join(' ')),r+' bicycle photo quote requirements');
      check(!/combining bikes|same quote|full flat|office clearance|moving out|handover|goods lift|一併報價|一併清走|全屋|清場|搬屋|交吉|載貨升降機/i.test(copy),r+' unrelated clearance instructions on bicycle page');
    }
    for(const [name,value] of Object.entries(hashes)){
      // The preservation inventory includes subsequent approved localised links.
      // Keep the legacy layout inventory for all other UI fingerprints.
      const reference=name==='links' && inventory[r] ? inventory[r] : baseline[r];
      check(reference[name]===value,r+' changed '+name);
    }
    if(!item)await p.waitForSelector('.google-track blockquote[style]');
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('main img')].map(e=>{e.loading='eager';return e.decode().catch(()=>{})}))});
    const timing = await p.locator('main li, main p').allTextContents();
    for(const line of timing.filter(t=>/10\s*(?:minutes|分鐘)/i.test(t))){
      check(!/during business hours|辦公時間內/i.test(line),r+' outdated quote hours qualifier');
    }
    const intro = (await p.locator('main .quote-intro').allTextContents()).join(' ');
    check(!/per collection date|每個清運日/i.test(intro),r+' collection date in pricing introduction');
    if(r==='/massage-chair-disposal/'||r===pairs['/massage-chair-disposal/']){
      check(intro.includes('HK$980') && intro.includes(zh?'只清走一張按摩椅也有最低收費':'even for one massage chair'),r+' missing single-chair minimum');
    }
    await checkReviewCoverage(p,r);
    const pageAssets=await p.evaluate(()=>({
      urls:[...document.querySelectorAll('a[href]')].map(a=>a.href),
      covers:[...document.querySelectorAll('.blog-card a')].map(a=>[a.pathname,a.querySelector('img').src,a.hash]),
      broken:[...document.querySelectorAll('main img')].filter(e=>!e.naturalWidth).map(e=>e.src)
    }));
    for(const src of pageAssets.broken)errors.add(r+' image failed '+src);
    for(const [url,src,hash] of pageAssets.covers){
      if(covers.has(url)&&covers.get(url)!==src)errors.add('Different guide thumbnails: '+decodeURI(url));
      covers.set(url,src);
    }
    for(const href of pageAssets.urls){
      const u=new URL(href);
      if(![origin,'https://speedy-move.com'].includes(u.origin)||/\.(pdf|mp4|jpg|webp)$/i.test(u.pathname))continue;
      if(!links.has(u.pathname))links.set(u.pathname,new Set());
      if(u.hash)links.get(u.pathname).add(decodeURIComponent(u.hash.slice(1)));
    }
    if(appliance)return await auditAppliance(browser,r);
    for(const width of widths){
      const key=r+' '+width;
      await p.mouse.move(0,0);
      await p.setViewportSize({width,height:880});
      await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      if(item)await p.evaluate(async()=>{await document.fonts.ready; await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))});
      else await p.waitForTimeout(300);
      if(r in furnitureBaselines)check(await p.evaluate(()=>{
        const section=document.querySelector('[data-shared="contact-info"]');
        const button=section?.querySelector('.cta a')?.getBoundingClientRect();
        const title=section?.querySelector('h2')?.getBoundingClientRect();
        return button?.width>0 && title?.width>0 && Math.abs(button.left+button.width/2-title.left-title.width/2)<2;
      }),key+' centre Contact Us WhatsApp button under heading');
      if(!home && width===1440){
        const sections=await p.evaluate(serviceWidths);
        console.log('Section widths',r,sections.map(s=>s.heading+' '+s.width+'px ('+s.left+'/'+s.right+')').join(' | '));
        for(const s of sections)if(s.standard && (s.width>1089 || Math.abs(s.left-s.right)>2))
          notes.add(r+' review section width and alignment: '+s.heading+' '+s.width+'px');
      }
      if(carpet.includes(r)||bicycle.includes(r)) (await p.evaluate(specialityWidths)).forEach(x=>errors.add(key+" "+x));
      if(carpet.includes(r)) (await p.evaluate(carpetLayout)).forEach(x=>errors.add(key+" "+x));
      const review=await p.evaluate(reviewSections,{
        categories:categoryCount(r),expectQuote:quoteRoutes.has(r),
        allowTypesIntro:['/piano-removal/','/outdoor-furniture-removal/'].some(path=>r===path||r===pairs[path])
      });
      review.failures.forEach(x=>errors.add(key+' '+x));
      review.issues.forEach(x=>notes.add((x.startsWith('short ending ')?key:r)+' '+x));
      (await p.evaluate(collectionTypography)).forEach(x=>errors.add(key+" "+x));
      if(item){
        (await p.evaluate(checkItemSpacing)).forEach(error=>errors.add(key+' '+error));
        const area=await p.evaluate(coverageLayout);
        area.errors.forEach(error=>errors.add(key+' '+error));
      }
      if(!home){
        const layout=await p.evaluate(processLayout,{width,categories:categoryCount(r)});
        const ref=zh+':'+width+':processFonts';
        if(!item && !appliance)references.set(ref,layout.fonts);
        else if(references.get(ref)!==layout.fonts)errors.add(key+' process typography differs from parent');
        layout.failures.forEach(x=>errors.add(key+' '+x));

      }
      if(width===1440){
        // A category link can have two closed disclosure ancestors.
        if(home)await p.locator('.home-directory').evaluate(e=>e.open=true);
        const orangeLinks=p.locator('main a');
        let tested=0;
        await p.keyboard.press('Tab');
        const indices=await orangeLinks.evaluateAll(links=>links.flatMap((a,i)=>
          getComputedStyle(a).color==='rgb(173, 80, 0)' ? [i] : []));
        for(const i of indices){
          const link=orangeLinks.nth(i);
          const details=link.locator('xpath=ancestor::details[not(@open)]').first();
          const closed=await details.count()?await details.elementHandle():null;
          if(closed)await closed.evaluate(e=>e.open=true);
          if(!await link.isVisible()){
            if(closed)await closed.evaluate(e=>e.open=false);
            continue;
          }
          tested++;
          const label=key+' link '+i+' '+await link.getAttribute('href');
          await link.focus();
          check(await link.evaluate(e=>{
            const s=getComputedStyle(e);
            return document.activeElement===e && (s.outlineStyle!=='none' || s.boxShadow!=='none');
          }),label+' keyboard focus');
          await link.evaluate(e=>e.blur());
          await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
          await link.hover();
          try{
            await link.evaluate(e=>Promise.all(e.getAnimations().filter(a=>a.transitionProperty==='color').map(a=>a.finished)));
            check(await link.evaluate(e=>getComputedStyle(e).color===(e.closest('.home-page, .clearance-page') && (!e.closest('.item-card,.kind-grid') || e.matches('.clearance-page #furniture-items .kind-body > p a'))?'rgb(196, 68, 0)':'rgb(251, 186, 37)') &&
              getComputedStyle(e).textDecorationLine==='none'),label+' hover '+await link.textContent());
          }finally{
            await p.mouse.move(0,0);
            check(await link.evaluate(async e=>{
              getComputedStyle(e).color;
              await Promise.allSettled(e.getAnimations().filter(a=>a.transitionProperty==='color').map(a=>a.finished));
              return getComputedStyle(e).color==='rgb(173, 80, 0)';
            }),label+' hover exit');
            if(closed)await closed.evaluate(e=>e.open=false);
          }
        }
        if(home)await p.locator('.home-directory').evaluate(e=>e.open=false);
        console.log('Hover coverage',r,tested);
        check(tested>0,key+' no orange links tested');
        await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      }
      if(item)continue;
      const parentStyle=await p.evaluate(()=>{
        const styles={};
        for(const sel of ['.haul-grid','.haul-grid img','.haul-grid h3','.haul-grid p','#furniture-quote .quote-photo','#service-areas p','#furniture-faq summary']){
          const el=document.querySelector(sel);
          if(!el)continue;
          const s=getComputedStyle(el);
          const grid=el.closest('.haul-grid');
          const dimensions=grid
            ? [innerWidth<600 || innerWidth>=1024 ? undefined : getComputedStyle(grid).gridTemplateColumns.split(' ').length, getComputedStyle(grid).columnGap]
            : !grid && el.matches('img') ? [el.clientWidth] : [];
          styles[sel]=[s.fontSize,s.lineHeight,s.fontWeight,...dimensions].join('|');
        }
        return styles;
      });
      if(!home){
        const gridWidth=await p.locator('.haul-grid,.furniture-tiles').first().evaluate(grid=>{
          const rect=grid.getBoundingClientRect();
          return {width:rect.width, offset:rect.left+rect.right-document.documentElement.clientWidth};
        });
        check(Math.abs(gridWidth.width-Math.min(width-32,1088))<2 &&
          Math.abs(gridWidth.offset)<2,key+' specialist grid width or alignment');
        const ref=zh+':'+width+':main-service';
        if(appliance)check(await p.locator('.haul-grid').first().evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length===(innerWidth<768?2:innerWidth<1024?3:4)),key+' appliance grid columns');
        if(appliance)check(JSON.stringify(parentStyle)===references.get(ref),key+' layout or typography differs from furniture disposal');
        else references.set(ref,JSON.stringify(parentStyle));
      }
      if(furnitureHeadings[r]){
        const issues=await p.evaluate(()=>{
          const errors=[],box=e=>e.getBoundingClientRect();
          for(const selector of ['[data-section="haul"]','#collection-scope']){
            const intro=document.querySelector(selector+' > h2');
            const grid=intro?.nextElementSibling;
            const gap=innerWidth<768?20:24;
            if(!grid || !box(intro).height || Math.abs(box(grid).top-box(intro).bottom-gap)>1)
              errors.push(selector+' intro visibility or card spacing');
          }
          const price=document.querySelectorAll('#furniture-quote .quote-intro > p');
          if(price.length!==1 || !price[0].textContent.match(/one item|一件傢俬/))errors.push('single visible minimum charge note');
          if(document.querySelector('.commercial-plan > div > p:not(.cta)'))errors.push('repeated commercial intro');
          return errors;
        });
        for(const issue of issues)check(false,key+' '+issue);
      }
      const result=await p.evaluate(inspect,{order:home?homeOrder:appliance?applianceOrder:serviceOrder,home,zh,width,appliance});
      result.failures.forEach(x=>errors.add(key+' '+x));
      result.warnings.forEach(x=>notes.add(key+' '+x));
      for(const [name,value] of Object.entries(result.styles)){
        const id=zh+':'+width+':'+name;
        if(home)references.set(id,value);
        else if(references.get(id)!==value)errors.add(key+' '+name+' differs from home: '+value+' vs '+references.get(id));
      }
      try{await interactions(p,key,width,home)}catch(e){errors.add(key+' '+e.message.slice(0,140))}
    }
    console.log('Checked',r,widths);
  }finally{await p.close()}
}


// Compare published or staged routes to localhost without recording screenshots.
async function compareRelease(remote) {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  const queue = [...routes];
  async function inspect(page,base,r) {
    const response = await page.goto(encodeURI(base+r),{waitUntil:'domcontentloaded'});
    if(response.status()!==200 || response.request().redirectedFrom()) throw Error(base+r+' unexpected status or redirect');
    await waitForSiteEffects(page);
    const hashes = fingerprint(await response.text());
    check(hashes.categories===baseline[r].categories,base+r+' category markup changed');
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('main img:not(.home-reviews *)')].map(img=>{
        img.loading='eager';
        return img.decode().catch(()=>{});
      }));
    });
    await checkReviewCoverage(page,r);
    const data = await page.evaluate(()=>{
      const main=document.querySelector('main').cloneNode(true);
      const reviews=main.querySelector('.home-reviews');
      const profile=reviews?.querySelector('.google-score');
      const cards=reviews?.querySelectorAll('.google-track blockquote');
      const reviewers=reviews?.matches('.furniture-reviews') ?
        [...cards].map(card=>[card.querySelector('.google-person strong')?.textContent,card.querySelector('time')?.dateTime,card.querySelector('.google-text')?.textContent]) : [];
      main.querySelectorAll('script,style,.home-reviews').forEach(e=>e.remove());
      return {
        categories:main.querySelectorAll('.kind-grid details').length,
        sofaLocations:!!main.querySelector(`#service-areas a[href="${location.pathname.startsWith("/zh/")?"/zh/服務地區/":"/locations/"}"]`),
        headings:[...main.querySelectorAll('h2,h3')].map(e=>e.textContent.trim()),
        body:main.textContent.replace(/\s+/g,''),
        footer:document.querySelector('footer')?.textContent.replace(/\s+/g,''),
        score:profile?.querySelector('strong')?.textContent,
        stars:profile?.querySelectorAll('.review-stars > span').length,
        count:profile?.querySelector('.google-count')?.textContent,
        profile:profile?.getAttribute('href'),reviewers,
        broken:[...document.querySelectorAll('main img:not(.home-reviews *)')].filter(e=>!e.naturalWidth).map(e=>e.src)
      };
    });
    check(data.categories===categoryCount(r) && !data.broken.length,base+r+' category count or broken images '+data.broken);
    if(['/bicycle-removal/','/carpet-removal/','/outdoor-furniture-removal/','/piano-removal/'].some(path=>r===path||r===pairs[path])){
      check(!/LammaIsland|南丫島/.test(data.body)&&/parkingandDiscoveryBayvehicleentryfeesareextra,atcostagainstreceipts|泊車費及愉景灣車輛入閘費另計，按收據實報實銷/.test(data.body),base+r+' incorrect fee disclosure');
    }
    if(r==='/sofa-removal/'||r===pairs['/sofa-removal/'])check(data.sofaLocations,base+r+' sofa locations link missing');
    const layout={};
    for(const width of [320,390,768,1086,1236,1440,1584,1920]){
      await page.setViewportSize({width,height:850});
      layout[width]=await page.evaluate(()=>{
        const rect=e=>e?.getBoundingClientRect();
        const gap=selector=>{
          const e=document.querySelector(selector);
          return e?.nextElementSibling ? Math.round(rect(e.nextElementSibling).top-rect(e).bottom) : null;
        };
        const blocks=[...document.querySelectorAll('main h2,main p,main li,footer li')].filter(e=>!e.closest('.home-reviews,.kind-grid')&&e.offsetHeight);
        return {overflow:document.documentElement.scrollWidth>innerWidth,
          commercial:gap('.mattress-bulk p'),quotation:gap('#quote-checklist ul'),
          blocks:blocks.map(e=>{
            const s=getComputedStyle(e);
            return [Math.round(rect(e).left),Math.round(rect(e).width),s.fontSize,s.lineHeight,s.marginTop,s.marginBottom,s.textWrap];
          })};
      });
      check(!layout[width].overflow,base+r+' overflow '+width);
    }
    return {...hashes,...data,...layout};
  }
  try {
    await Promise.all(Array.from({length:3},async()=>{
      const pages=await Promise.all([origin,remote].map(async base=>{
        const p=await browser.newPage({reducedMotion:'reduce'});
        await p.route('**/*',route=>{
          const url=new URL(route.request().url());
          return [base,'https://speedy-move.com'].includes(url.origin) && route.request().resourceType()!=='media' ? route.continue() : route.abort();
        });
        return p;
      }));
      while(queue.length){
        const r=queue.shift();
        try{
          const [local,live]=await Promise.all(pages.map((page,i)=>inspect(page,i?remote:origin,r)));
          const diff=[...new Set([...Object.keys(local),...Object.keys(live)])].filter(k=>JSON.stringify(local[k])!==JSON.stringify(live[k]));
          check(!diff.length,r+' differences '+diff.join(', '));
          console.log(r,diff.length?diff:'matched');
        }catch(err){errors.add(r+' '+err.message)}
      }
    }));
  }finally{await browser.close()}
  for(const error of errors)console.error('FAIL',error);
  console.log(routes.length,'routes compared;',errors.size,'failures');
  if(errors.size)process.exitCode=1;
}

const inventory=withApprovedChanges(require('./preservation-reference.json'));
const disposalKeys=()=>Object.keys(pairs).filter(r=>/^\/[a-z][^/]*-(removal|disposal|recycling)\/$/.test(r));
// AI-3 independent service graph contract. Continue checking the separately
// rendered parent breadcrumb against the immutable historical fingerprint.
function checkDisposalGraph(main,r){
  const page=require('../content/pages.json').find(p=>p.path===r);
  const zh=page.language==='zh', root='https://speedy-move.com/';
  const url=new URL(r,root).href, name=page.title.replaceAll("&amp;", "&");
  const furniture=(zh?pairs[r]:r)==='/furniture-disposal/';
  const expected=[{'@type':'WebPage','@id':url+'#page',url,name,inLanguage:page.language+'-HK',
    isPartOf:{'@id':root+'#website'},mainEntity:{'@id':url+'#service'}}];
  if(!page.parentPath) expected.push({'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:zh?'首頁':'Home',item:zh?new URL('/zh/首頁/',root).href:root},
    {'@type':'ListItem',position:2,name,item:url}
  ]});
  expected.push({'@type':'Service','@id':url+'#service',
    name:furniture?(zh?'棄置傢俬服務':'Furniture Disposal in Hong Kong'):name,
    url,serviceType:name,provider:require('./check-business-schema.cjs').expectedBusiness,
    areaServed:{'@type':'AdministrativeArea',name:'Hong Kong'}});
  const scripts=main.querySelectorAll('script[type="application/ld+json"]');
  const current=JSON.parse(scripts[0]?.rawText||'null');
  check(require('node:util').isDeepStrictEqual(current,{'@context':'https://schema.org','@graph':expected}),r+' AI service graph');
  const remaining=scripts.slice(1).map(x=>x.text);
  if(furniture) check(remaining.length===0,r+' unexpected duplicate furniture schema');
  return remaining;
}
function snapshot(html,r){
  const doc=parse(html), main=doc.querySelector('main');
  if(!main?.querySelector('h2'))throw Error('Missing service content');
  const digest=value=>createHash('sha256').update(value).digest('hex');
  const schema=digest(checkDisposalGraph(main,r).join('\n'));
  if(r==='/trash-removal/' || r===pairs['/trash-removal/']){
    // Check the approved addition separately, then compare every prior line
    // with the immutable pre-3I inventory.
    const terms=main.querySelectorAll('#junk-pricing .quote-terms > p[data-booking-deposit]');
    const expected=r.startsWith('/zh/') ? "預約時須支付50%訂金，清走物品後支付餘下50%。如取消預約，訂金概不退還。" : "A 50% deposit confirms your booking. Pay the remaining 50% after collection. If you cancel, the deposit is non-refundable.";
    check(terms.length===1 && terms[0].text===expected,r+' deposit, balance or cancellation policy');
    if(terms.length===1 && terms[0].text===expected) terms[0].remove();
  }
  main.querySelectorAll('script,style,.home-reviews,.kind-grid,.clearance-page .hero-rating').forEach(x=>x.remove());
  const clean=x=>x.text.replace(/\s+/g,' ').trim();
  return {...fingerprint(html),schema,headings:main.querySelectorAll('h2').map(clean),
    answers:digest(main.querySelectorAll('details').map(clean).join('\n')),copy:digest(clean(main))};
}
// 15D-AI-5C-6AK. Editorial prompts only. Never fail a release on tone.
function reviewBrandVoice(html,r){
  const root=parse(html).querySelector('main');
  if(!root)return;
  const seen=new Set();
  for(const el of root.querySelectorAll('p,li,summary,h2,h3')){
    if(el.querySelector('p,li,summary') || el.closest('blockquote, [data-shared="reviews"], .reviews, .review-card, nav'))continue;
    const copy=el.text.replace(/\s+/g,' ').trim();
    const formal=copy.match(/\b(?:upon confirmation|prior to collection|subject to individual assessment|commercial quotation requirements|additional charges may apply|residential premises)\b|本公司|客戶須提供|須另行評估|視乎實際情況而定|可安排相關服務|進行清運工作/i);
    if(formal)notes.add(r+' editorial review, formal wording: '+formal[0]);
    for(const line of copy.split(/(?<=[.!?])\s+|[。！？]/)){
      const n=(line.match(/[\u3400-\u9fff]/g)||[]).length;
      const words=line.trim().split(/\s+/).length;
      if(n>65 || words>40)notes.add(r+' editorial review, long sentence: '+line.slice(0,75));
      if(n<24 && words<16)continue;
      if(seen.has(line))notes.add(r+' editorial review, repeated sentence: '+line.slice(0,75));
      seen.add(line);
    }
  }
}
function preserve(html,r){
  reviewBrandVoice(html,r);
  const zh=r.startsWith('/zh/');
  const target=zh?pairs['/appliance-removal/']:'/appliance-removal/';
  const links=parse(html).querySelectorAll('footer a').filter(a=>decodeURI(a.getAttribute('href')||'')===target);
  check(links.length===1 && links[0].text.trim()===(zh?'棄置電器':'Appliance Removal'),r+' localised appliance footer link');
  const questions=parse(html).querySelectorAll('main [data-shared="faq"] details, main .service-faq details');
  const root=parse(html).querySelector('main');
  check(questions.length>=4 && questions.length===localFaqCounts[zh?pairs[r]:r],r+' approved service FAQ count');
  check(questions.at(-1)?.parentNode.querySelectorAll('a').some(a=>decodeURI(a.getAttribute('href')||'')===(zh?pairs['/faq/']:'/faq/')),r+' localised main FAQ link');
  for(const q of questions){
    const title=q.querySelector('summary')?.text.trim();
    check(title && q.text.trim().length>title.length && !/when and how do i pay|何時付款|can i include other items|只清走一件也可以嗎|會收購或免費回收嗎|想捐贈物品|可以一併清走其他物品|can i book collection for one item/i.test(title),r+' empty or shared question '+title);
  }
  const service=zh?pairs[r]:r;
  if(service==='/tire-recycling/'){
    const copy=questions.map(q=>q.text.replace(/\s+/g,' ')).join(' ');
    for(const rule of [/removed from the rims before collection|上門前安排將輪胎與輪圈分開/,/garages and car parks|車房或停車場/,/permission and suitable access|獲准進入並確認車輛可以到達/])
      check(rule.test(copy),r+' tyre collection condition '+rule);
  }
  if(outdoorKeys.includes(service)){
    const expected=localFaqCounts[service];
    const titles=questions.map(q=>q.querySelector('summary')?.text.trim());
    check(questions.length===expected && new Set(titles).size===expected && titles.every(Boolean),r+' FAQ count and unique questions');
    const answers=questions.map(q=>q.querySelector('.faq-a')?.text.trim()||'');
    check(answers.every(Boolean),r+' FAQ answer missing');
    const faqText=answers.join(' ');
    if(service==='/trash-removal/'){
      const body=parse(html).querySelector('main');
      check(/Chinese New Year|農曆新年/.test(body.querySelector('.quote-terms')?.text),r+' holiday rates beside pricing');
      check(/24 hours|24 小時/.test(body.querySelector('#quote-checklist')?.text),r+' 24-hour enquiries near quote action');
      check(!/missed|weekly|錯過|每星期/i.test(titles.join(' ')),r+' avoid routine refuse pickup intent');
      for(const re of [/HK\$980/,/batteries|電池/i,/chemical|化學/i,/stairs|樓梯/i,/renovation waste|裝修廢料/i])check(re.test(root.text),r+' household guidance missing '+re);
    }
    if(service==='/bbq-grill-disposal/')for(const re of [/HK\$980/,/dismantling alone|單獨拆卸/,/rusty|生鏽/i,/charity|慈善機構/i])check(re.test(root.text),r+' BBQ FAQ missing '+re);
    if(service==='/yard-waste-removal/')for(const re of [/roadside|路旁/,/paint containers|油漆桶/,/rooted|樹根/,/volume|體積/,/registration|登記/,/treated wood|經處理/])check(re.test(faqText),r+' garden FAQ missing '+re);
  }
  const ref=inventory[r];
  if(!ref){check(false,r+' missing preservation reference');return}
  const now=snapshot(html,r);
  // The original Furniture provider script was replaced in full by the
  // graph verified above. No other service lost an original script.
  const replaced=(zh?pairs[r]:r)==='/furniture-disposal/';
  for(const field of Object.keys(now))check(JSON.stringify(now[field])===JSON.stringify(field==='schema' && replaced ? createHash('sha256').update('').digest('hex') : ref[field]),r+' review content change in '+field);
  const main=parse(html).querySelector('main');
  check(main.querySelectorAll('.kind-grid details').length===categoryCount(r),r+' category count');
  main.querySelectorAll('script,style,.home-reviews,.kind-grid').forEach(x=>x.remove());
  const body=main.text.replace(/\s+/g,' ');
  for(const h of now.headings)if(/^(清運常見問題|舊機回收與捐贈|可上門清走的機種|Types we collect|Collection steps|FAQs)$/i.test(h))notes.add(r+' review generic heading '+h);
  const risk=body.match(/environmental (?:fee|charge)|環保處理費|per flight|每段樓梯另加|guaranteed? (?:arrival|same.day|no damage)|damage.free|保證.{0,10}(?:上門|損壞)/i);
  if(risk)notes.add(r+' verify fee or guarantee wording: '+risk[0]);
}
// Phase 13T-2. Both languages use the same approved number of local questions.
const localFaqCounts = {
  "/air-conditioner-removal/": 5,
  "/appliance-removal/": 9,
  "/bbq-grill-disposal/": 5,
  "/bed-removal/": 4,
  "/bicycle-removal/": 5,
  "/carpet-removal/": 5,
  "/computer-recycling/": 6,
  "/dishwasher-removal/": 6,
  "/electronic-waste-disposal/": 5,
  "/exercise-equipment-removal/": 7,
  "/furniture-disposal/": 9,
  "/glass-removal/": 5,
  "/hot-tub-removal/": 7,
  "/junk-removal/": 8,
  "/massage-chair-disposal/": 6,
  "/mattress-disposal/": 5,
  "/microwave-disposal/": 5,
  "/outdoor-furniture-removal/": 5,
  "/oven-removal/": 5,
  "/piano-removal/": 5,
  "/pool-table-removal/": 5,
  "/printer-recycling/": 5,
  "/refrigerator-removal/": 9,
  "/renovation-waste-disposal/": 5,
  "/scrap-metal-disposal/": 7,
  "/sofa-removal/": 4,
  "/table-desk-removal/": 5,
  "/television-removal/": 5,
  "/tire-recycling/": 5,
  "/trampoline-playset-removal/": 5,
  "/trash-removal/": 5,
  "/treadmill-removal/": 5,
  "/wardrobe-removal/": 4,
  "/washer-dryer-removal/": 6,
  "/yard-waste-removal/": 6
};
async function checkMainFaqs(){
  for(const r of ['/faq/',pairs['/faq/']]){
    const res=await fetch(origin+r,{redirect:'error'});
    const items=parse(await res.text()).querySelectorAll('main details');
    const copy=items.map(d=>d.text.replace(/\s+/g,' ')).join('\n');
    check(res.ok && items.length===18 && items.every(d=>d.text.trim().length>d.querySelector('summary').text.trim().length),r+' main FAQ completeness');
    const retained=r==='/faq/'?['Label items to keep','group small belongings','lift bookings','restricted hours','handover deadlines']:['貼上標籤','細件物品集中放好','預約升降機','搬運時段限制','交吉限期'];
    check(retained.every(term=>copy.includes(term)),r+' preparation and labelling advice');
    const timing=items.filter(d=>/^(When do I pay|何時付款)/.test(d.querySelector('summary').text));
    const payment=items.filter(d=>d.text.includes('PayMe'));
    check(payment.length===1 && timing.length===1 && (timing[0].text.match(/50%/g)||[]).length===2 &&
      ['4%','PayMe',...(r==='/faq/'?['cash','FPS','bank transfer','Alipay','Only credit card']:['現金','轉數快','銀行轉帳','支付寶','只有信用卡'])].every(x=>payment[0].text.includes(x)),r+' deposit, balance, methods and card-only surcharge');
    for(const rule of [/HK\$980/,/HK\$500/,/14 days|14 天/,/non-refundable|不予退還|概不退還|不會退還/,/full flat or office clearance|全屋或整個寫字樓清場/,/send you a video|傳送現場影片/,/resale value|轉售價/,/massage chairs and pool tables|按摩椅及桌球枱/,/Combining items|一併傳送/,/walk-up|唐樓/,/24 hours|24 小時/])
      check(rule.test(copy),r+' shared FAQ missing '+rule);
  }
}
async function auditPreservation(){
  await checkMainFaqs();
  const repeatedQuestions=new Set();
  check(disposalKeys().length===35 && Object.keys(localFaqCounts).length===35,'Expected 35 disposal pairs');
  const keys=disposalKeys(), queue=keys.flatMap(r=>[r,pairs[r]]);
  for(const r of Object.keys(inventory))check(queue.includes(r),r+' missing from route inventory');
  for(const r of keys)check(pairs[pairs[r]]===r,r+' missing reciprocal translation');
  await Promise.all(Array.from({length:3},async()=>{
    while(queue.length){
      const r=queue.shift();
      try{
        const res=await fetch(origin+r,{redirect:'error'});
        if(res.status!==200)throw Error('HTTP '+res.status);
        const html=await res.text();
        preserve(html,r);
        const doc=parse(html);
        checkDisposalSteps(doc,r);
        for(const item of doc.querySelectorAll('main [data-shared="faq"] summary, main .service-faq summary')){
          const title=item.text.trim().replace(/\s+/g,' ').replace('何時付款？可用哪些付款方式？','何時付款？有哪些付款方式？');
          check(!repeatedQuestions.has(title),r+' duplicate FAQ '+title);
          repeatedQuestions.add(title);
        }
        if(baseline[r])check(fingerprint(html).categories===baseline[r].categories,r+' changed categories');
      }catch(e){errors.add(r+' '+e.message)}
    }
  }));
  for(const msg of notes)console.warn('REVIEW',msg);
  check(repeatedQuestions.size===368,'Expected 368 distinct disposal FAQ titles');
  for(const msg of errors)console.error(msg);
  console.log(keys.length,'pairs;',errors.size,'failures;',notes.size,'manual reviews');
  if(errors.size)process.exitCode=1;
}

async function checkDiscoveryProcess(page,zh=false){
  const block=page.locator('main #furniture-collection-process');
  const expected=zh?[
    '傳送相片 用 WhatsApp 傳送要清走的物品相片或短片。',
    '免費報價 資料齊全後，我們通常可在 10 分鐘內報價。',
    '即日上門 視乎人手及車輛出入安排，最快可在 1 小時內上門。',
    '輕鬆等候 師傅會在抵達前 15 至 30 分鐘致電通知您。'
  ]:[
    'Send photos. WhatsApp us photos or a short video of the items you want removed.',
    'Get a free quote. We usually quote within 10 minutes once we have enough details.',
    'Same-day collection. Depending on availability and vehicle access, we can arrive in as little as 1 hour.',
    'Sit back and relax. We’ll call 15–30 minutes before we arrive.'
  ];
  check(await block.locator('h2').innerText()===(zh?'上門清走物品的流程':'How collection works'),'Discovery Bay process heading');
  const steps=block.locator('ol > li');
  check(await steps.count()===4,'Discovery Bay expected four steps');
  for(const [i,text] of expected.entries()){
    const item=steps.nth(i);
    const copy=await item.evaluate(el=>{
      const clone=el.cloneNode(true);
      clone.querySelector('.quote-jump')?.remove();
      return clone.textContent.replace(/\s+/g,' ').trim();
    });
    check(copy===text,'Discovery Bay wording or policy in step '+(i+1));
    const bold=await item.locator('strong').allInnerTexts();
    const timing=(zh?[null,'10 分鐘','1 小時',null]:[null,'10 minutes','1 hour',null])[i];
    check(bold[0]===(zh?text.split(' ')[0]:text.split('. ')[0]+'.') && (!timing || bold[1]===timing),'Discovery Bay emphasis in step '+(i+1));
  }
  const link=steps.last().locator('.quote-jump a[href="#quote-checklist"]');
  check(await link.isVisible() && await link.innerText()===(zh?'查詢報價需要哪些資料？→':'What to send for a quote →') && await page.locator('#quote-checklist').count()===1,'Discovery Bay quote jump');
}

async function auditDiscoveryBay(browser){
  for(const zh of [false,true]){
    const pricingRoute=zh?pairs['/pricing/']:'/pricing/';
    const res=await fetch(origin+pricingRoute,{redirect:'manual'});
    check(res.status===200,pricingRoute+' pricing unavailable');
    const text=parse(await res.text()).querySelector('main').structuredText;
    const exclusion=zh?'我們不接收廚餘、剩菜、過期食品或危險物品。':'We don’t collect food waste, leftovers, expired groceries or hazardous materials.';
    check(text.includes(exclusion),pricingRoute+' missing food and hazardous waste exclusion');
    check(!/food waste|leftovers|expired groceries|廚餘|剩菜|過期食品/i.test(text.replaceAll(exclusion,'')),pricingRoute+' review additional food waste claims');
    await auditDiscoveryLanguage(browser,zh);
  }
}

async function auditDiscoveryLanguage(browser,zh){
  const local=path=>zh && path.startsWith('/')?pairs[path]:path;
  const route=local('/locations/discovery-bay/');
  const faqHref=local('/faq/');
  const page=await browser.newPage(), reference=await browser.newPage();
  try{
    const [res]=await Promise.all([page,reference].map((p,i)=>p.goto(origin+(i?local('/furniture-disposal/'):route),{waitUntil:'domcontentloaded'})));
    await Promise.all([page,reference].map(waitForSiteEffects));
    check(res.status()===200 && decodeURI(page.url())===origin+route,route+' HTTP or redirect');
    check(await page.locator('.kind-grid').count()===0,route+' unexpected Discovery Bay grid');
    await checkDiscoveryProcess(page,zh);
    await checkReviewCoverage(page,route);
    const main=page.locator('main');
    const heading=main.locator('h1');
    const expectedH1=zh?'愉景灣清理垃圾及棄置傢俬服務':'Junk Removal and Furniture Disposal in Discovery Bay';
    check(await heading.count()===1 && (await heading.innerText()).replace(/\s+/g,zh?'':' ')===expectedH1,route+' H1 must identify both services and Discovery Bay');
    const title=await page.title();
    const description=await page.locator('meta[name="description"]').getAttribute('content');
    for(const term of zh?['愉景灣','清理垃圾','棄置傢俬']:['discovery bay','junk removal','furniture disposal']){
      check([title,description].every(value=>value?.toLowerCase().includes(term)),route+' missing SEO term '+term);
    }
    check(await main.locator('.db-reading h2').innerText()===(zh?'愉景灣清理垃圾常見問題':'Discovery Bay junk removal FAQs'),route+' local FAQ heading');
    const names=await main.locator('.google-person strong').allTextContents();
    check(names.length===3 && new Set(names).size===3,route+' expected three distinct reviewers');
    const order=['.db-hero','.db-book','#furniture-quote','.home-reviews','.db-guide','.db-cases','.db-reading','#furniture-guides','#quote-checklist','[data-shared="contact-info"]'];
    check(await main.evaluate((root,selectors)=>{
      const nodes=selectors.map(s=>root.querySelector(s));
      return nodes.every((n,i)=>n && (!i || nodes[i-1].compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING));
    },order),route+' missing or out-of-order section');
    for(const [selector,count] of Object.entries({'.db-book li':4,'.db-reading details':5,'.kind-grid details':0,'.db-cases article':4,'#furniture-guides .blog-card':zh?2:3,'#furniture-quote .stacked-options li':4})){
      check(await main.locator(selector).count()===count,route+' unexpected count '+selector);
    }
    const expected=[
      ['Full flat clearance','/furniture-disposal/whole-flat.webp','/moving/'],
      ['Furniture disposal','/locations/yau-tsim-mong/clearance.webp','/furniture-disposal/','/sofa-removal/','/mattress-disposal/'],
      ['Outdoor furniture and garden waste','/outdoor-furniture/garden-dining.webp','/outdoor-furniture-removal/','/yard-waste-removal/'],
      ['Packing material disposal','/locations/discovery-bay/packing.webp','#quote-checklist']
    ];
    for(const [i,[title,photo,...links]] of expected.entries()){
      const card=main.locator('.db-cases article').nth(i);
      check(await card.locator('h3').textContent()===(zh?['全屋清場','傢俬棄置','戶外傢俬及園藝廢物','包裝物料清運'][i]:title) && await card.locator('img').getAttribute('src')===photo,route+' check subject and photo for '+title);
      for(const link of links)check(await card.locator('a[href="'+local(link)+'"]').count()>0,route+' missing '+link);
    }
    const photos=await main.locator('.db-cases img,#furniture-guides img').evaluateAll(async imgs=>{
      await Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}));
      return imgs.map(img=>img.getAttribute('src'));
    });
    check(new Set(photos).size===(zh?6:7),route+' missing or duplicate card images');
    check(await main.locator('.db-guide > h2 + .db-cases').count()===1,route+' collection cards must directly follow their heading');
    check(await main.locator('#quote-checklist li').filter({hasText:zh?/蟲害/:/pest/i}).count()===1,route+' missing pest disclosure in checklist');
    check(await main.locator('#furniture-quote .quote-terms a[href="'+local('/renovation-waste-disposal/')+'"]').isVisible() &&
      (zh?/裝修廢料另行報價/:/quote renovation waste separately/i).test(await main.locator('#furniture-quote .quote-terms').innerText()),route+' missing separate renovation quote');
    for(const href of ['/junk-removal/','/appliance-removal/']){
      check(await main.locator('a[href="'+local(href)+'"]').count()>0,route+' missing category link '+href);
    }
    check(await page.locator('footer a[href="'+local('/junk-removal/')+'"]').count()>0,route+' missing Junk Removal footer link');
    const faqButton=main.locator('.db-reading > details:last-of-type + .cta:last-child > a[href="'+faqHref+'"]');
    check(await faqButton.isVisible() && await faqButton.innerText()===(zh?'更多常見問題':'More FAQs'),route+' FAQ must end with More FAQs immediately after the last question');
    const pricingText=await main.locator('#furniture-quote').innerText();
    check(!/4\s*%|credit card surcharge|信用卡附加費/i.test(pricingText),route+' keep credit card surcharge out of pricing');
    check((zh?/車輛入閘費及泊車費另計，按收據實報實銷/:/vehicle entry and parking at cost against receipts/i).test(pricingText.replace(/\s+/g,' ')),route+' missing vehicle entry and parking disclosure');
    check(await main.locator('.db-guide .service-split a[href="'+local('/locations/')+'#islands-district"]').isVisible(),route+' Islands District link belongs with access guidance');
    function pricing(faqHref){
      const section=document.querySelector('#furniture-quote');
      const rect=s=>section.querySelector(s).getBoundingClientRect();
      const img=rect('.quote-photo'),intro=rect('.quote-intro'),title=rect('h2'),list=rect('.quote-photo + div h3'),terms=rect('.quote-terms'),actions=rect('.quote-actions');
      const faq=document.querySelector('.db-reading,#furniture-faq');
      const last=faq.querySelector('details:last-of-type').getBoundingClientRect();
      const more=faq.querySelector('a[href="'+faqHref+'"]').getBoundingClientRect();
      const next=document.querySelector('#furniture-items h2, #furniture-guides h2').getBoundingClientRect();
      const buttons=Array.from(section.querySelectorAll('.quote-actions a'));
      return {
        faqOffset:(more.left+more.right-last.left-last.right)/2,
        faqSpacing:[more.top-last.bottom,more.height,next.top-more.bottom],
        layout:[section.offsetWidth,title.width,getComputedStyle(section.querySelector('h2')).textAlign,img.left,img.width,intro.left,intro.width,list.left,
          img.right<=intro.left, intro.bottom<=img.top+1 && img.bottom<=list.top+1, terms.bottom<=actions.top+1],
        buttons:buttons.map(a=>[a.offsetHeight,getComputedStyle(a).backgroundColor,getComputedStyle(a).color]),
        width:document.documentElement.scrollWidth
      };
    }
    for(const width of [320,360,390,768,1024,1440]){
      const [actual,ref]=await Promise.all([page,reference].map(async p=>{
        await p.setViewportSize({width,height:900});
        await p.evaluate(()=>document.fonts.ready);
        return p.evaluate(pricing,faqHref);
      }));
      const key=route+' '+width;
      const hero=await main.locator('.db-hero').evaluate(el=>{
        const h=el.querySelector('h1'),box=el.getBoundingClientRect();
        const rects=[h,el.querySelector('p:not(.cta)'),el.querySelector('.cta a')].map(node=>node.getBoundingClientRect());
        return {
          lines:Math.round(rects[0].height/parseFloat(getComputedStyle(h).lineHeight)),
          fits:rects.every((b,i)=>b.width>0 && b.height>0 && b.left>=box.left && b.right<=box.right &&
            b.top>=(i?rects[i-1].bottom:box.top) && b.bottom<=box.bottom)
        };
      });
      check(hero.fits && hero.lines===(zh?2:3),key+' hero wrapping or clearance');
      check(actual.width<=width,key+' horizontal overflow');
      check(Math.abs(actual.faqOffset)<1,key+' More FAQs button off centre');
      // Discovery Bay retains the filled button's 12px top margin above the shared text-link spacing.
      check(actual.faqSpacing.every((v,i)=>Math.abs(v-ref.faqSpacing[i]-(i===0?12:0))<1),key+' FAQ action spacing or height');
      check(JSON.stringify(actual.layout)===JSON.stringify(ref.layout),key+' pricing geometry differs from Furniture Disposal');
      check(actual.buttons.length===2 && JSON.stringify(actual.buttons)===JSON.stringify(ref.buttons),key+' pricing actions differ');
      for(const href of [local('/pricing/')+'#pricing-inclusions','https://wa.me/85298477838'])check(await main.locator('#furniture-quote .quote-actions a[href="'+href+'"]').isVisible(),key+' missing action '+href);
      for(const sel of ['.db-book','#furniture-quote','.db-cases','#furniture-guides .blog-grid','#quote-checklist']){
        const box=await main.locator(sel).boundingBox();
        check(box && Math.abs(box.width-Math.min(width-32,1088))<1 && Math.abs(box.x*2+box.width-width)<1,key+' alignment '+sel);
      }
    }
    console.log(route,'and pricing policy checked at 320, 360, 390, 768, 1024 and 1440px');
  }finally{await Promise.all([page.close(),reference.close()])}
}

async function auditMenus(browser){
  const specialists=['glass-removal','hot-tub-removal','renovation-waste-disposal','scrap-metal-disposal'];
  for(const route of routes.slice(0,2)){
    const local=r=>route.startsWith('/zh/')?pairs[r]:r;
    const page=await browser.newPage();
    page.setDefaultTimeout(8000);
    try{
      for(const width of [1440,1024,768,390,320]){
        const key=route+' menu '+width;
        await page.setViewportSize({width,height:800});
        await page.goto(origin+route,{waitUntil:'domcontentloaded'});
        // The header sets this inline value in its mount effect, after binding events.
        await page.waitForFunction(()=>document.documentElement.style.getPropertyValue('--scrollbar-half') !== '');
        const desktop=width>=1024;
        if(desktop)await page.locator('.desktop-services > button').hover();
        else {
          await page.locator('button[aria-label="Open menu"],button[aria-label="開啟選單"]').click();
          await page.locator('.site-nav button[aria-expanded="true"]:visible').first().waitFor();
        }
        const groups=page.locator(desktop?'.service-group':'.touch-group');
        const found=new Set();
        for(let i=0;i<4;i++){
          const group=groups.nth(i);
          if(desktop)await group.locator('.service-heading').focus();
          else if(!await group.locator('.touch-panel').isVisible())await group.locator('button').click();
          const cards=group.locator('.service-cards');
          await cards.waitFor();
          await cards.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
          const items=await cards.locator('a').evaluateAll(as=>as.map(a=>({
            path:decodeURI(a.pathname+a.hash),label:a.textContent.trim(),photo:!!a.querySelector('img')?.naturalWidth,
            fits:a.scrollWidth<=a.clientWidth+1 && a.getBoundingClientRect().right<=innerWidth+1
          })));
          for(const item of items){
            found.add(item.path);
            check(item.label && item.photo && item.fits,key+' invalid card '+item.path);
          }
          found.add(decodeURI(await group.locator('.service-all').getAttribute('href')));
          if(i===3){
            const moving=route.startsWith('/zh/')?['/zh/住宅搬屋/','/zh/辦公室搬遷/','/zh/倉庫搬運/','/zh/搬別墅村屋/']:['/moving/residential-moving/','/moving/office-relocation/','/moving/warehouse-moving/','/moving/village-house-moving/'];
            check(items.length===4 && moving.every((href,j)=>items[j].path===href),key+' moving cards '+items.map(x=>x.path));
          }
          if(i===0){
            check(items.length===12 && new Set(items.map(x=>x.path)).size===12 && !items.some(x=>/tire-recycling|棄置車胎/.test(x.path)),key+' expected 12 distinct Junk Removal cards without tyres');
            for(const slug of specialists)check(items.some(x=>x.path===local('/'+slug+'/')),key+' missing '+slug);
            if(desktop){
              const size=await page.locator('.service-mega').evaluate(e=>[e.clientHeight,e.scrollHeight,e.scrollWidth-e.clientWidth]);
              check(size[1]<=size[0]+1 && size[2]<=1,key+' overflow '+size);
            }
            await group.locator('.service-all').click({trial:true});
          }
        }
        for(const r of disposalKeys())check(found.has(local(r)),key+' missing '+local(r));
        console.log(key,found.size,'destinations');
      }
    }finally{await page.close()}
  }
}

async function checkMovingActions(page,route,count,expectedLinks){
  await page.setViewportSize({width:1280,height:850});
  await page.evaluate(()=>document.fonts.ready);
  const pricing=page.locator('main .mv-inclusions > summary');
  check(await pricing.count()===count,route+' Moving pricing disclosure count');
  const ink='rgb(30, 25, 18)', orange='rgb(173, 80, 0)', sand='rgb(247, 244, 237)';
  const colours=el=>el.evaluate(x=>[getComputedStyle(x).color,getComputedStyle(x,'::after').borderRightColor,getComputedStyle(x).backgroundColor]);
  await page.mouse.move(0,0);
  for(const header of await pricing.all()){
    const label=route+' '+await header.innerText();
    const settle=()=>header.evaluate(async el=>{
      getComputedStyle(el).color;
      await Promise.allSettled(el.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished));
    });
    await settle();
    const closed=await colours(header);
    check(closed[0]===ink && closed[1]===ink && closed[2]!==sand,label+' closed text/chevron/background '+JSON.stringify(closed));
    await header.hover();
    await settle();
    const hover=await colours(header);
    check(hover[0]===orange && hover[1]===orange && hover[2]===sand,label+' hover text/chevron/background '+JSON.stringify(hover));
    await page.mouse.move(0,0);
    await header.press('Enter');
    await settle();
    const open=await colours(header);
    check(open[0]===orange && open[1]===orange && open[2]!==sand &&
      await header.evaluate(x=>x.parentElement.open && getComputedStyle(x).outlineStyle!=='none'),label+' open/focus');
    await header.press('Space');
  }
  const actions=page.locator('main .mv-action-links a');
  const actual=await actions.evaluateAll(as=>as.map(a=>[a.innerText,decodeURI(a.getAttribute('href'))]));
  if(actual.length!==expectedLinks.length){
    const found=await page.locator('main a[href]').evaluateAll((as,urls)=>as
      .filter(a=>urls.includes(decodeURI(a.getAttribute('href'))))
      .map(a=>[a.innerText,decodeURI(a.getAttribute('href'))]),expectedLinks);
    check(false,route+' standalone actions expected '+JSON.stringify(expectedLinks)+' grouped '+JSON.stringify(actual)+' matching page links '+JSON.stringify(found));
  }
  for(const [i,a] of (await actions.all()).entries()){
    check(decodeURI(await a.getAttribute('href'))===expectedLinks[i] && await a.isVisible() && /^[^→]+ →$/.test(await a.innerText()),route+' expected visible action with one arrow for '+expectedLinks[i]+' got '+JSON.stringify(actual[i]));
    await a.hover();
    await page.waitForTimeout(240);
    check(await a.evaluate(x=>getComputedStyle(x).color==='rgb(251, 186, 37)' &&
      x.lastElementChild && getComputedStyle(x.lastElementChild).color===getComputedStyle(x).color &&
      getComputedStyle(x).textDecorationLine==='none'),route+' yellow action and arrow');
  }
  await page.mouse.move(0,0);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
}

async function auditMoving(browser) {
  const page = await browser.newPage();
  const specialists = ['/moving/warehouse-moving/','/moving/village-house-moving/'];
  const residentialRoute = '/moving/residential-moving/';
  const officeRoute = '/moving/office-relocation/';
  try {
    const sitemap=decodeURI(await (await page.request.get(origin+'/sitemap.xml')).text());
    for(const url of [officeRoute,pairs[officeRoute],residentialRoute,pairs[residentialRoute],...specialists.flatMap(r=>[r,pairs[r]])]){
      check(sitemap.includes('<loc>https://speedy-move.com'+url+'</loc>'),url+' missing from sitemap');
    }
    for(const guide of ['/the-top-10-office-movers-in-hong-kong/']){
      const res=await page.request.get(origin+guide,{maxRedirects:0});
      check(res.status()===200 && parse(await res.text()).querySelector('main a[href="'+officeRoute+'"]'),guide+' missing office link');
    }
    for(const guide of ['/essential-relocation-checklist-in-hong-kong/']){
      const res=await page.request.get(origin+guide,{maxRedirects:0});
      check(res.status()===200 && parse(await res.text()).querySelector('main a[href="'+residentialRoute+'"]'),guide+' missing residential link');
    }
    for (const en of ["/moving/", officeRoute,residentialRoute,...specialists]) for (const zh of [false,true]) {
      const warehouse=en===specialists[0], village=en===specialists[1];
      const zhRoute = pairs[en], office = en === officeRoute, residential = village || en === residentialRoute, parentPage = en === "/moving/";
      const route = zh ? zhRoute : en;
      if (parentPage) {
        const old = zh ? '/zh/搬屋流程/' : '/moving-process/';
        const redirect = await page.request.get(origin+old,{maxRedirects:0});
        const destination = new URL(redirect.headers().location || '/',origin);
        check(redirect.status()===301 && decodeURI(destination.href)===origin+route,old+' moving redirect');
      }
      const response = await page.goto(origin+route,{waitUntil:'domcontentloaded'});
      check(response?.status()===200 && decodeURI(page.url())===origin+route,route+' direct route');
      await checkMovingActions(page,route,parentPage?4:office||warehouse?2:3,
        parentPage?['/furniture-disposal/','/donation/','/piano-removal/'].map(k=>zh?pairs[k]:k):[]);
      if(parentPage)for(const key of specialists)check(await page.locator('main a.mv-details[href="'+(zh?pairs[key]:key)+'"]').count()===1,route+' missing card '+key);
      if(parentPage)check(await page.locator('main a.mv-details[href="'+(zh?pairs[residentialRoute]:residentialRoute)+'"]').count()===1,route+' residential service card');
      if(parentPage)check(await page.locator('main a.mv-details[href="'+(zh?pairs[officeRoute]:officeRoute)+'"]').count()===1,route+' office service card');
      const failures = await page.evaluate(({zh,route,other,office,residential,warehouse,village})=>{
        const issues = [], requireOk = (value,label)=>{if(!value)issues.push(label)};
        const main = document.querySelector('main');
        const all = s=>Array.from(main.querySelectorAll(s));
        const copy = s=>main.querySelector(s)?.textContent.replace(/\s+/g,' ').trim() || '';
        const movingText=all(".moving-guide").map(el=>el.textContent).join(" ");
        if(office)requireOk(movingText.includes(zh?'清場和還原費用按實際工程另行報價':'quote clearance and reinstatement separately'),'separate office clearance quote');
        if(warehouse){
          const delivery=copy('.mv-delivery');
          for(const word of (zh?['倉庫','商舖','貨運代理','香港國際機場貨運站','清關','不提供跨境運輸']:['warehouses','shops','freight forwarders','airport cargo terminals','customs','don’t provide cross-border transport'])){
            requireOk(delivery.toLowerCase().includes(word),'local delivery scope '+word);
          }
        }
        if(route==='/zh/搬屋/'){
          const description=document.querySelector('meta[name="description"]')?.content||'';
          requireOk(['住宅搬屋','辦公室搬遷','倉庫搬運','HK$980','WhatsApp'].every(w=>description.includes(w))&&!description.includes('即日'),'Chinese Moving description');
        }
        const canonical = 'https://speedy-move.com'+route;
        requireOk(decodeURI(document.querySelector('link[rel=canonical]')?.href||'')===canonical,'canonical');
        requireOk([...document.querySelectorAll('link[hreflang]')].some(x=>decodeURI(x.href)==='https://speedy-move.com'+other && x.hreflang.startsWith(zh?'en':'zh')),'language alternate');
        const services = [...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent)).flatMap(x=>x['@graph']||[x]).filter(x=>x['@type']==='Service');
        const service=services[0];
        requireOk(all('h1').length===1 && services.length===1 && service.name===copy('h1') && decodeURI(service.url)===canonical && service.provider?.['@type']==='LocalBusiness' && service.provider['@id']==='https://speedy-move.com/#business' && !service.aggregateRating,'Service schema or H1');
        for(const h of all('.moving-guide h2,.moving-guide h3,.mv-guides h2,.mv-guides h3')){
          const next = h.nextElementSibling;
          requireOk(h.textContent.trim() && next && !next.matches('h2,h3') && (next.textContent.trim() || next.querySelector('img')), 'empty heading '+h.textContent);
        }
        const price=copy('#moving-prices'), process=copy('#moving-process');
        const fourth=copy('#moving-process li:nth-child(4)');
        requireOk(fourth.includes(zh?'15 至 30 分鐘':'15–30 minutes') && !/50%|agreed rooms|指定房間/.test(fourth),'advance call only');
        requireOk(price.includes(zh?'餘下 50%':'remaining 50%') && copy('#moving-process li:nth-child(3)').includes(zh?'50% 訂金':'50% deposit'),'deposit and balance placement');
        if(office){
          const related=main.querySelector('.mv-guides');
          for(const target of (zh?['/zh/辦公室清拆/','/zh/倉庫搬運/']:['/office-demolition/','/moving/warehouse-moving/']))requireOk(related?.querySelector('a[href="'+target+'"]'),'office related link '+target);
        }
        if(warehouse)requireOk(all('h2').some(h=>h.textContent.includes(zh?'機械搬運':'machinery')),'machinery scope');
        if(village){
          const questions=all('.service-faq summary').map(x=>x.textContent).join(' ');
          for(const w of zh?['村口','天台','樓梯','泊得遠','多層']:['gate','rooftop','stairs','truck','floors'])requireOk(questions.includes(w),'village question '+w);
          requireOk(copy('#village-access').includes(zh?'按摩椅':'massage chair') && main.querySelector('a[href="'+(zh?'/zh/住宅搬屋/':'/moving/residential-moving/')+'"]'),'village scope');
        }
        if(warehouse || village){
          const sibling=warehouse?'/moving/office-relocation/':'/moving/residential-moving/';
          requireOk(main.querySelector('a[href="'+(zh?(warehouse?'/zh/辦公室搬遷/':'/zh/住宅搬屋/'):sibling)+'"]'),'related moving service');
          requireOk(all('.google-track blockquote').length===3 && all('.service-faq details').length===(village?5:6),'reviews and FAQs');
        }
        if(!zh && (warehouse || village)){
          const words=warehouse?['HK$4,000','HK$8,000','HK$20,000','basic packing','protective wrapping','moving boxes','extra charge','free site inspection','forklift','cranes','disconnection','customs','cross-border','public holiday','Rent the storage']:['gate','rooftop','nearest parking','no safe route'];
          const text=movingText;
          for(const w of [...words,'HK$980','remaining 50%','seven days','Discovery Bay'])requireOk(text.includes(w),'missing '+w);
          requireOk(main.querySelector('.service-breadcrumb a[href="/moving/"]') && main.querySelector('#moving-prices a[href="/pricing/"]') && main.querySelector('#moving-quote .service-actions a'),'moving links');
          requireOk(copy('#moving-process li:nth-child(3)').includes('50% deposit') && copy('#moving-process li:nth-child(4)').includes('15–30 minutes before arrival'),'moving timing');
        }
        if(zh && (warehouse || village)){
          const words=warehouse?['HK$4,000','HK$8,000','HK$20,000','基本包裝','保護物料','搬運紙箱','費用另計','免費上門視察','叉車','不提供吊車','拆線','清關','不提供跨境運輸','公眾假期','自行租用']:['村口','天台','最近可泊車','沒有安全通道'];
          for(const w of [...words,'HK$980','事先申報','餘下 50%','七日'])requireOk(movingText.includes(w),'missing '+w);
          requireOk(main.querySelector('.service-breadcrumb a[href="/zh/搬屋/"]') && main.querySelector('#moving-prices a[href="/zh/收費/"]') && main.querySelector('#moving-quote .service-actions a'),'moving links');
          requireOk(!/辦公時間|1.5噸|作業指揮員|複雜搬遷/.test(movingText) && copy('#moving-process li:nth-child(3)').includes('50% 訂金') && copy('#moving-process li:nth-child(4)').includes('致電通知您。'),'booking and scope');
        }
        if(residential){
          const household=copy('#moving-prices details');
          const parent=zh?'/zh/搬屋/':'/moving/';
          for(const cost of ['HK$980','HK$2,000','HK$4,000','HK$6,000'])requireOk(price.includes(cost),'household price '+cost);
          const counts=all('#moving-prices details tbody tr').map(row=>[...row.querySelectorAll('td')].map(x=>x.textContent.replace(/[個張件]/g,'')));
          const expected=[['15','30','40'],['1','2','3'],['1','1','1'],['8','8','8'],['—','1','3']];
          requireOk(JSON.stringify(counts)===JSON.stringify(expected),'household quantities');
          const mobile=all('.mv-packages article');
          requireOk(mobile.length===3 && mobile.every((card,i)=>[...card.querySelectorAll('dd')].map(x=>x.textContent.replace(/[個張件]/g,'')).join()===expected.map(row=>row[i]).join()),'mobile package quantities');
          requireOk(household.includes(zh?'只供參考':'examples') && household.includes(zh?'另購':'sold separately'),'indicative quantities and separate boxes');
          const words=zh?['免費簡單清掃','不包括專業清潔','不提供窗外','HK$200','封箱膠紙','額外搬運距離','七日','只接受 WhatsApp','不設上門報價','不另收加急費']:['basic sweep at no extra charge','Professional cleaning is excluded','do not hoist','HK$200','packing tape','extra carrying distance','seven days','WhatsApp only','quote remotely','no urgent booking surcharge'];
          if(!village)words.push(...(zh?['自行租用','除霜','拆線']:['Rent the unit','defrost','disconnected']));
          for(const word of words)requireOk(main.textContent.includes(word),'missing '+word);
          requireOk(!/辦公時間|business hours|office packages/i.test(movingText),'residential scope');
          requireOk(main.querySelector('#village-access') && main.querySelector('.service-breadcrumb a[href="'+parent+'"]') && main.querySelector('a[href="'+parent+'#moving-prices"]'),'residential navigation');
        } else if(office){
          const parent=zh?'/zh/搬屋/':'/moving/';
          const includes=(text,words)=>{for(const word of words)requireOk(text.includes(word),'missing '+word)};
          includes(price,['HK$980','HK$3,000','HK$6,000','HK$10,000',...(zh?
            ['只供參考','基本包裝','搬運紙箱','費用另計','事先申報','愉景灣']:
            ['quantities are examples','basic packing','moving boxes','extra charge','disclosed stairs','Discovery Bay'])]);
          requireOk(all('#moving-prices tbody tr').length===3 && all('#moving-prices details li').length===3,'package rows');
          includes(copy('#moving-prices details'),['20','40','80']);
          includes(main.textContent,zh?
            ['備份','拆線','重新接駁','機密文件','一次預約','另行報價','公眾假期','事先確認','免費上門視察','七日','不另收加急費']:
            ['backups','disconnection','reconnection','confidential documents','one booking','quote clearance','holiday','additional costs in advance','free site inspection','seven days','no urgent booking fee']);
          requireOk(!/辦公時間|business hours|床架|衣櫃|wardrobes|mattresses/i.test(movingText),'generic or residential wording');
          for(const href of [parent+'#moving-prices',zh?'/zh/收費/':'/pricing/',zh?'/zh/辦公室清拆/':'/office-demolition/',zh?'/zh/棄置傢俬/':'/furniture-disposal/'])requireOk(main.querySelector('a[href="'+href+'"]'),'missing '+href);
          requireOk(main.querySelector('.service-breadcrumb a[href="'+parent+'"]'),'parent breadcrumb');
        } else if(!warehouse){
          const required=zh ? ['基本包裝','保護物料','搬運紙箱','全面代客執箱及開箱服務另行收費','事先申報','轉乘升降機','額外搬運距離','先與您確認' ] :
            ['basic packing','protective wrapping','moving boxes','Full packing and unpacking cost extra','disclosed in advance','lift transfers','extra carrying distance','before proceeding'];
          for(const item of [...required,'HK$980','HK$2,000','HK$4,000','HK$6,000'])requireOk(price.includes(item),'pricing missing '+item);
          requireOk(!main.querySelector('#residential-moving,#office-relocation,#moving-prices .mv-packages') && !!main.querySelector('#warehouse-moving')===!zh,'specialist scope');
          for(const href of (zh?['/zh/住宅搬屋/#moving-prices','/zh/辦公室搬遷/#moving-prices','/zh/倉庫搬運/#moving-prices','/zh/搬別墅村屋/']:['/moving/residential-moving/#moving-prices','/moving/office-relocation/#moving-prices','/moving/warehouse-moving/#moving-prices','/moving/village-house-moving/']))requireOk(main.querySelector('a[href="'+href+'"]'),'missing '+href);
          const disclosures=all('#moving-prices details');
          const prices=all('#moving-prices .move-prices tbody tr td:last-child').map(el=>el.textContent.trim());
          requireOk(prices.join('|')==='HK$980|HK$2,000|HK$3,000|HK$4,000','moving overview prices');
          requireOk(disclosures.length===4 && disclosures[1].textContent.includes(zh?'3至5小時':'3–5 hours') && main.querySelector('#moving-prices .mv-pair .quote-actions'),'duration and pricing actions');
          requireOk(copy('#furniture-assembly').includes('HK$200') && main.querySelector('#furniture-assembly a[href="'+(zh?'/zh/住宅搬屋/':'/moving/residential-moving/')+'#packing-materials"]'),'packing details and residential link');
          const access=disclosures.find(x=>x.querySelector('summary')?.textContent.includes(zh?'未事先申報':'undisclosed'));
          const fees=zh?['每段（3至10級）HK$800','每次轉乘升降機HK$800','物品放不進升降機，每層HK$800']:['HK$800 per staircase (3–10 steps)','HK$800 per lift change','HK$800 per floor if an item does not fit in the lift'];
          requireOk(access?.querySelector(zh ? 'a[href="/zh/條款及細則/"]' : 'a[href="/terms-conditions/"]') && fees.every(x=>access.textContent.includes(x)) && access.textContent.includes(zh?'只適用於未事先告知':'only if you did not tell us'),'undisclosed access minimums');
          const payment=disclosures.find(x=>x.textContent.includes('HK$500'));
          requireOk(payment && ['50%','4%','HK$500',zh?'14日':'14 days',zh?'第二次':'subsequent'].every(x=>payment.textContent.includes(x)) &&
            [...payment.querySelectorAll('p')].some(x=>zh?/三日.*取消.*訂金概不退還/.test(x.textContent):/three days.*cancel.*non-refundable/.test(x.textContent)),'deposit and cancellation conditions');
        }
        requireOk(all('#moving-process li').length===4 && ['10','50%','15','30'].every(x=>process.includes(x)) && main.querySelector('#moving-process a[href="#moving-quote"]'),'moving steps');
        requireOk(all('.service-faq details').length===(village?5:residential?7:office||warehouse?6:8) && all('.service-faq .faq-a').every(x=>x.textContent.trim()),'moving FAQs');
        requireOk(all('.google-track blockquote').length===3 && main.querySelector('.google-score') , 'moving reviews');
        const cards=all('.mv-guides[data-shared="blog-teaser"] .blog-grid > .blog-card > a');
        const guideCount=decodeURI(location.pathname)==='/zh/住宅搬屋/'?2:3;
        requireOk(cards.length===guideCount && new Set(cards.map(a=>a.href)).size===guideCount && new Set(cards.map(a=>a.querySelector('img')?.src)).size===guideCount,'distinct guide cards');
        const guides=main.querySelector('.mv-guides');
        requireOk(guides && (main.querySelector('.service-faq')?.compareDocumentPosition(guides)&4) && (guides.compareDocumentPosition(main.querySelector('#moving-quote'))&4),'guides between FAQs and quote');
        for(const a of cards){
          requireOk(a.pathname.startsWith('/zh/')===zh && a.origin===location.origin && a.querySelector('img') && ['.blog-kicker','h3','.blog-excerpt','.blog-more'].every(sel=>a.querySelector(sel)?.textContent.trim()),'localised guide card '+a.href);
        }
        const quote=copy('#moving-quote');
        const contact=copy('[data-shared="contact-info"]');
        requireOk(all('#moving-quote ul li strong').length>=4 && main.querySelector('#moving-quote a[href="https://wa.me/85298477838"]'),'quotation checklist or WhatsApp');
        requireOk(contact.includes('WhatsApp') && contact.replace(/\D/g,'').includes('98477838'),'moving contact WhatsApp number');
        requireOk(!/Cantonese|Mandarin|廣東話|普通話|Message us anytime|可隨時透過/i.test(quote + ' ' + contact),'redundant moving language or availability introduction');
        const fields=zh?['相片','地址','樓梯','日期','七日']:['photos','addresses','stairs','date','seven days','remotely'];
        if(warehouse)fields.push(...(zh?['尺寸','重量','數量','貨架']:['dimensions','weights','quantities','shelving']));
        if(village)fields.push(...(zh?['村名','最近泊車']:['village name','nearest parking']));
        if(!residential)fields.push(zh?'免費上門視察':office||warehouse?'free site inspection':'free on-site inspections');
        if(!residential&&!office&&!warehouse)requireOk(price.includes(zh?'自行決定是否預約':'no obligation'),'no obligation');
        for(const w of fields)requireOk(quote.toLowerCase().includes(w),'quote missing '+w);
        if(office&&!zh)requireOk(main.querySelector('#moving-prices a[href="/the-top-10-office-movers-in-hong-kong/"]'),'office comparison');
        for(const a of all('a[href^="#"]'))requireOk(document.getElementById(a.hash.slice(1)),'broken '+a.hash);
        if(!office && !residential && !warehouse)for(const word of zh?['除霜','拆線','接駁','按摩椅','鋼琴','七日','免費上門視察']:['defrost','disconnect','reconnect','Massage chairs','Pianos','seven days','Free on-site inspections'])requireOk(main.textContent.includes(word),'missing '+word);
        return issues;
      },{zh,route,office,residential,warehouse,village,other:zh?en:zhRoute});
      for(const issue of failures)check(false,route+' '+issue);
      await waitForSiteEffects(page);
      await page.locator('#moving-quote img').evaluate(async img=>{img.loading='eager';await img.decode()});
      await page.evaluate(async()=>{await document.fonts.ready;for(const d of document.querySelectorAll('#moving-prices details,.service-faq details')){d.removeAttribute('name');d.open=true}});
      for(const width of [320,360,375,390,430,431,438,768,1024,1087,1088,1295,1440]){
        await page.setViewportSize({width,height:900});
        if(width===320)await page.waitForSelector('.mv-guides .carousel-nav button',{timeout:8000});
        if(width===768)await page.waitForSelector('.mv-guides .carousel-nav',{state:'detached'});
        const bad=await page.evaluate(()=>{
          const problems=[];
          const section=document.querySelector('#moving-quote');
          const column=section.querySelector('.mv-text');
          const button=section.querySelector('.service-actions a');
          const photo=section.querySelector('img').getBoundingClientRect();
          const text=column.getBoundingClientRect();
          const action=button.getBoundingClientRect();
          const side=photo.right<=text.left;
          if(section.querySelectorAll('li').length>5)problems.push('REVIEW quote list exceeds five');
          if(side && text.height>1.5*photo.height)problems.push('REVIEW quote text exceeds 1.5x photo height');
          if(!column.contains(button)||action.left<text.left-1||action.right>text.right+1||action.bottom>text.bottom+1)problems.push('REVIEW quote action outside column');
          const note=column.querySelector('ul + p');
          if(!note || section.querySelector('p:not(.mv-text p)') || note.nextElementSibling!==button.closest('.service-actions') || action.top-note.getBoundingClientRect().bottom>32)problems.push('REVIEW detached quote details');
          if(side?Math.abs(text.top+text.height/2-photo.top-photo.height/2)>2:photo.top<action.bottom)problems.push('quote alignment or stacking order');
          const area=document.querySelector('.moving-guide #service-areas');
          const jump=document.querySelector('#moving-process .quote-jump a');
          if(jump?.textContent.includes('moving quote')){
            const range=new Range();
            const walker=document.createTreeWalker(jump,NodeFilter.SHOW_TEXT);
            const boxes=[];
            for(let n=walker.nextNode();n;n=walker.nextNode()){
              for(let j=0;j<n.length;j++){
                range.setStart(n,j);
                range.setEnd(n,j+1);
                boxes.push(range.getBoundingClientRect());
              }
            }
            const i=jump.textContent.indexOf('moving quote');
            if(jump.textContent[i-1]!==' ' || (Math.abs(boxes[i-2].top-boxes[i].top)<2 && boxes[i-1].width<1))problems.push('collapsed space before moving quote');
          }
          if(!area)problems.push('missing moving service area');
          else {
            const skyline=getComputedStyle(area,'::before'), band=area.getBoundingClientRect();
            const copy=area.querySelector('.near-layout').getBoundingClientRect();
            if(Math.abs(parseFloat(skyline.width)-document.documentElement.clientWidth)>1 || !skyline.maskImage.includes('gradient') || !skyline.backgroundImage.includes('url('))problems.push('moving skyline width or fade');
            if(innerWidth>=768){
              if(band.height<320 || Math.abs(copy.top+copy.height/2-band.top-band.height/2)>1 || !skyline.maskImage.includes('68%'))problems.push('moving skyline height, centre or fade');
            }else if(copy.top<band.top+parseFloat(skyline.height)-1)problems.push('mobile skyline overlaps copy');
          }
          if(document.querySelector('.service-breadcrumb')){
            const price=document.querySelector('#moving-prices .mv-pair');
            const buttons=price?.querySelector('.quote-actions')?.getBoundingClientRect();
            if(!buttons || price.querySelectorAll('details').length<2)problems.push('specialist pricing controls outside column');
            else {
              const image=price.querySelector('.split-photo').getBoundingClientRect();
              const column=price.querySelector('.quote-actions').parentElement.getBoundingClientRect();
              if(Math.abs(buttons.bottom-column.bottom)>1 || (innerWidth<800 ? image.top<buttons.bottom : image.right>column.left || Math.abs(image.top+image.height/2-column.top-column.height/2)>1))problems.push('specialist pricing alignment');
            }
          }
          const grid=document.querySelector('.mv-guides .blog-grid');
          if(grid){
            const boxes=[...grid.children].map(el=>el.getBoundingClientRect());
            if(innerWidth<768){
              if(grid.scrollWidth<=grid.clientWidth || !grid.closest('.carousel-frame')?.querySelector('.carousel-nav button'))problems.push('mobile guide carousel');
            }else if(boxes.filter(b=>Math.abs(b.top-boxes[0].top)<1).length<(innerWidth>=1024 && decodeURI(location.pathname)!=='/zh/住宅搬屋/'?3:2) || boxes.some(b=>Math.abs(b.top-boxes[0].top)<1 && Math.abs(b.height-boxes[0].height)>1))problems.push('guide row alignment');
          }
          const hero=document.querySelector('main .page-hero');
          if(!hero || Math.abs(hero.getBoundingClientRect().top+scrollY)>0.5)problems.push('hero must start at the top of the page');
          if(document.documentElement.scrollWidth>innerWidth)problems.push('page overflow');
          for(const h of document.querySelectorAll('main .page-hero h1,:is(.moving-guide,.mv-guides) :is(h2,h3,summary,p,li)')){
            if(!h.offsetWidth || h.closest('.google-track'))continue;
            const lines=new Map(), walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);
            for(let n=walker.nextNode();n;n=walker.nextNode()){
              const r=new Range();
              for(let i=0;i<n.length;i++){
                r.setStart(n,i);r.setEnd(n,i+1);
                const y=Math.round(r.getBoundingClientRect().top/5);
                lines.set(y,(lines.get(y)||'')+n.data[i]);
              }
            }
            const rows=[...lines.values()].map(s=>s.trim()).filter(Boolean);
            if(rows.length<2)continue;
            const last=rows.at(-1);
            const heading=h.matches('h1,h2,h3,summary');
            const orphan=document.documentElement.lang.startsWith('zh')
              ? heading ? rows.some(s=>/^[\p{Script=Han}]{1,2}[？。，！]?$/u.test(s)) : /^\p{Script=Han}?[？。，！]*$/u.test(last)
              : !/\s/.test(last);
            if(orphan)problems.push('short line in '+h.innerText.slice(-60));
          }
          return problems;
        });
        for(const issue of bad){
          if(issue.startsWith('REVIEW '))notes.add(route+' '+width+'px '+issue.slice(7));
          else check(false,route+' '+width+'px '+issue);
        }
      }
      console.log(route,'moving checks completed');
    }
  } finally {await page.close()}
}

const serviceInventory = {
  junk:'site-nav|page-hero|home-benefits|home-venues|furniture-collection-process|junk-pricing|home-reviews|service-detail|collection-scope|home-clearance-comparison|homepage-award|after-collection|near-layout|faq|blog-teaser|contact-info|site-footer',
  home:'site-nav|home-hero|home-benefits|home-venues|how-it-works|home-copy|home-reviews|home-services|home-items|home-clearance|DIV|homepage-award|near-layout|faq|blog-teaser|contact-info|site-footer',
  furniture:'site-nav|page-hero|home-benefits|home-venues|furniture-collection-process|furniture-quote|home-reviews|service-detail|collection-scope|commercial-furniture|DIV|DIV|commercial-arrangements|homepage-award|after-collection|near-layout|furniture-faq|furniture-guides|contact-info|site-footer'
};

function signature(){return [...document.querySelectorAll('header,main h1,main h2,main .home-benefits,main .home-venues,main #commercial-arrangements:has(> details.clearance-info > summary),main .homepage-award,footer')].map(el=>{const e=el.matches('h1,h2')?el.parentElement:el;return e.id||e.dataset.shared||e.classList[0]||e.tagName}).join('|')}
function componentStyles(){
  const result={};
  const groups={
    nav:'header',hero:'.page-hero h1',benefits:'.home-benefits',logos:'.home-venues',logoLabel:'.home-venues strong',contactLink:'.contact-facts a',
    steps:'#furniture-collection-process ol',review:'.home-reviews .google-score',
    service:'.furniture-tiles .item-card',scope:'#collection-scope h2',award:'.homepage-award',
    disposal:'#after-collection .furniture-routes > div',icon:'#after-collection .furniture-routes svg',
    label:'#after-collection .furniture-routes h3',copy:'#after-collection .furniture-routes p',
    receipt:'#after-collection summary',areas:'#service-areas h2',
    faq:':is(#furniture-faq,[data-shared="faq"]) summary',
    guide:'.blog-card',guideImage:'.blog-card img',contact:'.contact-layout',footer:'footer'
  };
  for(const [name,selector] of Object.entries(groups)){
    const e=document.querySelector(selector);
    if(!e){result[name]='missing';continue}
    const c=getComputedStyle(e);
    result[name]=[c.backgroundColor,c.border,c.borderRadius,c.boxShadow,c.padding,c.gap,c.textAlign,c.fontSize,c.fontWeight,c.lineHeight,c.color,c.objectFit,c.aspectRatio].join('|');
  }
  return result;
}

function disposalIssues(){
  const root=document.querySelector('#after-collection');
  const row=root?.querySelector('.furniture-routes');
  if(!row || row.children.length!==3)return ['missing disposal grid'];
  const issues=[], mobile=innerWidth<768, columns=innerWidth>=800?3:1;
  const junk=root.classList.contains('junk-after-collection'), compact=junk && columns===1;
  const css=getComputedStyle(row);
  if(css.gridTemplateColumns.split(' ').length!==columns || css.gap!==(compact?'12px':mobile?'16px':'32px'))issues.push('grid');
  for(const card of row.children){
    const c=getComputedStyle(card),icon=card.querySelector('svg');
    if(!icon || icon.getBoundingClientRect().width!==32 || getComputedStyle(icon).color!=='rgb(173, 80, 0)')issues.push('icon');
    if(c.backgroundColor!=='rgb(247, 244, 237)'||c.borderRadius!=='20px')issues.push('surface');
    const heading=card.querySelector('h3');
    if(!heading||getComputedStyle(heading).textAlign!==(compact?'left':'center'))issues.push('title');
    if(compact && (c.padding!=='12px 16px' || !icon || !heading ||
       heading.getBoundingClientRect().left-icon.getBoundingClientRect().right!==12))issues.push('compact layout');
    if(card.scrollWidth>card.clientWidth+1 || !card.querySelector('p'))issues.push('content');
  }
  const next=row.nextElementSibling, receipt=junk?next?.nextElementSibling:next;
  if(junk && (!next?.matches('.junk-donation-guide') || getComputedStyle(next).textAlign!=='center' ||
    decodeURI(next.querySelector('a')?.pathname||'')!==(location.pathname.startsWith('/zh/')?'/zh/捐贈電器傢俬/':'/donation/')))issues.push('guide');
  if(!receipt?.matches('details') || (junk?[next,receipt]:[receipt]).some(el=>
    Math.abs(el.getBoundingClientRect().top-el.previousElementSibling.getBoundingClientRect().bottom-(mobile?16:24))>1))issues.push('spacing');
  return issues;
}

async function checkJunkCoverage(browser,page,reference,zh,route){
  const home=await browser.newPage({viewport:{width:503,height:900}});
  try{
    const res=await home.goto(origin+(zh?pairs['/']:'/'),{waitUntil:'domcontentloaded'});
    check(res.status()===200,route+' homepage reference');
    for(const [key,p] of Object.entries({junk:page,home,furniture:reference})){
      if(key!=='home')check(await p.locator('main .kind-grid').count()===0,route+' legacy category grid on '+key);
      const order=(await p.evaluate(signature)).replace('how-it-works-zh','how-it-works');
      check(order===serviceInventory[key],route+' REVIEW section inventory '+key+' '+order);
    }
    for(const width of [390,768,1440]){
      const [base,current]=await Promise.all([home,page].map(async p=>{
        await p.setViewportSize({width,height:900});
        await p.evaluate(()=>document.fonts.ready.then(()=>true));
        return p.evaluate(componentStyles);
      }));
      // Home and service templates inherit different base type. Compare visible
      // labels directly, and wrapper surfaces and spacing separately.
      for(const key of ['logos','award','contact']){
        check(base[key]!=='missing' && current[key].split('|').slice(0,7).join('|')===base[key].split('|').slice(0,7).join('|'),route+' '+width+' homepage layout '+key);
      }
      for(const key of ['nav','benefits','logoLabel','contactLink','footer']){
        check(base[key]!=='missing' && current[key]===base[key],route+' '+width+' homepage '+key);
      }
    }
    // Mutations live only in the disposable Junk browser document.
    for(const [reason,rule] of Object.entries({
      icon:'svg{display:none!important}',surface:'div{background:transparent!important}',
      title:'h3{text-align:left!important}',grid:'{grid-template-columns:1fr!important}',
      spacing:'+ .junk-donation-guide{margin-top:0!important}'
    })){
      const tag=await page.addStyleTag({content:'#after-collection .furniture-routes '+rule});
      try{check((await page.evaluate(disposalIssues)).includes(reason),route+' missed regression '+reason)}
      finally{await tag.evaluate(t=>t.remove())}
    }
    check(!(await page.evaluate(disposalIssues)).length,route+' disposal restoration');
    const photo=page.locator('#after-collection details:last-of-type .refuse-point-photo');
    await photo.evaluate(async img=>{img.loading='eager';await img.decode()});
  }finally{await home.close()}
}

function serviceMetrics(){
const data={},one=s=>document.querySelector(s),box=s=>one(s)?.getBoundingClientRect(),how='#furniture-collection-process ',price=':is(#junk-pricing,#furniture-quote) ';
for(const [name,s] of Object.entries({step:how+'li',number:how+'li',title:how+'h2',price:price+'h3',intro:price+'.quote-intro p',list:price+'li',fee:price+'summary',card:'.furniture-tiles .item-card span',body:'.furniture-tiles .item-card',faq:':is(#furniture-faq,[data-shared="faq"]) summary',guide:'.blog-card h3',contact:'[data-shared="contact-info"] .cta a',award:'.homepage-award figcaption',button:price+'.quote-actions a'})){
if(!one(s)){data[name]='missing';continue}
const c=getComputedStyle(one(s),name==='number'?'::before':null);data[name]=[c.fontSize,c.lineHeight,c.fontWeight,c.color,c.fontFamily].join(' ')}
  const faq=':is(#furniture-faq,[data-shared="faq"]) .cta a';
  const guides=':is(#furniture-guides,[data-shared="blog-teaser"])';
  const contact='[data-shared="contact-info"] .cta a';
  for(const [key,selector] of Object.entries({
    faqAction:faq, articles:guides+' .cta a', areas:'#service-areas .cta a',
    primary:contact, pricing:price+'.quote-actions a', quote:price+'.quote-actions .cta a',
    guideAction:guides+' .blog-more span', phone:'.contact-facts a[href^="tel:"]',
    email:'.contact-facts a[href^="mailto:"]'
  })){
    const el=one(selector);
    if(!el){data[key]='missing';continue}
    const c=getComputedStyle(el);
    data[key]=[c.color,c.backgroundColor,c.border,c.borderRadius,c.fontSize,c.fontWeight,
      el.offsetHeight,getComputedStyle(el,'::after').content].join('|');
  }
  const center=s=>box(s).left+box(s).width/2;
  data.contactOffset=Math.abs(center(contact)-innerWidth/2);
  data.awardWidth=box('.homepage-award img').width;
  data.awardHeight=box('.homepage-award img').height;
  const donation=[...document.querySelectorAll('#after-collection p a')].filter(a=>a.checkVisibility());
  data.donationLinks=donation.length===3?donation.map(a=>{
    const c=getComputedStyle(a);return [c.color,c.fontWeight,c.backgroundColor].join('/');
  }).join('|'):'missing';
  if(innerWidth<768){
    const buttons=[...document.querySelectorAll(guides+' button')];
    data.guideControls=buttons.length===2?buttons.map(btn=>{
      const c=getComputedStyle(btn);
      return [btn.offsetWidth,btn.offsetHeight,c.borderRadius,c.backgroundColor,btn.querySelector('svg')?.getBoundingClientRect().width].join('/');
    }).join('|'):'missing';
  }
data.logo=box(how+'h2').top-box('.home-venues')?.bottom;
data.photo=box(price+'.quote-photo')?.width;data.top=box(price+'.quote-overview').top-box(price+'h2').bottom;
const img=box(how+'.how-photo img');data.offset=img.top>=box(how+'li:last-child').bottom?0:(img.top+img.bottom-box(how+'li').top-box(how+'li:last-child').bottom)/2;
data.photoHeight=box(price+'.quote-photo').height;
data.photoOrder=Math.sign(box(price+'.quote-photo').top-box(price+'.quote-intro').top);
return data;
}

async function auditJunk(browser) {
  const reference = await browser.newPage();
  const page = await browser.newPage();
  try {
    for (const route of junk) {
      const zh = route.startsWith('/zh/');
      const response = await page.goto(origin + route, {waitUntil:'domcontentloaded'});
      check(response.status() === 200 && decodeURI(page.url()) === origin + route, route+' direct route');
      const html = await response.text();
      const doc = parse(html);
      checkDisposalFees(doc, route);
      preserve(html,route);
      check(!doc.querySelector('main .kind-grid, main #furniture-items'), route+' obsolete item catalogue');
      const main = doc.querySelector('main');
      const order = ['#furniture-collection-process','#junk-pricing','.home-reviews','.junk-services','#collection-scope','#home-clearance-comparison','.homepage-award','#after-collection','#service-areas','[data-shared="faq"]','[data-shared="blog-teaser"]','[data-shared="contact-info"]'];
      const at = order.map(s=>main.querySelector(s)?.range[0] ?? -1);
      check(at.every((x,i)=>x>=0 && (!i || x>at[i-1])),route+' section sequence '+at);
      const count = (s,n)=>check(main.querySelectorAll(s).length===n,route+' expected '+n+' '+s);
      count('.junk-related a',2);
      count('#furniture-collection-process li',3);
      count('#furniture-collection-process li:last-child a[href="#quote-checklist"]',0);
      count('#junk-pricing details',2);
      count('#collection-scope',1);
      count('.collection-testimonial',0);
      count('.junk-award',0);
      count('.homepage-award',1);
      count('.homepage-award figure img[src="/hkct-business-awards-2024.png"]',1);
      count('h1',1);
      const headings = zh
        ? ['上門清理垃圾流程','上門清垃圾收費','客戶評價','可清走的垃圾及雜物','住宅及商業清場','全屋清場前後對比','垃圾分類及處理','香港服務地區','清理垃圾常見問題','清理垃圾實用指南','聯絡我們']
        : ['How Junk Removal Works','Junk Removal Fees','Customer Reviews','What We Collect','Home and Business Clearance','Full Flat Clearance Before and After','Recycling and Disposal','Service Areas','Junk Removal FAQs','Junk Removal Guides','Contact Us'];
      const actual = await page.locator('main h2').allTextContents();
      check(actual.length===headings.length && headings.every((h,i)=>actual[i].trim()===h),route+' heading sequence '+actual.join(' | '));
      await waitForSiteEffects(page);
      await page.locator('.homepage-award img').evaluate(async img=>{img.loading='eager';await img.decode()});
      count('.home-reviews .google-track > *',3);
      count('.home-reviews .google-track .review-stars',3);
      count('.furniture-hero-actions a',2);
      if(zh)check((main.querySelector('.home-reviews').text.match(/譯自英文/g)||[]).length===3,route+' review translations');
      count('.home-reviews .google-score[href="https://share.google/3IVMyLSjZERIBvTpV"]',1);
      count('.page-hero .hero-rating',1);
      check(main.querySelector('.page-hero').getAttribute('style').includes('junk-removal-service-in-hong-kong-1536x1024.webp'),route+' original hero');
      if(zh)check(doc.querySelector('meta[name="description"]').getAttribute('content').includes('檔期、車輛容量及出入安排'),route+' conditional same-day metadata');
      count('#junk-pricing a[href="'+(zh?'/zh/收費/':'/pricing/')+'"]',1);
      count('#collection-scope article',3);
      const featured = ["/trash-removal/","/carpet-removal/","/exercise-equipment-removal/","/treadmill-removal/","/yard-waste-removal/","/renovation-waste-disposal/","/scrap-metal-disposal/","/glass-removal/","/bicycle-removal/","/bbq-grill-disposal/","/hot-tub-removal/","/trampoline-playset-removal/"];
      const cardPhotos = ["trash-removal/household-items","carpet-removal/rugs","exercise-equipment-removal/bench","treadmill-removal/non-folding","yard-waste/branches","collection-photos/renovation-materials","scrap-metal-disposal/iron-racks","collection-photos/glass-cleanup","bicycle-removal/hero","bbq-grill-disposal/grill-types","bathtubs/outdoor-hot-tub","trampoline-playset-removal/playset"];
      const labels = zh ? ["家居垃圾","地氈","健身器材","跑步機","園藝廢物","裝修廢料","廢金屬","玻璃","單車","燒烤爐","按摩浴缸","彈床及遊樂設施"] : ["Household Rubbish","Carpets","Exercise Equipment","Treadmills","Garden Waste","Renovation Waste","Scrap Metal","Glass","Bicycles","BBQ Grills","Hot Tubs","Trampolines & Playsets"];
      count('.junk-services.furniture-tiles > a.item-card',12);
      const localPath = path => zh ? pairs[path] : path;
      for(const path of ['/furniture-disposal/','/appliance-removal/'])
        check(main.querySelectorAll('.junk-related a').some(a=>decodeURI(a.getAttribute('href'))===localPath(path)),route+' missing clearance link '+path);
      for(const [i,card] of main.querySelectorAll('.junk-services a.item-card').entries()){
        const target=localPath(featured[i]);
        check(decodeURI(card.getAttribute('href'))===target,route+' card destination '+i);
        check(card.querySelector('span')?.text.replaceAll('&amp;','&')===labels[i],route+' card label '+i);
        check(card.querySelector('img')?.getAttribute('src')==='/'+cardPhotos[i]+'.webp',route+' card photo '+i);
        const response=await page.request.get(origin+target,{maxRedirects:0});
        check(response.status()===200,route+' broken card '+target);
        await response.dispose();
      }
      await page.locator('.junk-services img').evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})));
      count('[data-shared="faq"] details',8);
      count('.blog-grid.guide-pair .blog-card .blog-excerpt',2);
      count('#quote-checklist',0);
      count('.junk-services .clearance-arrow',0);
      count('#collection-scope details',1);
      count('#after-collection details',2);
      count('#home-clearance-comparison video',2);
      count('a[href="/junk-removal/storage-before.mp4"]',1);
      count('#junk-pricing li',4);
      count('a[href^="https://wa.me/85298477838?text="]',3);
      for(const link of main.querySelectorAll('a[href^="https://wa.me/"]')){
        const url=new URL(link.getAttribute('href')), msg=url.searchParams.get('text')||'';
        check(url.pathname==='/85298477838' && msg===(zh ? "1. 傢私垃圾相片或影片 2. 需要拆卸的物品： 3. 街名及大廈名: 4. 需要轉乘升降機嗎： 5. 搬運途中有樓梯嗎： 6. 有停車場嗎? 距離大廈幾遠： 7. 服務日期：" : "1. Photos or a video of the items 2. Items to dismantle: 3. Street and building name: 4. Do we need to change lifts? 5. Are there any stairs during the move? 6. Is parking available? How far is it from the building? 7. Service date:"),route+' localised quote draft');
      }
      for(const [selector,words] of [
        ['#junk-pricing',zh?['HK$980','同日','不同日子','實報實銷','車輛容量','旺季','額外包裝']:['HK$980','same day','Separate dates','at cost with receipts','vehicle capacity','peak periods','Extra materials']],
        ['#collection-scope',zh?['免費上門視察','按要求免費掃地','不包括專業清潔','機械設備','非食品','車輛登記','機密']:['free site visit','basic sweep is free on request','Professional cleaning isn’t included','machinery','non-food','vehicle registration','confidential']],
        ['#after-collection',zh?['棄置設施收據','有關費用','GoodCity']:['facility receipt','extra cost','GoodCity']],
        ['[data-shared="faq"]',zh?['電池','化學廢料','清場後的相片','安全銷毀','蟲患']:['batteries','chemicals','completion photos','secure data destruction','pest']]
      ])for(const word of words)check(main.querySelector(selector)?.text.includes(word),route+' missing '+word);
      for(const href of ['/moving/office-relocation/','/office-demolition/'])
        count('a[href="'+localPath(href)+'"]',1);
      await page.evaluate(()=>document.fonts.ready);
      count('.home-benefits > *',4);
      check(main.querySelectorAll('.home-venues img').length>0,route+' client logos');
      await page.setViewportSize({width:1440,height:900});
      const tile=page.locator('.junk-services a.item-card').first();
      await tile.hover();
      await page.waitForTimeout(350);
      check(await tile.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return document.elementFromPoint(r.left+20,r.top+20)?.closest('a')===el &&
          getComputedStyle(el.querySelector('img')).transform!=='none';
      }),route+' photo hover and full card link');
      await page.keyboard.press('Tab');
      await tile.focus();
      check(await tile.evaluate(el=>getComputedStyle(el).outlineStyle!=='none'),route+' tile focus');
      for (const selector of ['.blog-card']){
        const card=page.locator('main '+selector).first();
        await card.hover();
        await page.waitForTimeout(350);
        const result=await card.evaluate(el=>{
          const rect=el.getBoundingClientRect(),a=el.querySelector('a'),arrow=el.querySelector('.clearance-arrow');
          return document.elementFromPoint(rect.left+20,rect.top+20)?.closest('a')===a &&
            getComputedStyle(el).translate.includes('-3px') &&
            (!arrow || (getComputedStyle(arrow).translate==='4px' && getComputedStyle(a).color==='rgb(196, 68, 0)'));
        });
        check(result,route+' card hover '+selector);
        await page.keyboard.press('Tab');
        await card.locator('a').first().focus();
        check(await card.locator('a').first().evaluate(el=>getComputedStyle(el).outlineStyle!=='none'||getComputedStyle(el.closest('article')).outlineStyle!=='none'),route+' keyboard focus '+selector);
      }
      await page.mouse.move(0,0);
      await page.evaluate(()=>document.activeElement.blur());
      for(const selector of ['[data-shared="faq"] .cta a','[data-shared="blog-teaser"] .cta a','#service-areas .cta a','.blog-card a','#after-collection p a:visible']){
        for(const a of await page.locator('main '+selector).all()){
          await page.mouse.move(0,0);
          await a.evaluate(el=>{document.activeElement.blur();el.scrollIntoView({block:'center',behavior:'instant'})});
          await a.hover();
          await page.waitForTimeout(400);
          const ok=await a.evaluate(el=>{
            const target=el.querySelector('.blog-more')||el;
            const arrow=target.querySelector('span')||target;
            const style=getComputedStyle(arrow,arrow===target?'::after':null);
            return el.matches(':hover') && getComputedStyle(target).color==='rgb(196, 68, 0)' &&
              (!!el.closest('#after-collection') || style.translate==='4px');
          });
          check(ok,route+' hover '+selector);
          await page.keyboard.press('Shift');
          await a.evaluate(el=>el.focus({preventScroll:true}));
          check(await a.evaluate(el=>el.matches(':focus-visible') &&
            [el,el.closest('.blog-card')].some(n=>n&&getComputedStyle(n).outlineStyle!=='none')),route+' focus '+selector);
        }
      }
      await page.setViewportSize({width:503,height:900});
      const nav=page.locator('[data-shared="blog-teaser"] button');
      for(const i of [1,0]){
        await nav.nth(i).click({timeout:3000});
        await page.waitForTimeout(550);
        check(await nav.nth(i).isDisabled() && await nav.nth(1-i).isEnabled(),route+' guide navigation '+i);
      }
      await page.keyboard.press('Tab');
      await page.mouse.move(0,0);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.waitForTimeout(400);
      const furniture = '/furniture-disposal/';
      await reference.goto(origin + (zh ? pairs[furniture] : furniture),{waitUntil:'domcontentloaded'});
      await Promise.all([page,reference].map(p=>p.evaluate(()=>document.fonts.ready.then(()=>true))));
      await checkJunkCoverage(browser,page,reference,zh,route);
      const junkWidths = [1491,1440,1331,1120,1116,1088,1024,1023,981,960,959,900,899,800,799,768,767,541,540,503,438,431,430,414,413,390,375,360,320];
      for (const width of junkWidths) {
        const [actual,expected]=await Promise.all([page,reference].map(async p=>{
          await p.setViewportSize({width,height:900});
          const [metrics,styles,issues]=await Promise.all([p.evaluate(serviceMetrics),p.evaluate(componentStyles),p.evaluate(disposalIssues)]);
          for(const issue of issues)check(false,decodeURI(p.url())+' '+width+' disposal '+issue);
          return {...metrics,...Object.fromEntries(Object.entries(styles).map(([key,val])=>['style-'+key,val]))};
        }));
        for(const [key,value] of Object.entries(expected)){
          // Junk's mobile labels use 18px with the same 1.15 line height as Furniture.
          let target=key==='card' && width<768 ? value.replace(/^20px 23px /,'18px 20.7px ') : value;
          // Stacked Junk cards place the icon beside the copy. Keep all other Furniture styles.
          if(width<800 && key==='style-disposal')target=value.replace(width<768?'|16px|normal|':'|24px|normal|','|12px 16px|4px 12px|');
          if(width<800 && key==='style-label')target=value.replace('|center|','|left|');
          const match=typeof target==='number'?Math.abs(actual[key]-target)<=1:target!=='missing'&&actual[key]===target;
          if(!match)check(false,route+' '+width+' Furniture comparison '+key+' '+actual[key]+' vs '+target);
        }
        for(const issue of await page.evaluate(junkWidthIssues))check(false,route+' '+width+' '+issue);
        const issues = await page.evaluate(()=>{
          const errors=[], box=s=>document.querySelector(s).getBoundingClientRect();
          const videos=[...document.querySelectorAll('.home-comparison-videos video')];
          const [left,right]=videos.map(v=>v.getBoundingClientRect());
          if(videos.length!==2 || left.top!==right.top || left.right>=right.left || Math.abs(left.width-right.width)>1)
            errors.push('before and after must share one row');
          for(const video of videos){
            const rect=video.getBoundingClientRect(), caption=video.parentElement.querySelector('figcaption');
            if(!video.controls || !video.playsInline || video.controlsList.contains('nofullscreen') ||
               Math.abs(rect.width*16/9-rect.height)>1 || getComputedStyle(video).objectFit!=='contain' ||
               !caption || caption.getBoundingClientRect().top<rect.bottom || caption.scrollWidth>caption.clientWidth+1)
              errors.push('portrait video, controls or caption');
          }
          const grid=document.querySelector('.junk-services');
          if(innerWidth<768 && (getComputedStyle(grid).gap!=='12px' ||
              [...grid.querySelectorAll('img')].some(img=>Math.abs(img.getBoundingClientRect().height-img.getBoundingClientRect().width*9/16)>1)))
            errors.push('mobile card gap or aspect ratio');
          const columns=innerWidth<768?2:innerWidth<1024?3:4;
          if(getComputedStyle(grid).gridTemplateColumns.split(' ').length!==columns)errors.push('card columns');
          const cards=[...grid.querySelectorAll('a.item-card')];
          for(const [i,card] of cards.entries()){
            const label=card.querySelector('span'), img=card.querySelector('img');
            const rect=card.getBoundingClientRect(), text=label.getBoundingClientRect();
            if(!img.naturalWidth || label.scrollWidth>label.clientWidth+1 || text.top<rect.top ||
               text.bottom>rect.bottom || text.left<rect.left || text.right>rect.right ||
               Math.abs(rect.bottom-cards[i-i%columns].getBoundingClientRect().bottom)>1)
              errors.push('card photo, label bounds or alignment '+i);
          }
          const gap=innerWidth<768?40:64;
          const sections=[...document.querySelectorAll('main section')];
          for(const [i,section] of sections.entries()){
            if(!i || !section.querySelector('h2')) continue;
            const heading=section.querySelector('h2').getBoundingClientRect();
            const previous=sections[i-1];
            const end=previous.querySelector('h2') ? Math.max(...[...previous.querySelectorAll('p,li,summary,video,img,h3,a,button')].filter(e=>e.offsetHeight && e.checkVisibility()).map(e=>e.getBoundingClientRect().bottom)) : previous.getBoundingClientRect().bottom;
            const space=heading.top-end;
            // The logo strip follows the hero. The skyline fades and award have their own spacing.
            const feature=section.id==='furniture-collection-process';
            const skyline=section.id==='service-areas'||previous.id==='service-areas';
            const min=feature?100:skyline?32:gap-8, max=feature?360:skyline?260:gap+32;
            if(!Number.isFinite(space)||space<min || space>max)errors.push('visible gap before '+(section.id||section.dataset.shared||section.className)+' '+space);
          }
          const below=box('#junk-pricing .quote-overview').top-box('#junk-pricing h2').bottom;
          if(Math.abs(below-(innerWidth<768?20:24))>1)errors.push('pricing heading to content '+below);
          const banner=box('.homepage-award img'), caption=box('.homepage-award figcaption');
          if(!document.querySelector('.homepage-award img').naturalWidth || banner.width<48 || banner.width>240 || caption.height<1)errors.push('compact award');
          for(const a of document.querySelectorAll('.furniture-hero-actions a')){
            const r=a.getBoundingClientRect();
            if(r.height>47 || r.height<43 || r.left<0 || r.right>innerWidth || a.scrollWidth>a.clientWidth+1)errors.push('hero action wrapping: '+a.innerText);
          }
          if(document.documentElement.scrollWidth>innerWidth)errors.push('overflow');
          for(const s of ['[data-shared="contact-info"] .cta a','#junk-pricing .quote-actions a'])if(box(s).height<43)errors.push(s+' target');
          for(const s of ['#collection-scope details','#after-collection details','#junk-pricing details','[data-shared="faq"] details']){
            for(const el of document.querySelectorAll(s)){
              el.open=true;
              if(el.offsetHeight<=el.querySelector('summary').offsetHeight || document.documentElement.scrollWidth>innerWidth)errors.push(el.querySelector('summary').innerText);
              el.open=false;
            }
          }
          return errors;
        });
        for(const issue of issues)check(false,route+' '+width+' '+issue);
      }
      console.log(route+' checked at '+junkWidths.length+' widths');
    }
  } finally { await Promise.all([page.close(),reference.close()]); }
}

async function auditAccordionHeaders(browser) {
  const desktop=await browser.newPage({viewport:{width:1280,height:860}});
  const mobile=await browser.newPage({viewport:{width:390,height:840},hasTouch:true,isMobile:true});
  const cases=[
    ['/', '.kind', '[data-shared="faq"]'],
    ['/furniture-disposal/', '.kind'],
    ['/faq/', '.service-faq'],
    ['/locations/', '.area-directory'],
    ['/locations/discovery-bay/', '.db-reading'],
    ['/moving/', '.mv-inclusions'],
    ['/junk-removal/', '#junk-pricing'],
    ['/demolition-and-restoration/', '.parent-rates'],
    ['/home-demolition/', '.residential-rates'],
    ['/public-housing-demolition/', '.housing-rates']
  ];
  const state=el=>el.evaluate(node=>{
    const style=getComputedStyle(node), arrow=getComputedStyle(node,'::after');
    const label=node.querySelector('h2,h3') || node;
    return {ink:getComputedStyle(label).color, bg:style.backgroundColor,focus:style.outlineStyle,
      arrow:parseFloat(arrow.borderRightWidth)?arrow.borderRightColor:arrow.color,
      open:node.matches('details[open] > summary,[aria-expanded=true]')};
  });
  let total=0;
  for(const [key,...groups] of cases) for(const route of [key,pairs[key]]){
    if(!route) throw Error('Missing language pair for '+key);
    const response=await desktop.goto(origin+route,{waitUntil:'domcontentloaded'});
    if(!response.ok()) throw Error('Cannot load '+route);
    await desktop.evaluate(()=>document.fonts.ready);
    if(key==='/home-demolition/'){
      const links=await desktop.locator('.home-property-list a').all();
      if(links.length!==2) errors.add(route+' property links');
      for(const link of links){
        await link.hover();
        await desktop.waitForTimeout(250);
        if(!await link.evaluate(a=>getComputedStyle(a).color==='rgb(251, 186, 37)' &&
          getComputedStyle(a).textDecorationLine==='none')) errors.add(route+' property link hover');
      }
    }
    for(const group of groups){
      const label=route+' '+group;
      const header=desktop.locator(group+' summary:visible').first();
      if(!await header.count()){errors.add(label+' missing accordion');continue}
      if((await state(header)).open) await header.click();
      await header.hover({timeout:5000});
      await desktop.waitForTimeout(220);
      const hover=await state(header);
      if(hover.bg!=='rgb(247, 244, 237)' || hover.ink!=='rgb(173, 80, 0)' || hover.arrow!==hover.ink)
        errors.add(label+' hover '+JSON.stringify(hover));
      await desktop.mouse.move(1,1);
      await header.press('Enter');
      await desktop.waitForTimeout(220);
      const open=await state(header);
      if(!open.open || open.ink!=='rgb(173, 80, 0)' || open.arrow!==open.ink || open.bg===hover.bg || open.focus==='none')
        errors.add(label+' expanded/focus '+JSON.stringify(open));
      await header.press('Space');
      if((await state(header)).open) errors.add(label+' keyboard collapse');
      total++;
    }
    if(key==='/home-demolition/' || key==='/public-housing-demolition/' || key==='/demolition-and-restoration/' || key==='/locations/'){
      if(key!=='/locations/'){
        await desktop.setViewportSize({width:390,height:840});
        const compact=desktop.locator('button.topic-toggle[aria-expanded=false]').first();
        await compact.hover({timeout:6000});
        const hit=await state(compact);
        if(hit.bg!=='rgb(247, 244, 237)' || hit.ink!=='rgb(173, 80, 0)' || hit.arrow!==hit.ink)
          errors.add(route+' compact accordion hover '+JSON.stringify(hit));
        total++;
        await desktop.setViewportSize({width:1280,height:860});
      }
      await mobile.goto(origin+route,{waitUntil:'domcontentloaded'});
      const button=mobile.locator(key==='/locations/'?'.area-directory summary':'button.topic-toggle[aria-expanded=false]').first();
      // Pin the tapped control because its aria-expanded attribute changes.
      const target=await button.elementHandle({timeout:6000});
      await target.tap({timeout:6000});
      const active=await state(target);
      if(!active.open || active.ink!=='rgb(173, 80, 0)' || active.arrow!==active.ink || active.bg==='rgb(247, 244, 237)')
        errors.add(route+' touch accordion '+JSON.stringify(active));
      total++;
    }
  }
  await desktop.close();
  await mobile.close();
  console.log(total,'accordion interaction checks');
}

async function auditLinkHover(){
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  const requested=process.argv.slice(process.argv.indexOf('--link-hover')+1);
  const routes=requested.length?requested:records.map(x=>x.path);
  let count=0;
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    for(const path of routes){
      await page.mouse.move(0,0);
      const res=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      if(!res.ok()) throw Error(path+' HTTP '+res.status());
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForLoadState('load');
      const targets=page.locator('a[href], a[href] :is(span,strong,em,b)');
      const candidates=await targets.evaluateAll(els=>els.flatMap((e,i)=>{
        if(!e.textContent.trim() || getComputedStyle(e).color!=='rgb(173, 80, 0)')return [];
        // Test the node painting the words, not an empty wrapper around a white image label.
        if(![...e.childNodes].some(n=>n.nodeType===Node.TEXT_NODE && n.textContent.trim()))return [];
        return [i];
      }));
      for(const i of candidates){
        const el=targets.nth(i);
        const closed=await el.evaluateHandle(e=>e.closest('details:not([open])'));
        try{
          await closed.evaluate(d=>{if(d)d.open=true;});
          if(!await el.isVisible())continue;
          await page.mouse.move(0,0);
          const before=await el.evaluate(e=>{
            e.scrollIntoView({block:'center',behavior:'instant'});
            return getComputedStyle(e).backgroundColor;
          });
          await el.evaluate(async e=>{
            await Promise.allSettled([...e.querySelectorAll('img')].map(img=>img.decode()));
          });
          await el.hover({timeout:3500});
          await page.waitForTimeout(260);
          // Lazy media can move the target out from under a stationary pointer.
          if(!await el.evaluate(e=>e.closest('a').matches(':hover'))){
            await el.hover({timeout:3500});
            await page.waitForTimeout(300);
          }
          const problem=await el.evaluate((e,bg)=>{
            const s=getComputedStyle(e);
            return !e.closest('a').matches(':hover') || s.color!==(e.closest('.home-page, .clearance-page') && (!e.closest('.item-card,.kind-grid') || e.matches('.clearance-page #furniture-items .kind-body > p a'))?'rgb(196, 68, 0)':'rgb(251, 186, 37)') || s.textDecorationLine!=='none' || s.backgroundColor!==bg ?
              [e.textContent.trim().slice(0,65),e.closest('a').className,e.matches(':hover'),s.color,s.backgroundColor,s.textDecorationLine] : null;
          },before);
          count++;
          if(problem){console.error('FAIL',path,problem);process.exitCode=1;}
        }finally{
          await closed.evaluate(d=>{if(d)d.open=false;});
          await closed.dispose();
        }
      }
    }
    if(!count)throw Error('No deep-orange link targets tested');
    console.log(count,'link hover checks across',routes.length,'routes');
  }finally{await browser.close();}
}

async function auditWordPress(){
  const assert = require('node:assert/strict');
  const aliases = require('../content/wordpress-redirects.json');
  const request = route => fetch(new URL(route, origin), {redirect:'manual'});
  const sitemap = await request('/sitemap.xml');
  assert.equal(sitemap.status,200);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const live = new Set(urls.map(value=>{
    const url = new URL(value);
    assert.equal(url.origin,'https://speedy-move.com');
    return decodeURI(url.pathname);
  }));
  assert.equal(live.size,urls.length);
  const pairs = require('../content/language-pairs.json');
  for(const route of Object.keys(pairs)) assert(live.has(route),'Missing sitemap URL '+route);
  const checks = new Map();
  const add = (route,target) => {
    const bare = route.replace(/\/$/,'');
    for(const p of [bare,bare+'/']) checks.set(p,target);
  };
  const rows = fs.readFileSync(path.join(__dirname,'../content/url-checklist.csv'),'utf8')
    .split(/\r?\n/).filter(line=>line.split(',')[1]==='publish').map(line=>line.split(',')[4]);
  assert.equal(new Set(rows).size,301,'Historical inventory changed');
  for(const route of rows) if(!live.has(route)) add(route,null);
  const retiredTyres = ['/tire-recycling/', '/zh/棄置車胎/'];
  for (const route of retiredTyres) {
    assert(!live.has(route) && !pairs[route], 'Retired service still listed '+route);
    add(route,410);
  }
  for(const [source,target] of Object.entries(aliases)) add(source,target);
  // Later consolidation sources missing from the original migration CSV.
  for(const district of ['kwun-tong','sha-tin','tuen-mun']) add('/locations/'+district,'/locations/');
  add('/10-best-movers-in-hong-kong','/essential-relocation-checklist-in-hong-kong/#local-movers');
  add('/what-can-be-recycled-in-hong-kong-a-comprehensive-guide-by-speedy-move','/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/#recycling');
  add('/10-responsible-junk-removal-options-in-hong-kong','/how-do-i-get-rid-of-a-lot-of-junk-in-hong-kong/');
  for(const article of ['a-comprehensive-guide-on-your-office-move-in-hong-kong','top-10-tips-for-a-relocating-office-in-hong-kong'])
    add('/'+article,'/the-top-10-office-movers-in-hong-kong/#office-relocation-planning');
  add('/when-to-plan-for-your-office-relocation','/the-top-10-office-movers-in-hong-kong/#planning-times');
  add('/how-long-does-an-office-move-take-in-hong-kong','/the-top-10-office-movers-in-hong-kong/#office-moving-time');
  add('/moving-process','/moving/');
  add('/zh/搬屋流程','/zh/搬屋/');
  add('/zh/author/gavin-fung','/zh/網誌/');
  for(const suffix of ['', '/page/2','/page/3','/page/4']) add('/author/gavin-fung'+suffix,'/blog/');
  for(const name of ['sitemap_index','page-sitemap','page-sitemap1','post-sitemap']) add('/'+name+'.xml','/sitemap.xml');
  // Retired articles and the earlier donation alias must reach the final section directly.
  add('/zh/舊床褥處理方法/','/zh/棄置床褥/#disposal-methods');
  add('/top-5-ways-to-sell-used-furniture-in-hong-kong/','/sell-donate-recycle-furniture-hong-kong/#selling-options');
  add('/9-places-to-donate-furnitures-in-hong-kong/','/sell-donate-recycle-furniture-hong-kong/#donation-options');
  add('/how-to-dispose-of-an-old-mattress-in-hong-kong-a-comprehensive-guide/','/mattress-disposal/#disposal-methods');
  add('/zh/五大香港舊傢俬回收的最佳方法/','/zh/二手傢俬轉售捐贈回收/#recycling-methods');
  add('/top-5-places-to-donate-furniture-in-hong-kong/','/sell-donate-recycle-furniture-hong-kong/#donation-options');
  const targets = new Map([...live].map(route=>[route,new Set()]));
  const failures = [];
  async function batch(items,test){
    const queue = [...items];
    await Promise.all(Array.from({length:5},async()=>{
      while(queue.length){
        const item = queue.shift();
        try {await test(...item)} catch(e){failures.push(item[0]+' '+e.message)}
      }
    }));
  }
  await batch(checks,async(source,expected)=>{
    assert(!live.has(source),'Redirect in sitemap');
    const response = await request(source+'?utm_source=legacy');
    await response.body?.cancel();
    if(expected===410){
      assert.equal(response.status,410);
      assert.equal(response.headers.get('location'),null);
      return;
    }
    assert.equal(response.status,301);
    const url = new URL(response.headers.get('location'),origin);
    assert.equal(url.origin,origin);
    assert.equal(url.search,'?utm_source=legacy');
    const dest = decodeURI(url.pathname);
    if(expected) assert.equal(dest+url.hash,expected);
    if(dest==='/sitemap.xml' && expected===dest)return;
    assert(live.has(dest),'Chain or missing destination '+dest);
    assert.equal(source.startsWith('/zh/') || source==='/zh',dest.startsWith('/zh/'),'Language mismatch');
    if(url.hash) targets.get(dest).add(url.hash.slice(1));
  });
  // Initialise the dev server's page renderer before concurrent requests.
  await batch([['/',targets.get('/')]],checkPage);
  await batch([...targets].filter(([route])=>route!=='/'),checkPage);
  async function checkPage(route,ids){
    const response=await request(route);
    assert.equal(response.status,200);
    const doc=parse(await response.text());
    const canonical=doc.querySelector('link[rel=canonical]')?.getAttribute('href');
    assert.equal(decodeURI(canonical),'https://speedy-move.com'+route);
    for(const id of ids) assert(doc.querySelector('[id="'+id+'"]'),'Missing #'+id);
    for(const link of doc.querySelectorAll('a[href]')){
      const url = new URL(link.getAttribute('href'),new URL(route,origin));
      if([origin,'https://speedy-move.com'].includes(url.origin))
        assert(!checks.has(decodeURI(url.pathname)),'Internal link to retired URL '+url.pathname);
    }
    if(pairs[route]) assert(doc.querySelectorAll('link[hreflang]').some(link=>
      decodeURI(link.getAttribute('href'))==='https://speedy-move.com'+pairs[route]),'Missing alternate');
  }
  await batch([['/zh/%E6%A3%84%E7%BD%E6%A2%B3%E5%8C%96/',400],['/zh/%ZZ/',400],
    ['/feed/',404],['/author-sitemap.xml',404],['/zh/author/gavin-fung/page/99/',404]],async(route,status)=>{
    const response=await request(route);
    await response.body?.cancel();
    assert.equal(response.status,status);
  });
  console.log('WordPress audit',rows.length,'historical URLs,',checks.size,'historical path variants,',live.size,'current URLs,',failures.length,'failures');
  if(failures.length) throw Error(failures.join('\n'));
}

async function auditReleaseUI(reuseLayout=false){
  const endpoint=process.env.SPEEDY_RELEASE_BROWSER;
  if(endpoint&&!/^ws:\/\/127\.0\.0\.1:\d+\/release-[a-f0-9]{64}$/.test(endpoint))throw Error('Invalid local release browser');
  const browser=endpoint?await chromium.connect(endpoint,{timeout:15000}):
    await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  let context;
  try{
    context=await browser.newContext();
    const moving=new Map();
    const page=affected?null:await context.newPage();
    for(const [en,count] of [['/moving/',4],['/moving/office-relocation/',2],['/moving/residential-moving/',3],['/moving/warehouse-moving/',2],['/moving/village-house-moving/',3]]){
      for(const route of [en,pairs[en]]){
        if(affected){moving.set(route,{en,count});continue;}
        const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
        check(response?.status()===200 && !response.request().redirectedFrom() && decodeURI(page.url())===origin+route,route+' direct route');
        await checkMovingActions(page,route,count,en==='/moving/'?['/furniture-disposal/','/donation/','/piano-removal/'].map(u=>route===en?u:pairs[u]):[]);
      }
    }
    if(affected){
      const reuse=await reuseLayout;
      const shared=JSON.parse(process.env.SPEEDY_SHARED_CHECKS||'null');
      const queue=[...new Set([...(reuse?[]:affected),'/',pairs['/']])];
      if(reuse)console.log('Live browser: rechecking both language switches, candidate layout already verified');
      const workers=await Promise.allSettled(Array.from({length:Math.min(4,queue.length)},async()=>{
        const page=await context.newPage();
        try{
          while(queue.length){
            const route=queue.shift();
            const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
            check(response?.status()===200 && !response.request().redirectedFrom() && decodeURI(page.url())===origin+route,route+' direct page');
            if(route==='/'||route===pairs['/']){
              const label=route==='/'?'繁體中文':'EN — English';
              const href=await page.locator('header a[aria-label="'+label+'"]').first().getAttribute('href',{timeout:5000});
              check(decodeURI(href||'')===pairs[route],route+' browser language switch');
            }
            if(reuse || !affected.has(route))continue;
            for(const width of [390,1440]){
              await page.setViewportSize({width,height:844});
              check(await page.evaluate(async()=>{
                await document.fonts.ready;
                return document.documentElement.scrollWidth<=innerWidth+1 && document.querySelectorAll('main h1').length===1;
              }),route+' browser layout '+width);
              if(shared)await require('./release-scope.cjs').checkSharedUI(page,route,width,shared);
            }
            if(moving.has(route)){
              const {en,count}=moving.get(route);
              await checkMovingActions(page,route,count,en==='/moving/'?['/furniture-disposal/','/donation/','/piano-removal/'].map(u=>route===en?u:pairs[u]):[]);
            }
            if(route==='/zh/首頁/')await guideEndings(page);
          }
        }finally{await page.close();}
      }));
      for(const w of workers)if(w.status==='rejected')throw w.reason;
    }
    if(!affected){
      const res=await page.goto(origin+'/zh/首頁/',{waitUntil:'domcontentloaded'});
      check(res?.status()===200 && !res.request().redirectedFrom(),'Chinese homepage direct route');
      await guideEndings(page);
    }
    async function guideEndings(page){
      for(const width of [320,360,375,390,430,768,799,800,820,1024,1440]){
        await page.setViewportSize({width,height:880});
        await page.evaluate(()=>document.fonts.ready);
        for(const phrase of ['回收前的準備。','接收安排。']){
          const ok=await page.locator('.blog-excerpt').evaluateAll((els,end)=>els.some(e=>{
            if(!e.getClientRects().length || !e.textContent.trim().endsWith(end) || e.scrollWidth>e.clientWidth+1)return false;
            const range=document.createRange(),walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
            const chars=[];
            for(let n; (n=walker.nextNode());)for(let i=0;i<n.length;i++){
              if(!n.data[i].trim())continue;
              range.setStart(n,i);range.setEnd(n,i+1);
              chars.push(range.getBoundingClientRect());
            }
            const tail=chars.slice(-end.length);
            return tail.length===end.length && tail.every(r=>r.height>0 && Math.abs(r.top-tail[0].top)<2);
          }),phrase);
          check(ok,'Chinese homepage '+width+'px missing, clipped or split guide ending '+phrase);
        }
      }
    }
  }finally{try{await context?.close();}finally{await browser.close();}}
  for(const error of errors)console.error(error);
  console.log(origin,affected?'Affected page UI and language switches:':'Moving controls, actions and Chinese guide endings:',errors.size,'failures');
  if(errors.size)process.exitCode=1;
}

// 15D-AI-5C-3. Check the rendered sitemap, including shared guide titles and panels.
const snapshotFurniture=snapshot;
async function auditHeadings(documents){
  const retained = new Map([
    ['/zh/屋宇署清拆令指南/', '收到屋宇署清拆令怎麼辦？處理流程、限期及解釘指南'],
    ['/zh/二手傢俬轉售捐贈回收/', '香港二手傢俬轉售、捐贈及回收指南'],
    ['/zh/香港十大最大垃圾處理場/', '香港大型垃圾可以掉去邊？']
  ]);
  const clean=e=>e?.text.replace(/\s+/g,' ').trim()||'';
  const same=(a,b)=>a.replace(/\s/g,'')===b.replace(/\s/g,'');
  const get=async p=>{
    if(documents){
      if(!documents.has(p))throw Error('Missing audited HTML '+p);
      return documents.get(p);
    }
    const response=await fetch(origin+p,{redirect:'error'});
    if(response.status!==200)throw Error(p+' HTTP '+response.status);
    return response.text();
  };
  const urls=[...(await get('/sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>decodeURI(new URL(m[1]).pathname));
  const pending=[...new Set(urls)];
  const catalogueDir=releaseUI && process.env.SPEEDY_RELEASE_ROOT || path.resolve(__dirname,'..');
  require('./release-scope.cjs').verifySitemapPaths(urls,require(path.join(catalogueDir,'content/pages.json')));
  for(const p of retained.keys()) {
    if(affected && !affected.has(p))continue;
    check(pending.includes(p),p+' missing article');
  }
  if(affected){
    for(const route of affected)check(pending.includes(route),route+' missing affected route');
    pending.splice(0,pending.length,...pending.filter(route=>affected.has(route)));
  }
  let total=0,graphs=0;
  const prior={}, deferred=[];
  const {digest,snapshot}=require('./release-pages.cjs');
  await Promise.all(Array.from({length:4},async()=>{
    while(pending.length){
      const p=pending.pop(),html=await get(p),doc=parse(html),root=doc.querySelector('main');
      const other=releaseUI && p!=='/' && p!==pairs['/'];
      if(other) prior[p]=snapshot(html);
      const editorial=other ? (ok,msg)=>{if(!ok) deferred.push(msg)} : check;
      if(!root)throw Error(p+' missing main');
      if(p in furnitureRefresh){
        const actual=snapshotFurniture(html,p);
        const updatedFees={
          '/furniture-disposal/':{answers:'79e2621817de6ffa8973f13468fdc13b05fd7d71db27e4b244fa18ddb2e7e8bf',copy:'dfcab6dddff195087f17a797f936f3f9906190b5473c8d6f7ef409d454cffc93'},
          '/zh/棄置傢俬/':{answers:'3214ed37d0f1a1dd490ddcaa1c54d4545a55c15af05a357d42d96fa4d817dc45',copy:'fea4056d9e96fa25605be6e3f591092f6238c29f0fea75131238901ced6efd16'}
        };
        const moved=updatedFees[p] && /Collection is chargeable|上門清運屬收費服務/.test(root.querySelector('#clearance-fees')?.text||'');
        for(const [key,value] of Object.entries({...furnitureRefresh[p],...(moved?updatedFees[p]:{})}))
          check(JSON.stringify(actual[key])===JSON.stringify(value),p+' approved furniture '+key);
        // Only the hosted head contains Next's full serialized Twitter and Open Graph tags.
        if(!localPreflight)check(actual.metadata===baseline[p].metadata,p+' furniture SEO metadata');
      }
      const title=clean(root.querySelector('h1'));
      check(root.querySelectorAll('h1').length===1 && (retained.has(p)?title===retained.get(p):!!title&&!/[?？]/.test(title)),p+' H1 '+title);
      for(const e of root.querySelectorAll('h2,h3,h4,h5,h6')){
        const guide='/zh/屋宇署清拆令指南/';
        const listing=p==='/zh/網誌/' && clean(e)===retained.get(guide) &&
          decodeURI((e.closest('a')||e.querySelector('a'))?.getAttribute('href')||'')===guide;
        editorial(listing||!/[?？]/.test(clean(e)),p+' question heading '+clean(e));
      }
      if(p==='/'||p===pairs['/']) check(clean(root.querySelector('.collection-pricing h2'))===(p==='/'?'Service Fees':'服務收費'),p+' homepage fees');
      if(p==='/'||p===pairs['/']){
        const zh=p!=='/';
        const outline=zh
          ? ['服務流程','服務收費','客戶評價','服務項目','可清走的物品','住宅及商業清場','關於 Speedy Move','香港服務地區','常見問題','棄置傢俬指南','聯絡我們']
          : ['How It Works','Service Fees','Customer Reviews','Our Services','What We Collect','Home and Business Clearance','About Speedy Move','Service Areas','Frequently Asked Questions','Removal and Disposal Guides','Contact Us'];
        check(root.querySelectorAll('h2').map(e=>clean(e).replace(/\s+/g,' ')).join('|')===outline.join('|'),p+' homepage customer journey');
        for(const [selector,terms] of [
          ['.home-clearance',zh?['2,000','兩天','交吉','送到前後']:['2,000','two days','handover','arrives']],
          ['.home-trust',zh?['本地師傅','2024','最傑出運輸服務']:['local workers','2024','Most Outstanding Moving Service']],
          ['.homepage-contact-intro',zh?['WhatsApp','相片','地區','日期']:['WhatsApp','photos','location','date']],
          ['.collection-pricing',zh?['HK$980','一張梳化或床褥','愉景灣','收據']:['HK$980','one sofa or mattress','Discovery Bay','receipts']]
        ])check(terms.every(t=>clean(root.querySelector(selector)).includes(t)),p+' retained facts '+selector);
        const faq=root.querySelector('[data-shared="faq"]');
        const expected=zh ? [
          "可以即日上門清走嗎？", "拆卸傢俬需要另外收費嗎？", "唐樓沒有升降機，也可以清走傢俬嗎？",
          "舊傢俬仍可使用，可以免費清走嗎？",
          "搬屋及棄置傢俬可以一併安排嗎？",
          "報價後可以加多幾件物品嗎？",
          "何時付款？",
          "接受哪些付款方式？",
          
        ] : [
          "Can you collect items on the same day?", "Is furniture dismantling included in the price?", "Can you collect furniture from a building without a lift?",
          "Do you collect usable furniture for free?",
          "Can I book moving and furniture disposal together?",
          "Can I add items after getting a quote?",
          "When do I pay?",
          "Which payment methods do you accept?",
          
        ];
        const rows=faq?.querySelectorAll('details')||[];
        check(clean(faq?.querySelector('h2'))===(zh?'常見問題':'Frequently Asked Questions'),p+' FAQ heading');
        check(rows.length===expected.length && rows.every((row,i)=>clean(row.querySelector('summary'))===expected[i]),p+' FAQ questions and order');
        const terms=zh ? [['一般傢俬拆卸','入牆衣櫃','固定式傢俬','另行評估及報價'],['清運費','捐贈','確認接收']] :
          [['ordinary furniture dismantling','built-in wardrobes','fixed furniture','quote separately'],['charge for collection','donate','charity']];
        terms.forEach((words,i)=>check(words.every(word=>clean(rows[1+2*i]?.querySelector('p')).includes(word)),p+' FAQ terms '+i));
        check(decodeURI(rows[3]?.querySelector("a")?.getAttribute("href")||"")===(zh?pairs["/donation/"]:"/donation/") && faq?.querySelector('a[href="'+(zh?pairs['/faq/']:'/faq/')+'"]'),p+' Donation and FAQ destinations');
        check(title===(zh?'即日清理垃圾及棄置傢俬服務':'Same-Day Junk Removal & Furniture Disposal'),p+' homepage H1');
        check(clean(doc.querySelector('title'))===(zh?'清理垃圾及棄置傢俬｜即日上門｜Speedy Move':'Same-Day Junk Removal & Furniture Disposal HK | Speedy Move'),p+' SEO title');
        check(clean(root.querySelector('.home-hero > .hero-slogan:first-child'))===(zh?'快手清走垃圾！':'We Clear Junk Fast!'),p+' hero slogan');
        check(clean(root.querySelector('.home-hero > .hero-slogan + h1 ~ .cta a[href^="https://wa.me/85298477838?text="]'))===(zh?'免費報價':'Get a Free Quote'),p+' hero action');
      }
      if(p==='/faq/'||p===pairs['/faq/']){
        const zh=p!=='/faq/';
        for(const question of (zh?['如何更改預約日期？','如何取消預約？']:['How do I reschedule my booking?','How do I cancel my booking?'])){
          const answer=root.querySelectorAll('summary').find(e=>clean(e)===question)?.closest('details');
          editorial(answer && (zh?['WhatsApp','預約日期','地址','HK$500','3 天']:['WhatsApp','booking date','address','HK$500','3 days']).every(t=>clean(answer).includes(t)),p+' retained booking contacts '+question);
        }
      }
      const questions=[];
      const officePanels=['/office-demolition/','/zh/辦公室清拆/'].includes(p) && root.querySelector('#office-faq') &&
        ['rate','scope','lease','work','proof'].flatMap((key,i)=>Array([4,2,2,3,3][i]).fill('office-'+key));
      const parentPanels=['/demolition-and-restoration/','/zh/清拆服務/'].includes(p) && root.querySelector('#parent-faq') &&
        'scope scope rates rates rates rates prep prep reinstate proof proof proof'.split(' ');
      const residentialPanels=['/home-demolition/','/zh/住宅清拆/'].includes(p) && root.querySelector('#residential-faq') &&
        root.querySelector('#residential-handover') ? ['res-prices','res-prices','res-prices','res-prices','res-scope','res-scope','res-scope','res-work','res-work','res-work','res-proof','res-proof','res-proof','res-other'] : null;
      const pricePanels=['/demolition-prices/','/zh/清拆價錢/'].includes(p) && root.querySelector('#price-faq')
        ? ['commercial','extras','extras','extras','price-proof','price-proof','price-proof'] : null;
      const housingPanels=['/public-housing-demolition/','/zh/公屋清拆/'].includes(p) && root.querySelector('#housing-faq')
        ? ['housing-pricing','housing-pricing','housing-pricing','housing-pricing','scope','scope','scope','estate','estate','proof','proof','proof'] : null;
      const junkPanels=['junk-pricing','junk-pricing','collection-scope','after-collection','after-collection'];
      const chairPanels=['/massage-chair-disposal/','/zh/棄置按摩椅/'].includes(p) && !!root.querySelector('.massage-chair-types');
      const outdoorPanels=['/outdoor-furniture-removal/','/zh/戶外傢俬棄置/'].includes(p) && root.querySelector('.outdoor-types');
      const fridgePanels=fridgePaths.includes(p) && !!root.querySelector('.fridge-types');
      const washerPanels=washerPaths.includes(p) && !!root.querySelector('.washer-types');
      const exercisePanels=['/exercise-equipment-removal/','/zh/棄置健身器材/'].includes(p) && !!root.querySelector('.exercise-types');
      const itemPanels=root.querySelector('.printer-types') ? [
        ['#printer-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Free Printer Recycling and Other Options','免費回收打印機及其他處理方法']
      ] : root.querySelector('.computer-types') ? [
        ['#computer-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Free Computer Recycling Options','免費回收電腦及顯示器']
      ] : root.querySelector('.television-types') ? [
        ['#television-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Free TV Recycling and Other Options','免費回收電視及其他處理方法']
      ] : root.querySelector('.oven-types') ? [
        ['#oven-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Other Ways to Dispose of an Oven','其他焗爐處理方法']
      ] : root.querySelector('.microwave-types') ? [
        ['#microwave-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Other Ways to Dispose of a Microwave','其他微波爐處理方法']
      ] : root.querySelector('.dishwasher-types') ? [
        ['#dishwasher-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #furniture-guides','Other Ways to Dispose of a Dishwasher','其他洗碗機處理方法']
      ] : root.querySelector('.ac-types') ? [
        ['#furniture-quote #ac-fees','How We Calculate Your Quote','收費計算方式'],
        ['#after-collection #ac-alternatives','Free Collection Eligibility','免費回收冷氣機的條件']
      ] : fridgePanels ? [
        ['#furniture-quote #fridge-fees','How We Calculate Your Quote','收費計算方式'],
        ['.fridge-types #fridge-models','Fridge and Freezer Models','常見雪櫃及冰櫃型號'],
        ['#after-collection #fridge-alternatives','Free Collection and Other Options','免費回收雪櫃及其他處理方法']
      ] : washerPanels ? [
        ['#furniture-quote #washer-fees','How We Calculate Your Quote','收費計算方式'],
        ['.washer-types #washer-models','Other washer and dryer types','其他洗衣機及乾衣機種類'],
        ['#after-collection #washer-alternatives','Free Collection and Other Options','免費回收及其他處理方法']
      ] : outdoorPanels ? [
        ['#furniture-quote #clearance-fees','Pricing Details and Additional Charges','收費詳情及額外費用'],
        ['#furniture-quote #quote-checklist','Quote Details and Service Areas','報價資料及服務地區'],
        ['.chair-row details.clearance-info','Commercial Outdoor Clearance','商用戶外空間清場'],
        ['.chair-row details.clearance-info','Other Garden Items','其他花園用品'],
        ['.table-commercial details.clearance-info','Gazebos, Pergolas and Garden Fountains','涼亭、花架及花園噴泉'],
        ['.table-commercial details.clearance-info','Repairs, Waterproofing and Moving','修補、防水及搬運安排'],
        ['#after-collection #outdoor-alternatives','Other Outdoor Furniture Disposal Options','其他處理戶外傢俬的方法']
      ] : chairPanels ? [
        ['#furniture-quote #clearance-fees','Pricing Details and Service Areas','收費詳情及服務地區']
      ] : ['/table-desk-removal/','/zh/棄置桌子與書桌/'].includes(p) && root.querySelector('.table-types') ? [
        ['#furniture-quote #clearance-fees','Additional Charges & Pricing Details','收費詳情及額外費用'],
        ['#furniture-quote #quote-checklist','Quote Details and Service Areas','報價資料及服務地區'],
        ['.table-types details.clearance-info','Other Tables and Desks','其他枱款'],
        ['.chair-row #table-access','Oversized Tables and Narrow Access','大型餐枱及狹窄通道'],
        ['.table-commercial #table-commercial','Commercial Clearance Arrangements','商業清場安排'],
        ['#after-collection #table-alternatives','Other Table and Desk Disposal Options','其他處理舊枱的方法']
      ] : ['/renovation-waste-disposal/','/zh/清理裝修廢料/'].includes(p) ? [
        ['#furniture-quote #clearance-fees','Pricing Details and Service Areas','收費詳情及服務地區'],
        ['.chair-row.sofa-commercial details.clearance-info','Commercial Renovation Waste Quote Details','商業裝修廢料報價資料']
      ] : ['/treadmill-removal/','/zh/棄置跑步機/'].includes(p) ? [
        ['#furniture-quote #clearance-fees','Pricing Details and Service Areas','收費詳情及服務地區'],
        ['.chair-row:not(.sofa-commercial) details.clearance-info','Non-Folding and Stuck Treadmills','跑步機無法摺合或卡在傾斜位置'],
        ['.chair-row.sofa-commercial details.clearance-info','Commercial Treadmill Quote Details','商用跑步機報價資料']
      ] : ['/exercise-equipment-removal/','/zh/棄置健身器材/'].includes(p) ? [
        ['#furniture-quote #clearance-fees','Pricing Details and Service Areas','收費詳情及服務地區'],
        ['.chair-row.sofa-commercial details.clearance-info','Commercial Gym Quote Details','商用健身室報價資料']
      ] : null;
      let panelIndex=0;
      for(const s of root.querySelectorAll('summary')){
        const q=clean(s),answer=s.nextElementSibling;
        if(['/unauthorized-structure-demolition/','/zh/清拆僭建物/'].includes(p) &&
          s.closest('#ubw-pricing-details,#furniture-collection-process,#ubw-credentials') && s.closest('.db-reading')){
          check(q&&clean(answer),p+' empty pricing, visit or credential panel');
          continue;
        }
        if(officePanels && s.closest('details[name]') && !s.closest('details[name="faq"]')){
          check(s.parentNode.getAttribute('name')===officePanels.shift() && !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' office information panel '+q);
          continue;
        }
        if(parentPanels && s.closest('details[name]') && !s.closest('details[name="faq"]')){
          check(s.parentNode.getAttribute('name')===parentPanels.shift() && !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' demolition information panel '+q);
          continue;
        }
        if(residentialPanels && s.closest('details[name]') && !s.closest('details[name="faq"]')){
          const group=s.parentNode.getAttribute('name');
          check(!!group && group===residentialPanels.shift() && !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' residential information panel '+q);
          continue;
        }
        if(pricePanels && s.closest('details[name]') && !s.closest('details[name="faq"]')){
          check(s.parentNode.getAttribute('name')===pricePanels.shift() && !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' pricing panel '+q);
          continue;
        }
        if(housingPanels && s.closest('details[name]') && !s.closest('details[name="faq"]')){
          const group=s.parentNode.getAttribute('name');
          check(!!group && group===housingPanels.shift() && !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' housing information panel '+q);
          continue;
        }
        if(s.closest('details.clearance-info')){
          const sofaPage = p==='/sofa-removal/' || p==='/zh/棄置梳化/';
          const mattressPage=p==='/mattress-disposal/' || p==='/zh/棄置床褥/';
          const bedPage=p==='/bed-removal/' || p==='/zh/棄置床架/';
          const panel=itemPanels?.shift();
          const approvedPanel=appliances.includes(p)
            ? !!s.closest('#furniture-quote .appliance-cost')
            : itemPanels
            ? !!panel && !!s.closest(panel[0]) && q===panel[p.startsWith('/zh/')?2:1]
            : (p==='/wardrobe-removal/' || p==='/zh/棄置衣櫃/')
            ? !!s.closest('#furniture-quote #clearance-fees,#furniture-quote #quote-checklist,.chair-row #wardrobe-access,.chair-row #wardrobe-moving,#after-collection #wardrobe-alternatives')
            : bedPage
            ? !!s.closest('#furniture-quote #clearance-fees,#furniture-quote #bed-quote-info,.bed-types #bed-special,.bed-dismantling #bed-fittings,.bedroom-clearance #bed-moving,#after-collection #bed-alternatives')
            : mattressPage
            ? !!s.closest('#furniture-quote #clearance-fees,.mattress-types #mattress-special,.mattress-replacement #mattress-frame,.mattress-condition #mattress-pests,.mattress-commercial #mattress-bulk-arrangements,#after-collection #disposal-methods')
            : sofaPage
            ? !!s.closest('#furniture-quote #clearance-fees,#after-collection #sofa-alternatives,.chair-row:not(.sofa-commercial) details#sofa-dismantling,.chair-row.sofa-commercial details#sofa-fixed-seating')
            : junk.includes(p)
            ? panelIndex<junkPanels.length && !!s.closest('#'+junkPanels[panelIndex++])
            : p in furnitureBaselines && !!s.closest('#commercial-arrangements,#after-collection,#furniture-quote,#office-dismantling');
          check(approvedPanel &&
            !!q && !/[?？]/.test(q) && !!answer && !!clean(answer),p+' clearance information panel '+q);
          continue;
        }
        if(!s.closest('.service-faq,[data-shared="faq"],.db-reading')&&!answer?.classNames.split(' ').includes('faq-a')){
          editorial(!/[?？]/.test(q),p+' question panel '+q);
          continue;
        }
        editorial(/^[^?？]+[?？]$/.test(q)&&!/(?:when and how|\band (?:how|why|when|where|what|who|can I|do I)\b|自行搬落樓或親身在場|清潔服務及完工記錄)/i.test(q),p+' split FAQ '+q);
        check(!!clean(answer),p+' empty answer '+q);
        questions.push([q,clean(answer)]);
      }
      if(officePanels)check(!officePanels.length && questions.length===9,p+' office panel and FAQ inventory');
      if(parentPanels)check(!parentPanels.length && questions.length===8,p+' demolition panel and FAQ inventory');
      if(residentialPanels)check(!residentialPanels.length && questions.length===10,p+' residential panel and FAQ inventory');
      if(pricePanels)check(!pricePanels.length && questions.length===9,p+' pricing panel and FAQ inventory');
      if(itemPanels)check(!itemPanels.length && questions.length===(fridgePanels?9:root.querySelector('.computer-types')?6:washerPanels||chairPanels?6:exercisePanels?7:5),p+' item panel and FAQ inventory');
      if(housingPanels)check(!housingPanels.length && questions.length===9,p+' housing panel and FAQ inventory');
      if(junk.includes(p)) check(panelIndex===junkPanels.length && questions.length===8,p+' Junk Removal panel and FAQ inventory');
      if(['/appliance-removal/',pairs['/appliance-removal/']].includes(p)) check(questions.length===9,p+' Appliance Removal FAQ inventory');
      total+=questions.length;
      const schemas=doc.querySelectorAll('script[type="application/ld+json"]').flatMap(e=>{const data=JSON.parse(e.text);return data['@graph']||[data]}).filter(x=>x['@type']==='FAQPage');
      if(affected){
        const id=p==='/'?'4993':require(path.join(catalogueDir,'content/body-index.json'))[p]?.id;
        const original=require('./release-scope.cjs').priorWardrobe(catalogueDir,id);
        const counts=officePanels && ['12004','9376'].includes(String(id)) ? [9,1] : parentPanels && ['5531','6796'].includes(String(id)) ? [8,1] :
          residentialPanels && ['9182','12001'].includes(String(id)) ? [10,1] : original ? [5,0] : faqByBody.get(id);
        check(counts && counts[0]===questions.length && counts[1]===schemas.length,p+' unexpected FAQ inventory');
      }
      graphs+=schemas.length;
      for(const schema of schemas){
        const entities=schema.mainEntity||[];
        check(entities.length===questions.length&&questions.every(([q,a],i)=>same(q,entities[i].name||'')&&same(a,entities[i].acceptedAnswer?.text||'')),p+' FAQ schema mismatch');
      }
    }
  }));
  // 5C-5A only. Defer future editorial rules solely for the exact 129 production
  // pages (all six snapshot fields). Any other build takes the full audit.
  const homesOnly=releaseUI && Object.keys(prior).length===129 &&
    digest(Object.entries(prior).sort(([a],[b])=>a<b?-1:1))===
      '32b8e177a19718f4147128945ea487dc65b45851451146572dd68b570de6f4b7';
  if(homesOnly) console.log('Verified 129 unchanged production pages for homepage release');
  else for(const msg of deferred) check(false,msg);
  if(!affected)check(total===871&&graphs===24,'Review FAQ inventory '+total+' questions and '+graphs+' graphs');
  console.log('Heading audit',affected?.size||urls.length,'pages',total,'FAQ items',graphs,'FAQPage graphs');
}
// Offline, opt-in. Reuse the existing demolition audit for rendered evidence and layout.
function auditServiceStrategy(){
  require('./check-order-recovery.cjs')(path.resolve(__dirname,'..'));
  const pages=require('../content/pages.json'), index=require('../content/body-index.json');
  const posts=new Set(require('../content/blog-posts.json').map(p=>p.path));
  const clean=s=>s.replace(/\s+/g,' ').trim();
  const body=r=>parse(fs.readFileSync(path.join(__dirname,'../content/bodies',index[r].id+'.html'),'utf8'));
  const guides=new Map();
  for(const p of pages){
    if(/^\/(?:zh\/天台屋清拆|rooftop-demolition)\/?$/.test(decodeURIComponent(p.path)))throw Error('Separate rooftop route '+p.path);
    if(posts.has(p.path))for(const title of [p.title,...(index[p.path]?body(p.path).querySelectorAll('h1,h2').map(h=>h.text):[])])
      if(title)guides.set(clean(title).toLowerCase(),p.path);
  }
  let failures=0,reviews=0;
  for(const [key,en,zh,headings,titles] of [
    ['housing','/public-housing-demolition/','/zh/公屋清拆/',
      ['Public Housing Demolition & Reinstatement','公屋清拆及還原服務'],
      ['Public Housing Demolition & Reinstatement Hong Kong | Speedy Move','公屋清拆及還原服務｜公屋還原收費及價目表｜Speedy Move']],
    ['ubw','/unauthorized-structure-demolition/','/zh/清拆僭建物/',
      ['Unauthorised Building Works Removal','僭建物清拆及還原工程'],
      ['Unauthorised Building Works Removal | Rooftop Costs & Removal Orders','僭建物清拆及還原工程｜天台屋清拆價錢｜屋宇署清拆令']]
  ]){
    let reference;
    for(const [i,r] of [en,zh].entries()){
      const verify=(ok,msg)=>{if(!ok){failures++;console.error('FAIL',r,msg)}};
      const review=msg=>{reviews++;console.log('REVIEW',r,msg)};
      const doc=body(r), text=clean(doc.text), all=s=>doc.querySelectorAll(s);
      verify(pairs[r]===(i?en:zh),'translation');
      verify(pages.find(p=>p.path===r)?.seoTitle===titles[i],'SEO title');
      verify(all('h1').length===1 && clean(all('h1')[0].text)===headings[i],'H1');
      const ids=all('h2').map(h=>h.id||'-');
      if(i)verify(ids.join('|')===reference,'bilingual section order');
      reference=ids.join('|');
      for(const id of ['demolition-pricing',key+'-examples',key+'-process',key+'-contractor',key+'-faq',...(key==='ubw'?['quote-checklist','rooftop','removal-order']:['housing-charges'])])
        verify(key==='ubw' && ['quote-checklist','removal-order'].includes(id)?all('#'+id).length===1:ids.filter(x=>x===id).length===1,'section '+id);
      verify(ids.indexOf('demolition-pricing')<ids.indexOf(key+'-faq') && ids.at(-1)===(key==='ubw'?'ubw-related':'housing-related'),'pricing / FAQ / contact order');
      if(key==='ubw')verify(ids.join(' ')==='ubw-process demolition-pricing rooftop ubw-examples ubw-contractor ubw-scope ubw-faq ubw-handover ubw-related' && all('[data-removal-faq] details').length===9,'UBW enquiry journey');
      if(key==='ubw')verify(/天台屋|rooftop/i.test(doc.querySelector('#rooftop')?.text||''),'rooftop heading');
      for(const fact of ['80/2010',...(key==='housing'?['HK$980','HK$12,500','300']:['HK$30–40','HK$50–70'])])
        verify(text.includes(fact),'missing '+fact);
      let faq=false,count=0;
      for(const h of all('h1,h2,h3,summary')){
        const t=clean(h.text);
        if(h.tagName==='H2')faq=h.id===key+'-faq';
        if(faq && ['H3','SUMMARY'].includes(h.tagName)){
          count++;
          if((t.match(/[?？]/g)||[]).length!==1)review('FAQ '+t);
        }
        if(guides.has(t.toLowerCase()))review('shared guide heading '+t+' '+guides.get(t.toLowerCase()));
      }
      verify(count>0,'FAQ questions');
      const seen=new Set(), prompts=new Set();
      for(const p of all('p,li')){
        const t=clean(p.text);
        if(p.querySelector('a') && clean(p.querySelector('a').text)===t)continue;
        if(t.length>=18 && seen.has(t))review('repeated '+t.slice(0,65));
        seen.add(t);
        if(!t.includes('提供完工相片') && /(?:send|傳送|提供).{0,40}(?:photo|video|相片|短片)/i.test(t))prompts.add(t);
      }
      if(prompts.size>1)review(prompts.size+' photo prompts');
      const chats=all('a').map(a=>a.getAttribute('href')||'').filter(x=>x.includes('wa.me/'));
      verify(chats.length && chats.every(x=>/^https:\/\/wa\.me\/85298477838(?:\?|$)/.test(x)),'WhatsApp destination');
      if(chats.some(x=>!new URL(x).searchParams.get('text')?.trim()))review('missing service draft');
      for(const a of all('a')){
        const href=a.getAttribute('href')||'';
        if(href.startsWith('#'))verify(all('[id]').some(h=>h.id===href.slice(1)),'anchor '+href);
      }
    }
  }
  console.log('Service strategy:',failures,'failures,',reviews,'editorial reviews');
  if(failures)process.exitCode=1;
}
async function main(){
  if(localPreflight){
    global.fetch=async()=>{throw Error('Network access during local preflight');};
    const docs=await require('./release-preflight.cjs').documents(process.cwd(),[...affected]);
    await auditHeadings(docs);
    if(errors.size)throw Error([...errors].join('\n'));
    console.log('Local preflight passed '+JSON.stringify([...affected]));
    return;
  }
  if(process.argv[2]==='--service-strategy')return auditServiceStrategy();
  if(process.argv.includes('--appliance')){
    const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
    try{for(const r of appliances)await auditAppliance(browser,r)}finally{await browser.close()}
    for(const error of errors)console.error('FAIL',error);
    if(errors.size)process.exitCode=1;
    return;
  }
  if(scopedUI && process.env.SPEEDY_AUDIT_PIPE==='1'){
    const {report,timed}=require('./release-timing.cjs');
    return report('focused-ui',async()=>{
      const input=(async()=>{
          const chunks=[];
          for await(const chunk of process.stdin)chunks.push(chunk);
          const data=JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const docs=new Map(data.documents);
          if(data.origin!==origin || docs.size!==affected.size+1 || data.documents.length!==docs.size ||
             [...affected,'/sitemap.xml'].some(p=>typeof docs.get(p)!=='string'))throw Error('Wrong audit documents');
          return {docs,reuse:data.reuse===true && origin==='https://speedy-move.com'};
      })();
      const results=await Promise.allSettled([
        timed('Browser layout and language',()=>auditReleaseUI(process.env.SPEEDY_WAIT_LAYOUT==='1' && origin==='https://speedy-move.com'?
          input.then(data=>data.reuse,()=>false):false)),
        input.then(({docs})=>timed('Heading and FAQ checks',()=>auditHeadings(docs)))
      ]);
      for(const result of results)if(result.status==='rejected')throw result.reason;
      if(errors.size)throw Error([...errors].join('\n'));
    });
  }
  if(process.argv.length===2 || releaseUI || process.argv.includes('--headings')){
    await auditHeadings();
    if(process.argv.includes('--headings')){
      for(const message of errors)console.error(message);
      if(errors.size)process.exitCode=1;
      return;
    }
  }
  if(releaseUI)return auditReleaseUI();
  if(process.argv.includes('--indexnow')){
    const {execFileSync}=require('node:child_process');
    require('./release-tests.cjs').ensure(['indexnow']);
    execFileSync(process.execPath,[path.join(__dirname,'indexnow.mjs'),'--dry-run','--all'],{stdio:'inherit'});
    return;
  }
  if(process.argv.includes('--wordpress'))return auditWordPress();
  if(process.argv.includes('--link-hover'))return auditLinkHover();
  if(process.argv.includes('--accordions')){
    const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
    try { await auditAccordionHeaders(browser); } finally { await browser.close(); }
    for(const error of errors) console.error(error);
    console.log('Accordion failures',errors.size);
    if(errors.size) process.exitCode=1;
    return;
  }
  const tokenFile='google742f32473356b21d.html';
  const expected='google-site-verification: '+tokenFile;
  const local=path.resolve(__dirname,'../public',tokenFile);
  if(!fs.existsSync(local)||fs.readFileSync(local,'utf8')!==expected)
    throw Error('Missing or changed Search Console verification file: '+local);
  if(process.argv.includes('--categories'))return categoryAudit.audit({origin,parse,pairs,chromium,inventory,fingerprint,baseline});
  if (process.argv.includes('--ai-search')) {
    await require('./check-ai-search.cjs')({origin,chromium,parse,pairs,monitorHydration,waitForSiteEffects,checkInventory(doc,html,r){
      if(!inventory[r]) return;
      const remaining=checkDisposalGraph(doc.querySelector('main'),r);
      if((r.startsWith('/zh/')?pairs[r]:r)!=='/furniture-disposal/')
        check(createHash('sha256').update(remaining.join('\n')).digest('hex')===inventory[r].schema,r+' original breadcrumb');
      check(fingerprint(html).links===inventory[r].links,r+' retained disposal links');
    }});
    if(errors.size) throw Error([...errors].join('\n'));
    return;
  }
  const target=process.argv.find(a=>a.startsWith('--compare='))?.slice(10);
  if(process.argv.includes('--verification')||target){
    const site=target??'https://speedy-move.com';
    if(!/^https:\/\/(speedy-move\.com|speedy-move-[a-z0-9-]+\.vercel\.app)$/.test(site))
      throw Error('Unexpected verification origin');
    const response=await fetch(site+'/'+tokenFile,{redirect:'manual',signal:AbortSignal.timeout(20000)});
    if(response.status!==200||await response.text()!==expected)
      throw Error('Search Console verification failed at '+site+'/'+tokenFile+' HTTP '+response.status);
    console.log('Search Console file verified at',site);
    if(!target)return;
  }
  if(process.argv.includes('--moving') || process.argv.includes('--junk')){
    const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
    try{await (process.argv.includes('--junk') ? auditJunk(browser) : auditMoving(browser))}finally{await browser.close()}
    for(const note of notes)console.warn('REVIEW',note);
    for(const error of errors)console.error(error);
    console.log(process.argv.includes('--junk')?'Junk audit:':'Moving audit:',errors.size,'failures');
    if(errors.size)process.exitCode=1;
    return;
  }
  if(process.argv.includes('--menus') || process.argv.includes('--discovery-bay')){
    const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
    try{await (process.argv.includes("--discovery-bay")?auditDiscoveryBay(browser):auditMenus(browser))}finally{await browser.close()}
    for(const error of errors)console.error(error);
    if(errors.size)process.exitCode=1;
    return;
  }
  if(process.argv[2]==='--demolition-reference')return auditDemolitionReference(process.argv[3]);
  if(process.argv[2]==='--demolition-menus')return auditDemolitionReference('menus');
  if(process.argv[2]==='--demolition-credentials')return auditDemolitionReference('credentials');
  if(process.argv[2]==='--demolition-project-cards')return auditDemolitionReference('cards');
  if(process.argv[2]==='--residential-demolition')return auditResidentialDemolition();
  if(process.argv[2]==='--contact-maps')return auditContactMaps();
  if(process.argv[2]==='--ubw-demolition')return auditDemolitionPolicies('ubw');
  if(process.argv[2]==='--office-demolition')return auditDemolitionPolicies('office');
  if(process.argv[2]==='--demolition-pricing'){await auditDemolitionPolicies('prices');return auditPricingWrap();}
  if(process.argv[2]==='--housing'){await auditDemolitionPolicies(true);return auditDemolitionLayout(true);}
  if(process.argv.includes('--demolition-policies'))return auditDemolitionPolicies();
  if(process.argv.includes('--demolition-facts') || process.argv.includes('--demolition-layout') || process.argv.includes('--demolition-parent')){
    await auditDemolitionFacts();
    if(process.argv.includes('--demolition-facts')) return;
  }
  if(process.argv.includes('--demolition-layout'))return auditDemolitionLayout();
  if(process.argv.includes('--demolition-parent'))return auditDemolitionParents();
  if(process.argv.includes('--preservation'))return auditPreservation();
  if(process.argv.includes('--outdoor')){
    await auditOutdoor();
    for(const error of errors)console.error(error);
    console.log('6 household and outdoor pages,',errors.size,'failures');
    if(errors.size)process.exitCode=1;
    return;
  }
  if(process.argv.includes('--recreation'))return auditRecreation().then(()=>{for(const error of errors)console.error(error);console.log('8 recreation pages,',errors.size,'failures');if(errors.size)process.exitCode=1;});
  if(process.argv.includes('--process-audit'))return auditProcesses();
  if(process.argv.includes('--width-audit'))return auditWidths();
  const remote=process.argv.find(a=>a.startsWith('--compare='))?.slice(10);
  if(remote){
    if(!/^https:\/\/(speedy-move\.com|speedy-move-[a-z0-9-]+\.vercel\.app)$/.test(remote))throw Error('Expected the production or staged Speedy Move origin');
    return compareRelease(remote);
  }
  console.log('Intentional differences: homepage services, story and six mobile reviews; disposal case studies, three reviews and quote checklist. Guide topics and FAQ wording vary.');
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  try{
    if(process.argv.includes('--review-links') || process.argv.length===2) await auditReviewLinks(browser);
    if(process.argv.length===2){await auditMenus(browser);await auditDiscoveryBay(browser);await auditMoving(browser)}
    const homeOnly=process.argv.includes('--homepages');
    if(!homeOnly && !process.argv.includes('--review-links') && !process.argv.includes('--main-services'))await auditCards(browser);
    if(!homeOnly && !process.argv.some(a=>['--review-links','--card-widths','--fridge','--washer','--ac','--dishwasher','--microwave','--oven','--tv','--computer','--ewaste','--printer','--main-services'].includes(a))){await auditRecreation();await auditOutdoor();}
    const targets=process.argv.includes('--review-links')?[]:homeOnly?routes.slice(0,2):process.argv.some(a=>['--card-widths','--fridge','--washer','--ac','--dishwasher','--microwave','--oven','--tv','--computer','--ewaste','--printer'].includes(a))?[]:process.argv.includes('--main-services')?[...routes.slice(0,4),...appliances]:routes;
    for(let i=0;i<targets.length;i+=2)await Promise.all(targets.slice(i,i+2).map((r,j)=>audit(browser,r,i+j).catch(e=>errors.add(r+' '+e.message))));
  }finally{await browser.close()}
  const queue=[...links];
  await Promise.all(Array.from({length:4},async()=>{
    while(queue.length){
      const [url,ids]=queue.pop();
      try{
        const res=await fetch(origin+url,{redirect:'manual',signal:AbortSignal.timeout(20000)});
        check(res.status===200,url+' HTTP '+res.status);
        const html=await res.text();
        for(const id of ids)check(html.includes('id="'+id+'"'),url+' missing #'+id);
      }catch(e){errors.add(url+' '+e.message)}
    }
  }));
  console.log('Local paths:',links.size);
  for(const x of notes)console.warn('REVIEW',x);
  for(const x of errors)console.error('FAIL',x);
  console.log(errors.size,'failures;',notes.size,'manual review items');
  if(errors.size)process.exitCode=1;
}
// Keep local checks read-only. A passing layout test alone cannot clear a stale checker.
const checkerGate=require('./check-build.cjs');
let checkerAtStart;
try { checkerAtStart=checkerGate.verifyChecker(); }
catch(error) { console.error(error.message); process.exitCode=1; }
main().then(()=>{
  if(checkerGate.verifyChecker()!==checkerAtStart)throw Error('Checker changed during the audit. Repeat the focused check.');
}).catch(e=>{console.error(e);process.exitCode=1});

// Phase 15D-9. Include translated FAQ and project routes even with different templates.
// Count the same rendered fields as the pre-edit copy inventory, including FAQ answers.
function reviewServiceReduction(main, route, baseline) {
  const text = main.querySelectorAll('p,li,tr,blockquote,h3')
    .filter(e=>e.tagName==='BLOCKQUOTE' || !e.closest('blockquote'))
    .map(e=>e.text.trim()).filter(Boolean).join(' ');
  const current = route.startsWith('/zh/') ? (text.match(/\p{Script=Han}/gu)||[]).length : (text.match(/\S+/g)||[]).length;
  const reduction = (baseline-current)/baseline;
  console.log(route, 'copy inventory', current, 'reference', baseline);
  if (reduction > .35) check(false,route+' copy reduced by over 35%. Reconcile lost details and record explicit approval before changing the reference.');
  else if (reduction > .20) console.warn('REVIEW',route,'copy reduced by over 20%. Check the retention inventory.');
}

async function auditContactMaps() {
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  const routes=['/','/furniture-disposal/','/junk-removal/','/appliance-removal/','/public-housing-demolition/','/unauthorized-structure-demolition/','/demolition-prices/','/moving/'];
  const widths=[320,375,384,390,430,494,767,768,1024,1440,494];
  let failures=0;
  try {
    const page=await browser.newPage();
    for(const route of routes.flatMap(r=>[r,pairs[r]])){
      await page.setViewportSize({width:320,height:844});
      const res=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
      if(res.status()!==200 || decodeURI(new URL(page.url()).pathname)!==route)throw Error('Unexpected map route '+route);
      const map=page.locator('[data-shared="contact-info"] .contact-map');
      await map.waitFor({state:'visible',timeout:6000});
      await page.evaluate(()=>document.fonts.ready);
      for(const width of widths){
        await page.setViewportSize({width,height:844});
        const issue=await map.evaluate(el=>{
          const box=el.getBoundingClientRect();
          const layout=el.closest('.contact-layout');
          const row=layout.getBoundingClientRect();
          const facts=layout.querySelector('.contact-facts').getBoundingClientRect();
          const viewport=document.documentElement.clientWidth;
          const mobile=innerWidth<768;
          const expected=mobile?[16,viewport-32,128]:[row.right-352,352,176];
          const actual=[box.left,box.width,box.height];
          if(actual.some((v,i)=>Math.abs(v-expected[i])>1) ||
             (mobile?box.top<facts.bottom-1:box.left<facts.right-1))return {actual,expected};
        });
        if(issue){failures++;console.error(route,width,issue);}
      }
    }
    console.log(routes.length*2,'contact routes,',widths.length,'sizes including resize back to mobile,',failures,'failures');
    if(failures)process.exitCode=1;
  } finally {await browser.close();}
}

async function auditPricingWrap() {
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  try {
    for(const route of ['/demolition-prices/','/zh/清拆價錢/']){
      const page=await browser.newPage();
      await page.goto(origin+route,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#project-track',{state:'attached'});
      await page.evaluate(()=>document.fonts.ready);
      for(const width of [320,360,375,390,414,430,431,438,559,560,767,768,799,800,1024,1440]){
        await page.setViewportSize({width,height:844});
        const issues=await page.evaluate(()=>{
          const results=[];
          if(document.documentElement.scrollWidth>innerWidth)results.push('page overflow');
          if(document.querySelectorAll('main table').length<5)results.push('missing table');
          for(const el of document.querySelectorAll('main table,main td,main th,.dp-cards a,#project-track > div')){
            if(el.clientWidth && el.scrollWidth>el.clientWidth+1)results.push(el.innerText.slice(0,25));
          }
          const walker=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
          while(walker.nextNode()){
            const node=walker.currentNode;
            for(const m of node.data.matchAll(/(?:HK\$)?\d[\d,]*(?:–\d[\d,]*)?(?:起|%|平方呎| sq ft)?|per (?:100 )?(?:linear foot|sq ft)|平方呎|直呎|sq ft/g)){
              const range=document.createRange();
              range.setStart(node,m.index);
              range.setEnd(node,m.index+m[0].length);
              const lines=[...range.getClientRects()].filter(r=>r.width);
              if(lines.some(r=>Math.abs(r.top-lines[0].top)>2))results.push(m[0]);
            }
          }
          return results;
        });
        if(issues.length){ console.error(route,width,issues); process.exitCode=1; }
      }
      console.log(route,'16 pricing layout widths checked');
      await page.close();
    }
  } finally {await browser.close();}
}

async function auditDemolitionPolicies(housingOnly=false){
  for(const route of housingOnly?[]:routes){
    const response=await fetch(new URL(route,origin),{redirect:'manual'});
    const html=await response.text();
    check(response.ok && parse(html).querySelectorAll('main .kind-grid details').length===categoryCount(route) &&
      fingerprint(html).categories===baseline[route]?.categories,route+' protected category markup');
  }
  const parents = housingOnly==='ubw'?['/unauthorized-structure-demolition/']:housingOnly==='office'?['/office-demolition/']:housingOnly==='prices'?['/demolition-prices/']:housingOnly?['/public-housing-demolition/']:Object.keys(pairs).filter(path=>path.includes('demolition') && !path.startsWith('/zh/'));
  if(!housingOnly)check(parents.length===10,'Expected ten demolition route pairs');
  const projectRecords = new Map();
  const expectedProjects = {
    '/demolition-and-restoration/':'mos tko central',
    '/home-demolition/':'whampoa kennedy mos',
    '/shop-demolition/':'hennessy pacific-shop',
    '/restaurant-demolition/':'tst-restaurant quarry tko',
    '/office-demolition/':'central new-world kwai-chung',
    '/demolition-projects/':'mos whampoa kennedy clinic hennessy pacific-shop tko tst-restaurant quarry central new-world kwai-chung'
  };
  const projectFacts = {"mos":["650","5"],"whampoa":["550","4"],"kennedy":["450","4"],"clinic":["1,500","6"],"hennessy":["1,200","7"],"pacific-shop":["1,000","7"],"tko":["1,200","5"],"tst-restaurant":["1,500","5"],"quarry":["300","4"],"central":["15,000","12"],"new-world":["5,000","8"],"kwai-chung":["3,500","6"]};
  for(const key of parents) for(const route of [key,pairs[key]]){
    const zh=route.startsWith('/zh/');
    const response=await fetch(new URL(route,origin),{redirect:'manual'});
    check(response.status===200,route+' HTTP '+response.status);
    if(!response.ok) continue;
    const doc=parse(await response.text());
    const schema=doc.querySelectorAll('script[type="application/ld+json"]').map(e=>JSON.parse(e.text));
    const main=doc.querySelector('main');
    main.querySelectorAll('script,style').forEach(e=>e.remove());
    const body=main.text.replace(/\s+/g,' ');
    const verify=(ok,msg)=>check(ok,route+' '+msg);
    const cards=main.querySelectorAll(['/public-housing-demolition/','/unauthorized-structure-demolition/','/office-demolition/'].includes(key)?'#project-track > div':'.demo-case');
    const ubwExamples=key==='/unauthorized-structure-demolition/';
    const illustrative=ubwExamples || key==='/public-housing-demolition/';
    const expected=ubwExamples?['ubw-example-roof','ubw-example-canopy']:illustrative?['housing-full','housing-partial']:(expectedProjects[key]?.split(' ')||[]);
    verify(cards.length===expected.length,'project count');
    if(ubwExamples) verify(main.querySelector('#ubw-examples')?.text.trim()===(zh?'清拆工程示例':'Example Projects') && body.includes(zh?'情境示例':'illustrative'),'UBW example labels');
    else if(illustrative) verify(main.querySelector('#housing-examples')?.text.trim()===(zh?'公屋清拆示例':'Public Housing Demolition Examples'),'housing examples heading');
    cards.forEach((card,i)=>{
      const id=expected[i], photo=card.querySelector('img')?.getAttribute('src');
      verify(photo==='/demolition/'+(illustrative?'':'case-')+id+'.webp','project photo '+id);
      const facts=card.querySelectorAll('.case-facts dd').map(v=>v.text.trim());
      const [area,days]=ubwExamples?[['300',5],['20',2]][i]||[]:illustrative?[['400',4],['300',2]][i]||[]:projectFacts[id]||[];
      if(illustrative){
        const label=card.querySelector('strong')?.text;
        if(!ubwExamples){
          const estate=(zh?['沙田瀝源邨','觀塘秀茂坪邨']:['Lek Yuen Estate, Sha Tin','Sau Mau Ping Estate, Kwun Tong'])[i];
          verify(card.querySelector('h3')?.text.includes(estate) &&
            card.querySelectorAll('dl dt').map(n=>n.text).join('|')===(zh?'清拆範圍|保留項目|交吉狀況':'Remove|Keep|Handover') &&
            card.querySelectorAll('dl dd').filter(n=>n.text.trim()).length===3 &&
            main.querySelector('#housing-examples + p')?.text.includes(zh?'圖片由 AI 生成，並非實際工程紀錄':'AI-generated illustrations and do not document completed jobs') &&
            !main.querySelector('.ph-protection'),'housing location, scope and illustration disclosure '+id);
        }
        verify(label===(zh?'約'+area+'平方呎 · 預計'+days+'個工作日':'About '+area+' sq ft · Estimated '+days+' working days') && card.querySelector('p')?.text.trim() && (ubwExamples?card.querySelector('p').text:card.querySelector('dl')?.text)?.length>25 && !/HK\$|港元/.test(card.text),'illustrative scope and timing '+id);
        return;
      }
      verify(facts.join('|')===(zh?'約'+area+'平方呎|約'+days+'個工作日':'Approx. '+area+' sq ft|About '+days+' working days'),'area and duration '+id);
      const fields=card.querySelectorAll('p strong').map(v=>v.text.trim());
      const site=['clinic','central','kwai-chung','tst-restaurant'].includes(id);
      verify(fields.join('|')===(zh?'工程要求|施工內容|'+(site?'施工安排':id==='quarry'?'地台處理':'交場安排'):'Requirements|Work carried out|'+(site?'Site arrangements':id==='quarry'?'Floor finish':'Handover')),'project fields '+id);
      const copy=card.querySelectorAll('p').filter(v=>v.querySelector('strong')).map(v=>v.text.trim()).join('|');
      const record=zh+':'+id;
      verify(!projectRecords.has(record)||projectRecords.get(record)===copy,'gallery and service project mismatch '+id);
      projectRecords.set(record,copy);
      verify(!/HK\$|港元/.test(copy),'unsupported project price '+id);
    });
    if(key==='/demolition-and-restoration/' || key==='/demolition-prices/'){
      const row=main.querySelectorAll('tr').find(el=>el.querySelector('th')?.text.trim()===(zh?'餐廳':'Restaurant'));
      const schedule=key==='/demolition-prices/' ? main.querySelector('details[name="commercial"]') : row;
      verify(row && /40[–−-]50/.test(row.text) && ['3–5','5–7','7–10'].every(term=>schedule?.text.includes(term)), 'restaurant duration bands');
      if(key==='/demolition-prices/')verify(schedule?.text.includes(zh?'風喉及隔油池另行評估':'Ducts and grease traps need separate assessment'),'restaurant specialist exclusions');
    }
    if(key==='/restaurant-demolition/'){
      const review=main.querySelector('.residential-testimonials blockquote');
      verify(review?.querySelectorAll('p')[1]?.text===(zh?'銅鑼灣餐廳清拆，油煙位同爐具幾日搞掂，現場清得乾淨，下次翻新會再搵。':'Causeway Bay restaurant strip-out: kitchen exhaust and appliances finished in a few days, site left clean. We’d use them again for the next fit-out.') && review.querySelector('strong')?.text===(zh?'陳先生':'Mr. Chan'),'original restaurant review');
      verify(main.querySelectorAll('.service-faq details').length===7,'restaurant FAQs');
      verify(schema.some(s=>s['@graph']?.some(item=>item['@type']==='FAQPage' && item.mainEntity.length===7)),'restaurant FAQ schema');
      verify(main.querySelectorAll('.project-track img').map(i=>i.getAttribute('src')).join(' ')==='/demolition/case-tst-restaurant.webp /demolition/case-quarry.webp /demolition/case-tko.webp','restaurant gallery order');
      const list=s=>main.querySelectorAll(s);
      const ids='restaurant-scope demolition-pricing restaurant-reinstatement restaurant-properties restaurant-projects restaurant-process restaurant-preparation restaurant-specialists restaurant-handover renovation-moving restaurant-contractor restaurant-testimonial restaurant-faq restaurant-related quote-checklist';
      verify(list('h2[id]').map(h=>h.id).join(' ')===ids,'restaurant section order');
      verify(list('.residential-jumps a').map(a=>a.getAttribute('href').slice(1)).join(' ')==='restaurant-scope demolition-pricing restaurant-reinstatement restaurant-projects restaurant-process restaurant-handover restaurant-contractor restaurant-faq','restaurant navigation');
      verify(list('h1').length===1 && doc.querySelector('title').text.includes(zh?'餐廳清拆還原':'Restaurant Demolition & Reinstatement'),'restaurant SEO');
      for(const [sel,n] of Object.entries({'.estate-cards article':6,'.scope-preview':6,'.shop-lease li':3,'.residential-compare tbody tr':4,'.home-property-list dt':8,'.project-track article':3,'.special-topic':6,'.contract-topic':5,'.handover-checks h3 svg':6,'.demo-quote-items li':5,'.residential-links a':3,'details[name=restaurant-rate]':4}))
        verify(list(sel).length===n,'restaurant count '+sel);
      for(const [sel,terms] of [
        ['.shop-intro',zh?['食肆清拆','轉換用途']:['restaurant strip-out','change of use']],
        ['.residential-rates',zh?['風喉','地台','排水']:['duct routes','floor thickness','drains']],
        ['.scope-check',zh?['燈槽','膠層','捲閘','霓虹','鋼架']:['light troughs','adhesive','shutters','neon','steel frames']],
        ['.shop-topics.special',zh?['延長線']:['extension leads']],
        ['.price-scroll + .estimate-scope',zh?['還原工程','專業工程','通道受限']:['reinstatement','specialist work','restricted access']],
        ['.equipment-ownership',zh?['頂手','上手租戶','設備供應商','書面同意']:['previous tenant','equipment supplier','written consent']],
        ['#restaurant-specialists',zh?['商用廚房清拆']:['Commercial kitchen strip-out']]
      ]) verify(terms.every(term=>main.querySelector(sel)?.text.includes(term)),'restaurant guidance '+sel);
      verify(body.includes(zh?'一至兩個月':'one to two months') && body.includes(zh?'覆驗':'reinspection'),'restaurant handover timing');
      verify(list('.restaurant-estimates tbody tr').length===4 && list('.restaurant-estimates tbody tr').every(row=>row.querySelectorAll('th,td').length===2),'restaurant estimate shape');
      for(const fact of ['20,000–25,000','40,000–50,000','60,000–75,000','80,000–100,000','HK$40–50','20%','WR1','FS 251','case-tko.webp','case-tst-restaurant.webp','case-quarry.webp','review-chan.webp']) verify(fact.endsWith('.webp')?list('img').some(i=>i.getAttribute('src')==='/demolition/'+fact):body.includes(fact),'restaurant fact '+fact);
      verify(list('.review-stars span').length===5 && list('.special-topic svg').length===6,'restaurant review and topics');
    }
    if(key==='/office-demolition/'){
      const list=s=>main.querySelectorAll(s);
      const ids='office-process demolition-pricing office-projects office-scope office-reinstatement office-handover office-contractor office-faq office-related';
      verify(list('h2[id]').map(h=>h.id).join(' ')===ids,'office section order');
      verify(list('.ph-nav a').map(a=>a.getAttribute('href').slice(1)).join(' ')==='office-process demolition-pricing office-projects office-scope office-reinstatement office-faq','office navigation');
      verify(list('h1').length===1 && doc.querySelector('title').text.includes(zh?'寫字樓還原工程':'Office Demolition & Reinstatement'),'office SEO');
      verify(list('h1')[0].text.replace(/\s+/g,' ').trim()===(zh?'辦公室清拆及寫字樓還原工程':'Office Demolition and Reinstatement'),'office H1 lock');
      for(const [sel,n] of Object.entries({'.uw-cards > div':6,'.office-conditions tbody tr':3,'.office-conditions th[scope=row]':3,'#office-handover + ol li':3,'details[name=office-scope]':2,'details[name=office-lease]':2,'details[name=office-work]':3,'details[name=office-lease] table tbody tr':7,'#office-properties strong':3,'details[name=office-proof]':3,'.home-venues .venue-track img':48,'#project-track > div':3,'[data-removal-faq] details':9,'.dp-related a':4,'details[name=office-rate]':4,'#office-process + ol li':3,'.uw-trust strong':3}))
        verify(list(sel).length===n,'office count '+sel);
      const facts=list('.office-estimates tbody tr').map(r=>r.querySelectorAll('th,td').map(x=>x.text.trim()).join('|'));
      const assess=zh?'按評估':'On review';
      const expected=[zh?'不足500':'Below 500','500','1,000','2,000','3,000'].map((n,i)=>
        [n,[assess,'15,000–20,000','30,000–40,000','60,000–80,000','90,000–120,000'][i],['1–3','3–5','5–7',assess,assess][i]].join('|'));
      verify(list('.office-estimates thead').some(h=>h.text.includes(zh?'港元':'HK$') && h.text.includes(zh?'平方呎':'sq ft')) && list('.office-estimates').length===1 && facts.join(';')===expected.join(';'),'office estimates and days');
      verify(body.includes(zh?'螺絲孔':'screw holes') && body.includes(zh?'牆身開孔':'wall openings') && body.includes(zh?'受損批盪':'damaged plaster'),'office repair checks');
      verify(body.includes(zh?'廢棄喉管':'redundant pipes') && body.includes(zh?'封口':'capping') && body.includes('WR1') && body.includes('FS 251'),'office specialist checks');
      verify(list('details[name=office-work]').some(x=>x.text.includes(zh?'註冊石棉顧問':'registered asbestos consultant') && x.text.includes(zh?'註冊石棉承辦商':'registered asbestos contractor')) && !body.includes(zh?'不處理石棉':'exclude asbestos'),'office asbestos specialists');
      verify(doc.querySelector('meta[name=description]')?.getAttribute('content')?.includes('HK$30–40'),'office meta estimate');
      verify(['500–999','3–5',zh?'超過1,000':'Above 1,000',zh?'分區排期':'phased schedule'].every(t=>body.includes(t)),'office scheduling bands');
      verify(body.includes('HK$5–10') && body.includes(zh?'貨𨋢':'goods lift') && body.includes(zh?'一個工作天':'one working day'),'office access and quote timing');
      for(const [i,asset] of ['central','new-world','kwai-chung'].entries()){
        const card=list('#project-track > div')[i];
        verify(card?.querySelector('img')?.getAttribute('src')==='/demolition/case-'+asset+'.webp' && card.text.includes(['15,000','5,000','3,500'][i]) && card.text.includes([12,8,6][i]+(zh?'個工作日':' working days')),'office project '+asset);
      }
      verify(list('.dp-row > img')[0]?.getAttribute('src')==='/demolition/office-price.webp','office pricing photo');
      const reviews=list('.home-reviews .google-track blockquote');
      verify(reviews.length===3 && list('.home-reviews .google-arrow').length===2 && reviews.map(card=>card.querySelector('strong')?.text.trim()).join('|')===(zh?'Gary Lui|KY Chia|Ming Chung Chan':'Gary Lui|KY Chia|Ming Chung Chan') && !body.includes('review-cheung.webp'),'office review');
      for(const term of ['HK$30–40','20%','1981','MWC 80/2010',...(zh?['架空地台','另行報價','升降機','註冊電業工程人員','機密','石棉','廢料處理記錄','一至兩個月','消防喉轆','保單','收樓相片']:['raised floors','partial demolition by item','goods lift','registered electrical workers','confidential','asbestos','waste disposal records','One to two months','sprinklers','hose reels','insurance documents','original photos'])]) verify(body.includes(term),'office retained '+term);
      verify(!/degauss|消磁/i.test(body),'unconfirmed data service');
      for(const dest of ['/carpet-removal/','/moving/office-relocation/','/furniture-disposal/','/shop-demolition/','/restaurant-demolition/']) verify(list('a').some(a=>decodeURI(a.getAttribute('href'))===(zh?pairs[dest]:dest)),'office link '+dest);
      const questions=list('[data-removal-faq] summary'), entities=schema.flatMap(x=>x['@graph']||[x]).find(x=>x['@type']==='FAQPage')?.mainEntity||[];
      verify(questions.length===9 && entities.length===9 && questions.every((q,i)=>entities[i]?.name===q.text &&
        entities[i]?.acceptedAnswer?.text===list('[data-removal-faq] .faq-a')[i]?.text.trim()),'office FAQ parity');
      const trail=schema.flatMap(x=>x['@graph']||[x]).find(x=>x['@type']==='BreadcrumbList')?.itemListElement||[];
      verify(trail.length===3 && ['/','/demolition-and-restoration/',key].every((route,i)=>
        trail[i].position===i+1 && decodeURI(new URL(trail[i].item).pathname)===(zh?pairs[route]:route)),'office breadcrumb path');
    }
    if(key==='/shop-demolition/'){
      const ids=['shop-scope','demolition-pricing','shop-reinstatement','shop-properties','shop-projects','shop-process','shop-preparation','shop-specialists','shop-handover','renovation-moving','shop-contractor','shop-faq','shop-related','quote-checklist'];
      const list=selector=>main.querySelectorAll(selector);
      verify(list('h2[id]').map(h=>h.id).filter(id=>ids.includes(id)).join()===ids.join(),'shop section sequence');
      verify(doc.querySelector('title')?.text.includes(zh?'香港商舖清拆還原｜商場、地舖及樓上舖清拆價錢':'Shop Demolition & Reinstatement Hong Kong | Prices & Timing'),'retail SEO title');
      verify(list('.residential-jumps a').map(a=>a.getAttribute('href')).join()===
        [0,1,2,4,5,8,10,11].map(i=>'#'+ids[i]).join(),'shop menu');
      for(const [sel,n] of Object.entries({'.residential-facts strong':3,'.estate-cards article .scope-preview':6,'.home-property-list dt':8,'.demo-case':2,'.demo-steps li':4,'.renovation-steps li':3,'.contract-topic':5,'.residential-links a':3,'.demo-quote-items li':5,'details[name=shop-rate]':4}))
        verify(list(sel).length===n,'shop count '+sel);
      const rows=[
        zh?['舖位或工程|參考收費','地舖|每平方呎HK$40–50','商場舖或樓上舖|現場評估','專櫃或局部清拆|按項目報價','額外還原工程|另行報價']:
          ['Premises or work|Guide price','Ground-floor shop|HK$40–50 per sq ft','Mall or upstairs shop|Site assessment','Concession or partial strip-out|By scope','Additional reinstatement|Separate quote'],
        [zh?'面積|預算費用':'Floor area|Estimated cost',...['300','500','800','1,000'].map((v,i)=>v+(zh?'平方呎':' sq ft')+'|HK$'+['12,000–15,000','20,000–25,000','32,000–40,000','40,000–50,000'][i])],
        zh?['舖位面積|工作天','不足500平方呎|2–3','500至1,000平方呎|3–5','超過1,000平方呎|5至7天或以上']:
          ['Shop size|Working days','Below 500 sq ft|2–3','500–1,000 sq ft|3–5','Over 1,000 sq ft|5–7 or longer']
      ];
      const tables=list('section:has(#demolition-pricing) table');
      verify(tables.length===3,'shop pricing table count');
      rows.forEach((expected,i)=>verify(tables[i]?.querySelectorAll('tr').map(tr=>tr.querySelectorAll('th,td').map(c=>c.text.trim()).join('|')).join(';')===expected.join(';'),'shop pricing headers, units and values '+i));
      const questions=list('.service-faq summary'), entities=schema.flatMap(x=>x['@graph']||[x]).find(x=>x['@type']==='FAQPage')?.mainEntity||[];
      verify(questions.length===8 && entities.length===8 && questions.every((q,i)=>entities[i]?.name===q.text &&
        entities[i]?.acceptedAnswer?.text===list('.service-faq .faq-a')[i]?.text.trim()),'shop FAQ parity');
      const trail=schema.flatMap(x=>x['@graph']||[x]).find(x=>x['@type']==='BreadcrumbList')?.itemListElement||[];
      verify(trail.length===3 && ['/','/demolition-and-restoration/',key].every((route,i)=>
        trail[i].position===i+1 && decodeURI(new URL(trail[i].item).pathname)===(zh?pairs[route]:route)),'shop breadcrumb path');
      verify(list('.shop-lease li strong').map(x=>x.text).join('|')===(zh?'清水舖交吉|恢復原狀|局部還原':'Bare shell|Original condition|Partial reinstatement'),'shop lease conditions');
      verify(main.querySelector('#demolition-pricing')?.text.trim()===(zh?'商舖清拆還原價錢及工期':'Shop demolition prices and duration'),'shop pricing heading');
      const ceiling=list('.estate-cards article').find(card=>card.querySelector('img')?.getAttribute('src')==='/demolition/shop-ceiling-panel.webp');
      const repairs=zh?['石膏板','木龍骨','保護','混凝土','報價']:['plasterboard','timber framing','protect','concrete repairs','quote'];
      verify(repairs.every(term=>ceiling?.querySelector('p')?.text.includes(term)),'shop ceiling scope and quoted repairs');
      const mobileScope=list('.shop-scope-note').map(x=>x.text).join(' ');
      verify([...repairs,...(zh?['試身室','固定貨架','防水層','霓虹招牌','鋁框']:['fitting rooms','fixed shelves','waterproofing','neon','aluminium frames'])]
        .every(term=>mobileScope.includes(term)),'shop redistributed scope details');
      const extras=list('details[name=shop-rate]').find(row=>row.querySelector('summary')?.text===(zh?'可能另收費的項目':'Possible extra charges'));
      const conditions=zh?['厚地台','石屎打拆','油污深度清理','大型招牌高空拆除','可能需要另行評估及報價','先徵得您同意']:
        ['thick floor slabs','removing concrete','deep grease cleaning','large signs at height','may require separate assessment and pricing','seek approval'];
      verify(conditions.every(term=>extras?.text.includes(term)),'shop conditional extras and prior approval');
      for(const route of ['/restaurant-demolition/','/office-demolition/'])
        verify(list('.residential-links a').some(a=>decodeURI(a.getAttribute('href'))===(zh?pairs[route]:route)),'shop related link '+route);
      for(const [selector,terms] of [
        ['#shop-reinstatement + .residential-compare > p',zh?['租約','業主書面要求','費用','例外','按金','索償']:['lease','landlord','who pays','exceptions','deposit','claims']],
        ['#shop-handover + .rate-band .handover-checks',zh?['已簽署','接駁位','臨時保護','每個工作天','完工及廢料處理記錄','法定證書','專業簽署','另行安排及報價','收舖相片','租務按金']:['signed list','connections','temporary protection','each working day','completion and waste disposal records','statutory certificates','professional sign-offs','quote separately','original photos','deposit']],
        ['.shop-estimates',zh?['太古廣場','夜間','7個工作天']:['Pacific Place','at night','seven working days']],
        ['.shop-intro',zh?['局部','髮廊','藥房']:['partial','salons','pharmacies']],
        ['.handover-checks',zh?['審批時間','廢料搬運路線','驗收安排','升降機保護']:['approval times','waste routes','inspection arrangements','lift protection']],
        ['.residential-rates',zh?['金屬','特殊設備']:['metal','specialist equipment']],
        ['.contract',zh?['註冊範圍','所需保障']:['registered scope','required cover']],
        ['.residential-rates',zh?['油煙管','隔油池','不銹鋼']:['exhaust ducts','grease traps','stainless steel']],
        ['.shop-note',zh?['服務公司','檔期']:['provider','availability']],
        ['#quote-checklist + .rate-band',zh?['授權','租戶','固定位置']:['authority','Tenants','fixings']],
        ['.handover-checks',zh?['已批核','收舖相片','租務按金']:['approved alteration drawings','original photos','deposit']],
        ['.special',zh?['面板','支架','螺絲孔']:['sign face','brackets','fixing holes']]
      ]) verify(terms.every(term=>list(selector).some(el=>el.text.includes(term))),'shop retained guidance '+selector);
      for(const asset of ['display-shelves','fitting-rooms','ceiling-panel','lightbox','process','handover','reinstate'])
        verify(list('img').some(el=>el.getAttribute('src')==='/demolition/shop-'+asset+'.webp' && el.getAttribute('alt')?.trim()),'shop informative photo '+asset);
      verify(['20%','HK$5–10','1981','6–10', '1,200','1,000'].every(v=>body.includes(zh?v.replace('6–10','6至10'):v)),'shop pricing and project facts');
      verify(list('.demo-case img').map(n=>n.getAttribute('src')).join()==='/demolition/case-hennessy.webp,/demolition/case-pacific-shop.webp','retail project photos');
      for(const path of ['/moving/','/junk-removal/','/furniture-disposal/','/restaurant-demolition/','/office-demolition/'])
        verify(list('a').some(a=>decodeURI(a.getAttribute('href'))===(zh?pairs[path]:path)),'shop cross-link '+path);
    }
    const terms = (en,cn) => (zh ? cn : en).every(term => body.includes(term));
    if(key==='/unauthorized-structure-demolition/'){
      const list=selector=>main.querySelectorAll(selector);
      const guide=zh?'/zh/屋宇署清拆令指南/':'/buildings-department-removal-order-guide/';
      verify(list('.uw-guide').some(a=>decodeURI(a.getAttribute('href'))===guide),'UBW linked guide');
      const article=parse(await (await fetch(new URL(guide,origin))).text()).querySelector('.post-article');
      verify(article && ['2012','2027','2011','600',zh?'不等於合法化':'legalise'].every(t=>article.text.includes(t)) && article.querySelectorAll('a').filter(a=>a.getAttribute('href')?.includes('bd.gov.hk')).length>=5,'reporting rules and references in guide');
      verify(list('.page-hero')[0]?.getAttribute('style')?.includes('/demolition/ubw-hero-14f.webp'),'UBW hero');
      const approved='ubw-rooftop-assessment ubw-price residential-rooftop ubw-example-roof ubw-example-canopy ubw-types ubw-canopy-14f ubw-balcony-14f ubw-garden-14f residential-partition ubw-landing-14f ubw-survey-14f home-hero hero'.split(' ');
      const photos=list('.how-photo img, .uw-block img');
      verify(photos.length===approved.length && photos.every((img,i)=>img.getAttribute('src')==='/demolition/'+approved[i]+'.webp' && (img.closest('.uw-cards,[aria-labelledby=ubw-related]')?img.parentNode.querySelector('h3'):img.getAttribute('alt'))),'UBW imagery');
      verify(list('.uw-included li').length===5 && !main.querySelector('.uw-included')?.closest('details'),'UBW visible quote inclusions');
      verify(main.querySelector('.uw-register a')?.getAttribute('href')==='https://www.bd.gov.hk/'+(zh?'tc':'en')+'/resources/online-tools/registers-search/registrationsearch-disclaimer.html','UBW register link');
      verify(terms(['helps assess and plan','Don’t have everything yet?'],['親自參與工程評估','資料未齊也沒問題']),'UBW owner involvement and initial enquiry');
      const asbestosAnswer=list('[data-removal-faq] .faq-a p').find(p=>/registered asbestos consultant|註冊石棉顧問/.test(p.text))?.text;
      verify(asbestosAnswer && article?.text.includes(asbestosAnswer) && !/不提供石棉清拆|does not remove asbestos/.test(article.text),'UBW guide and FAQ specialist policy');
      const drafts=root=>root.querySelectorAll('a').map(a=>a.getAttribute('href')).filter(h=>h?.startsWith('https://wa.me/85298477838?text=')).map(h=>new URL(h).searchParams.get('text'));
      const serviceDrafts=drafts(main),guideDrafts=article?drafts(article):[];
      verify(serviceDrafts.length===4 && guideDrafts.length===1 && new Set([...serviceDrafts,...guideDrafts]).size===1 &&
        (zh?['1. 相片或影片','2. 面積或圖則','3. 工程地址','4. 清拆及還原指引或政府文件']:['1. Photos or video','2. Floor area or plans','3. Property address','4. Removal and reinstatement guidelines or government documents']).every(item=>serviceDrafts[0].includes(item)),'UBW four-point quote drafts');
      verify(doc.querySelector('title')?.text===(zh?'僭建物清拆及還原工程｜天台屋清拆價錢｜屋宇署清拆令':'Unauthorised Building Works Removal | Rooftop Costs & Removal Orders'),'UBW SEO title');
      const targets=['ubw-process','demolition-pricing','rooftop','ubw-examples','ubw-contractor','ubw-scope','ubw-faq','ubw-handover'];
      const links=list('.ph-nav.residential-jumps #residential-menu a');
      verify(links.length===targets.length && targets.every((id,i)=>links[i].getAttribute('href')==='#'+id && main.querySelector('h2#'+id)), 'UBW section menu');
      verify(list('.ph-examples .project-controls button[aria-controls="project-track"]').length===2,'UBW project controls');
      for(const [sel,n] of Object.entries({'.uw-cards > div':6,'.uw-rows details':8,'#ubw-credentials > details':3,'#ubw-pricing-details > details[name=ubw-pricing]':5,'.uw-trust strong':3,'[data-removal-faq] details':9,'#pricing tbody tr':4,'#furniture-collection-process li':3}))
        verify(list(sel).length===n,'UBW count '+sel);
      verify(terms(['no minimum charge','Land Registry','25,000–35,000','20%'],['不設最低收費','土地註冊處','25,000–35,000','20%']),'UBW pricing and order follow-up');
      verify(Date.now()<Date.parse('2027-04-01T00:00:00+08:00'),'Review expired village reporting scheme');

    }
    // Phase 24P: only count links in the page body, in the correct language.
    const hub='/demolition-and-restoration/', rates='/demolition-prices/', faq='/demolition-faq/', gallery='/demolition-projects/';
    const commercial=['/restaurant-demolition/','/shop-demolition/','/office-demolition/'].includes(key);
    const housingPage=key==='/public-housing-demolition/';
    const required=key===hub ? parents.filter(k=>k!==hub) : (housingPage || key===rates) ? [] : [hub];
    if(housingPage || key===rates){
      if(key===rates) verify(main.querySelector('.home-reviews h2')?.text.trim()===(zh?'客戶評價':'Customer Reviews'),'pricing reviews heading');
      for(const dest of (housingPage ? [hub,'/locations/'] : [hub])){
        const href=zh?pairs[dest]:dest;
        const matches=a=>decodeURI(a.getAttribute('href'))===href;
        verify(doc.querySelectorAll('header a[href]').some(matches) &&
          !main.querySelectorAll('a[href]').some(matches),'keep '+href+' in navigation only, outside the service body');
      }
    }
    if(commercial || ['/home-demolition/','/public-housing-demolition/','/unauthorized-structure-demolition/'].includes(key)) required.push(rates,faq);
    if(key===faq) required.push(rates,gallery);
    if(key===gallery) required.push(rates,faq);
    if(commercial || [rates,'/home-demolition/','/unauthorized-structure-demolition/'].includes(key)) required.push(gallery);
    const anchors=main.querySelectorAll('a[href]');
    for(const dest of required){
      const href=(zh?pairs[dest]:dest)+(key==='/restaurant-demolition/' && dest===gallery?'#restaurant-projects':'');
      verify(anchors.some(a=>decodeURI(a.getAttribute('href'))===href && a.text.trim() &&
        (!(commercial || key===faq) || dest===hub || !a.closest('details'))), 'missing contextual link '+href);
    }
    if(key===gallery) verify(main.querySelectorAll('h2#restaurant-projects').length===1,'restaurant gallery target');
    if(!['/demolition-projects/','/demolition-faq/'].includes(key))
      verify(body.includes('MWC 80/2010'),'missing registration');
    if(!/shop-|restaurant-|office-|projects/.test(key))
      verify(terms(['registered asbestos consultant','registered asbestos contractor'],['註冊石棉顧問','註冊石棉承辦商']) && !body.includes(zh?'不處理石棉':'exclude asbestos removal'),'registered asbestos specialists');


    if(/prices|faq|projects|public-housing|reinstatement|restoration/.test(key))
      verify(body.includes('20%'),'missing night rate');
    // 15D-14A-23: distinguish the family, the individual and the contract issuer.

    if(/prices|public-housing|restoration/.test(key))
      verify(terms(['Our family has worked in demolition in Hong Kong since 1981'],['我們家族自1981年起在香港從事清拆工程']), 'family history');
    if(key==='/demolition-and-restoration/')
      verify(terms(['owner has over 40 years of demolition experience','two businesses have completed over 500 demolition projects'],['負責人有逾40年清拆經驗','兩家公司合計完成逾500項清拆工程']), 'personal experience and combined project count');
    verify(terms(['Speedy Move prepares the initial quote','associated company under the same management signs the demolition contract'],
      ['Speedy Move 負責初步報價及工程協調',['/unauthorized-structure-demolition/','/public-housing-demolition/',rates].includes(key)?'清拆合約由同一管理團隊營運的關聯公司跟你簽訂':'清拆合約由同一管理團隊營運的關聯公司與您簽訂','同一管理團隊']), 'initial quote and contract roles');
    verify(terms(['HK$10 million',[rates,'/unauthorized-structure-demolition/'].includes(key)?'Employees’ Compensation':'employees’ compensation','registration and insurance documents before signing or paying a deposit'],
      ['1,000萬','僱員補償','簽約或支付訂金前，可索取承建商註冊文件及保單副本']), 'both insurance types and pre-deposit documents');
    const housingExtra=zh?'額外還原及修補工程按屋邨辦事處的清單另行報價。':
      'Additional reinstatement and repairs are quoted separately based on the estate office checklist.';
    const housingScope=(zh?'300平方呎單位的起步價只涵蓋議定的全屋清拆工程。':
      'The starting price for a 300 sq ft flat covers the agreed strip-out only. ')+housingExtra;
    if(key==='/demolition-prices/'){
      const housingCard=main.querySelector('.dp-cards a')?.text || '';
      verify(main.querySelectorAll('details[name=faq]').some(d=>d.text.includes('HK$980')) && !housingCard.includes('HK$980'),'clearance minimum only in FAQ');
      verify(main.querySelector('table tbody tr')?.text.includes('300') && main.querySelector('table tbody tr')?.text.includes('12,500'),'300 sq ft full strip-out');
      verify(['12,500','300',...(zh?['局部清拆、額外還原及修補另計','屋邨清單']:['estate checklist','Partial work, extra repairs and reinstatement are quoted separately'])].every(x=>housingCard.includes(x)), 'housing price guide strip-out scope and separate repairs');
      verify(terms(['free alternative quote','agreed work and known conditions','confirm extra costs in writing','validity','instalments','final payment after inspection'],
        ['免費提供另一份報價','議定工程及已知現場情況','書面確認額外收費','有效期','分期付款','驗收後尾款']), 'quote and payment terms');
      const ratesTable=main.querySelectorAll('#partial-prices + div table')[1];
      verify(ratesTable && ratesTable.querySelectorAll('tbody tr').length===5 && ['200–300','30–40','25–50','800–1,400'].every(x=>ratesTable.text.includes(x)) && body.includes(zh?'只適用於較大型清拆工程':'only to larger projects'),'larger-project unit rates');
      const projects=main.querySelectorAll('#project-track > div');
      verify(projects.length===3 && projects.every((card,i)=>{
        const names=zh?['黃埔花園','葵涌 K83','軒尼詩道']:['Whampoa Garden','K83 Office','Hennessy Road'];
        return card.text.includes(names[i]) && card.text.includes(['550','3,500','1,200'][i]) &&
          card.text.includes([4,6,7][i]+(zh?'個工作日':' working days')) && card.text.includes((zh?'同類工程參考價：約 ':'Similar work: approx. ')+'HK$'+['26,000','112,000','54,000'][i]) &&
          card.querySelector('img')?.getAttribute('src')==='/demolition/case-'+['whampoa','kwai-chung','hennessy'][i]+'.webp';
      }) && body.includes(zh?'實際收費視乎工程範圍及現場情況':'Actual prices depend on the scope of work and site conditions') && body.includes(zh?'圖片僅供示意':'Images are illustrative'),'three portfolio projects with reference prices and with image disclosure');
      verify(['Ming Chung Chan','KY Chia','Madhu Motwani'].every(n=>main.querySelector('.home-reviews')?.text.includes(n)),'pricing reviews');
    }
    if(/prices|restoration/.test(key))
      verify((zh?/合約列明施工保養.{0,15}最長為一年/:/guarantee.{0,65}contract.{0,35}up to one year/i).test(body),'conditional guarantee');
    if (['/home-demolition/', '/public-housing-demolition/'].includes(key)) {
      const estate = key === '/public-housing-demolition/';
      const links = main.querySelectorAll('a').map(a => a.getAttribute('href'));
      const local = path => links.includes(zh ? pairs[path] : path);
      const rows = main.querySelectorAll('tbody tr').map(r => r.text);
      const has = (en, cn) => body.includes(zh ? cn : en);
      verify(local('/demolition-prices/') && local(estate ? '/home-demolition/' : '/public-housing-demolition/'), 'local pricing and housing links');
      verify(estate ? main.querySelectorAll("#furniture-collection-process ol li").length===3 && main.querySelector("#quote-checklist") : main.querySelectorAll('.demo-steps li').length === (estate?3:4) && links.includes('#quote-checklist') && main.querySelectorAll('.demo-quote-items li').length === (estate?4:5), 'process and quotation checklist');
      const count = main.querySelectorAll(estate?'[data-removal-faq] details':'.service-faq details').length;
      verify(estate ? count === 9 : count === 12, 'review housing FAQs');
      verify(body.split('12,500').length === 2 && rows.some(r => r.includes('300') && r.includes('12,500')), 'single 300 sq ft example');
      verify(has('no fixed minimum','不設最低收費') && has('Deep cleaning is quoted separately','深層清潔另行報價') && !rows.some(r => /cleaning|deeper clean|深層清潔/i.test(r)), 'partial minimum or cleaning scope');
      verify(has('area being stripped','實際清拆面積') && has(estate?'completion and disposal records':'completion and waste disposal records','完工及廢料處理記錄') && has('employees’ compensation','僱員補償'), 'access, records and insurance');
      // Retention checks supplement the section-by-section editorial review.
      const within = (selector, en, cn) => main.querySelectorAll(selector).some(node =>
        (zh ? cn : en).every(term => node.text.includes(term)));
      if (estate) {
        verify(has('screw holes','螺絲孔') && has('quoted separately','另行報價'),'repair responsibility and quote');
        verify(within('details', ['wardrobe', 'original kitchen cabinets', 'estate office'], ['衣櫃', '原有廚櫃', '屋邨辦事處']), 'tenant additions versus original fittings');
        verify(within('details', ['lift hours', 'inspect the flat', 'further repairs'], ['貨梯', '驗樓', '修補']), 'handover timing risks');
      } else {
        reviewServiceReduction(main, route, zh ? 2628 : 1569);
        verify(!main.querySelector('.flat-sequence details') && within('.flat-sequence',['registered gas contractor','water and electricity'],['註冊氣體工程承辦商','截水及截電']) &&
          within('.residential-rates details',['extra belongings','change in cost'],['額外物品','確認費用']), 'utility detail and extra collection costs');
        verify(within('.flat-sequence',['registered gas contractor','registered gas installer','employed','qualified'],['註冊氣體工程承辦商','註冊氣體裝置技工','僱用','資格']), 'gas installation trades');
        verify(within('.service-faq details',['Authorised Person','Registered Structural Engineer','Buildings Department','plans','consent','registered contractor','separately'],['認可人士','註冊結構工程師','屋宇署','圖則','同意','註冊承建商','另行報價']), 'structural removal requirements');
        verify(within('details',['full strip-out','temporarily','separated'],['全屋清拆','暫時遷出','分隔']), 'occupancy conditions');
        verify(within('.estate-cards article',['waterproofing','written quote'],['防水層','書面報價']) &&
          within('details',['written quote','walls and floors','finish'],['書面報價','牆面及地台','標準']), 'written preservation and finish requirements');
        verify(within('.residential-rates details:last-of-type p',['10 pm','7 am','20%'],['晚上10時','翌晨7時','20%']) && within('.residential-rates details:last-of-type p',['7 pm','7 am','noise permit'],['晚上7時','翌晨7時','噪音許可證']), 'separate permit hours and surcharge');
        verify(has('Estimated working days','預計工期') && main.querySelectorAll('.residential-testimonials blockquote').length===2, 'estimates and testimonials');
        // Phase 29 includes a short record entitlement in pricing and keeps the handover check below.
        verify(within('.residential-rates details:first-of-type',['standard tools','basic sweeping','completion and waste disposal records','even if','timing','approval'],['一般工具','基本清掃','完工及廢料處理記錄','施工時間延長','工期','同意費用']), 'agreed inclusions and variation approval');
        verify(within('.residential-rates details:last-of-type',['500 sq ft','raised floor','truck trips','longer carrying routes','professional fees','registered asbestos contractor'],['500平方呎','架高地台','清運車次','長距離搬運','專業費用','註冊石棉承辦商']), 'illustrative comparison and extras');
        verify(main.querySelector('.duration-note a[href="#residential-projects"]') && main.querySelector('h2#residential-projects'), 'timings link to project evidence');
        const priceRows = [...main.querySelectorAll('[aria-labelledby="home-full-prices"] tbody tr'), ...main.querySelectorAll('[aria-labelledby="home-partial-prices"] tbody tr')];
        const prices = [['300','12,500','3–5'],['500','24,000','5–7'],['800','35,000','7–10'],['12,000',zh?'喉管':'pipe removal'],['14,500',zh?'保留主結構':'Main structure retained'],['800–1,400','100',zh?'廢料處理':'waste disposal']];
        verify(priceRows.length===6 && prices.every((terms,i)=>priceRows[i].querySelector('th[scope="row"]') && terms.every(t=>priceRows[i].text.includes(t))), 'full and partial reference rows');
        const homes=main.querySelectorAll('.project-track .demo-case');
        verify(homes.length===3 && [['whampoa','550','4'],['kennedy','450','4'],['mos','650','5']].every(([photo,area,days],i)=>{
          const card=homes[i], facts=card.querySelectorAll('dd');
          return card.querySelector('img')?.getAttribute('src')==='/demolition/case-'+photo+'.webp' &&
            facts[0]?.text.includes(area) && facts[1]?.text.includes(days+(zh?'個工作日':' working days')) &&
            card.querySelectorAll('p strong').length===3 && !/HK\$|港元/.test(card.text);
        }), 'three residential projects with matching images, approximate area and duration, no historic prices');
        const sectionHas = (en, cn) => within('.estate-block', en, cn);
        verify(within('.strip-options',['Full strip-out','Partial strip-out','stonework','written agreement','partition wall','protect'],['全屋清拆','局部清拆','石材','書面協議','間隔牆','保護']) &&
          main.querySelectorAll('.strip-options h3').length===2 && main.querySelectorAll('.strip-options h3 svg[aria-hidden="true"]').length===2 &&
          main.querySelectorAll('.strip-options > img').length===1, 'two illustrated scope choices with retention conditions');
        verify(within('.residential-rates details',['Possible extra charges','same size','tiled floor','timber'],['可能另收費的項目','面積相同','地磚','木地板']) &&
          within('.residential-rates details',['separate prices'],['分項報價']), 'pricing retains waste comparison and separate prices');
        verify(!main.querySelector('.residential-compare p') && main.querySelectorAll('.residential-links a').some(a=>a.getAttribute('href')===(zh ? pairs['/public-housing-demolition/'] : '/public-housing-demolition/')), 'housing guidance in related services');
        verify(sectionHas(['landlord consent','Patching holes','floor plan'],['業主同意','填補孔洞','平面圖']), 'lease versus renovation');
        verify(sectionHas(['water and electricity','registered gas installer','drain openings','loose furniture','remaining debris'],['截水及截電','註冊氣體裝置技工','去水口','活動傢俬','其餘工程廢料']), 'on-site sequence and waste');
        verify(sectionHas(['in writing at handover','undamaged','debris','repairs','waste disposal records'],['書面提出','受損','廢料','修補','廢料處理記錄']), 'inspection and records');
        verify(within('.demo-quote-items',['personal details hidden','stairs','carrying route'],['遮蓋個人資料','樓梯','搬運通道']), 'quotation access and privacy');
        verify(within('details',['Plastering','electrical'],['批盪','水電']) && within('details',['waterproofing','separately'],['防水','另行報價']), 'trade exclusions');
        verify(local('/demolition-and-restoration/'), 'parent service link');
        for (const terms of (zh ? [['架高地台','牆身油漆'],['煮食爐','座廁','洗手盆'],['喉管','電線','承重'],['木龍骨','混凝土'],['拆件','熱水爐'],['屋宇署','結構']] : [['raised floors','paint'],['cooktops','toilets','basins'],['pipes','wiring','assessment'],['timber framing','concrete'],['dismantle','water heaters'],['Buildings Department','structural']])) {
          verify(within('.estate-cards article',terms,terms),'review card coverage '+terms.join(', '));
        }
        verify(within('.price-layout', ['full strip-out', 'one room'], ['全屋清拆', '一個房間']), 'full versus partial scope');
        verify(within('.estate-cards article', ['both layers', 'price'], ['地磚', '多拆一層', '報價']), 'layered flooring cost');
        verify(sectionHas(['protect', 'management approval', 'quieter tools', 'seal off'], ['保護', '管理處審批', '低噪音工具', '圍封']), 'approvals and site protection');
        verify(within('.residential-compare', ['Rental handover','repainting'], ['退租','髹油']) && main.querySelectorAll('.residential-compare tbody tr').length === 5, 'residential handover comparison');
        const headings = main.querySelectorAll('h2');
        verify(headings[0]?.getAttribute('id')==='residential-scope' && headings[1]?.getAttribute('id')==='demolition-pricing', 'scope then prices');
        verify(headings.filter(h=>h.text.trim()===(zh?'聯絡資料':'Contact Info')).length===1, 'single contact section');
        verify(main.querySelectorAll('h1').length===1 && within('.page-hero',['Home Demolition','renovation','handover'],['住宅清拆','裝修','退租還原']), 'residential SEO intent');
        verify(main.querySelectorAll('.residential-rates details').length===2 && main.querySelectorAll('.residential-rates .hub-actions a').length===2, 'pricing disclosures and actions');
        verify(within('.residential-rates',['government disposal fees','management deposits','third-party fees','specialist disconnection'],['政府一般處置費','管理處按金','第三方費用','截斷供應']), 'fee responsibility');
        const title=doc.querySelector('title')?.text.replaceAll('&amp;', '&');
        verify(title===(zh?'香港住宅清拆｜全屋及局部清拆・裝修清拆價錢｜Speedy Move':'Home Demolition Hong Kong | Flat Strip-Out Costs & Services'), 'residential title');
        verify(within('#demolition-pricing',['costs and timelines'],['收費及工期']) &&
          within('#strip-options',['Full and partial flat strip-outs'],['全屋清拆','局部清拆']) &&
          within('#home-handover',['renovation','rental handover'],['裝修清拆','退租還原']), 'residential search headings');
        verify(within('.flat-prep',['renovation drawings','renovator','private','Home Ownership Scheme','worker passes'],['裝修圖則','裝修師傅','私樓','居屋','出入證']) &&
          has('stair widths','樓梯闊度') && has('loading point','上落貨位'), 'property-specific access and drawing checks');
        verify(within('.project-comparison',['four working days','Ma On Shan','about five'],['約4個工作日','馬鞍山','約5個工作日']) &&
          !/450|550|650/.test(main.querySelector('.duration-note')?.text), 'compare actual durations beside projects only');
        const registerUrl='https://www.bd.gov.hk/'+(zh?'tc':'en')+'/resources/online-tools/registers-search/registrationsearch.html';
        verify(main.querySelector('.contract-review a[href="'+registerUrl+'"]') && within('.home-property-list',['corridors','stair widths'],['走廊','樓梯闊度']), 'localised contractor register and access checks');
        verify(within('.contract-review',['associated company','same management','registration and insurance documents'],['關聯公司','同一管理團隊','註冊文件及保單']), 'distinct registration holder and contractor identity');
        verify(within('.residential-facts',['Since 1981','Family experience in demolition','500+ projects','Across both companies','HK$10 million','Third-party'],['1981年','家族','逾500項','兩家公司','1,000萬港元','第三者責任']), 'attributed family, combined projects and cover');
        verify(within('.contract-review',['owner has over 40 years','3–5 people'],['負責人有逾40年','3至5人']), 'owner experience and typical crew');
        verify(within('.demo-steps',['1–2 weeks','availability','approvals'],['一至兩星期','檔期','審批']) &&
          within('.flat-prep',['applications','industrial vacuums'],['協助申請','工業吸塵機']) &&
          within('.flat-sequence',['screed','renovator'],['砂漿','裝修師傅']), 'lead time, preparation and removal depth');
        verify(within('.residential-rates details',['fixed for the agreed scope','hidden pipes','approval'],['議定範圍','暗喉','同意費用']), 'scope and change approval');
        verify(within('.service-faq details',['overseas','representative','each working day','Mandarin'],['海外','代表','每個工作日','普通話']), 'remote coordination');
        const faqItems=schema.flatMap(x=>x['@graph']||[x]).find(x=>x['@type']==='FAQPage')?.mainEntity||[];
        verify(faqItems.length===count && main.querySelectorAll('.service-faq details').every((q,i)=>
          q.querySelector('summary')?.text.trim()===faqItems[i]?.name &&
          q.querySelector('.faq-a')?.text.replace(/\s/g,'')===faqItems[i]?.acceptedAnswer?.text?.replace(/\s/g,'')), 'home FAQ schema questions and answers');
        verify(within('.service-faq details',['workmanship guarantee','contract includes','up to one year'],['合約包括施工保養','最長為一年']) &&
          within('.service-faq details',['damaged','insurance'],['損壞','保險']), 'damage and conditional guarantee');
        verify(main.querySelectorAll('.contract-review h3 svg').length===4 && within('.contract-review',['supervision','deposit','payment'],['監督','訂金','付款']), 'four contractor topics');
        verify(main.querySelectorAll('#renovation-moving + .renovation-steps li svg').length===3 &&
          within('.renovation-steps',['temporary storage','move you back','packaging'],['暫存','搬回','包裝']) &&
          within('.renovation-note',['itemised','provider'],['分項','負責公司']) &&
          ['/moving/residential-moving/','/furniture-disposal/'].every(url=>main.querySelectorAll('.renovation-steps a').some(a=>a.getAttribute('href')===(zh?pairs[url]:url))), 'localised renovation logistics');
        verify(within('.demo-case',['Ma On Shan','650','5 working days'],['馬鞍山','650','5個工作日']) && main.querySelector('.demo-case img[src="/demolition/case-mos.webp"]'), 'Ma On Shan project');
        const description=zh?'香港住宅清拆及裝修前打拆工程，包括全屋清拆、局部清拆、廚廁拆卸、地台及間隔牆拆除。查看住宅清拆價錢、預計工期及實際案例，預約免費上門評估。':'Compare home demolition prices and timelines in Hong Kong. Full and partial flat strip-outs, kitchen and bathroom removal, waste clearance and free site assessments.';
        verify(doc.querySelector('meta[name="description"]')?.getAttribute('content')===description &&
          main.querySelector('.page-hero .hero-price-link')?.getAttribute('href')==='#demolition-pricing', 'residential description and hero jump');
        const properties = main.querySelectorAll('.home-property-list dt');
        verify(headings.slice(2,5).map(h=>h.getAttribute('id')).join(',')==='strip-options,residential-properties,home-handover' &&
          properties.length===7 && main.querySelectorAll('.home-property-list dd').length===7 &&
          within('.home-property-list',['HOS','walk-ups','warranty','duplexes','Luxury','Subdivided','Public housing'],['居屋','唐樓','保養','複式','豪宅','劏房','公屋']) &&
          ['/public-housing-demolition/','/unauthorized-structure-demolition/'].every(url=>main.querySelectorAll('.home-property-list a').some(a=>a.getAttribute('href')===(zh?pairs[url]:url))), 'seven property types, order and local links');
        verify(within('.strip-options',['second-hand','previous alterations','developer-installed','route to the lift'],['二手樓','以往改動','原裝設備','搬運通道']), 'renovation and selective removal');
        const booking = main.querySelectorAll('.demo-steps li');
        const bookingTerms = zh ? [['相片','圖則','一至兩星期'],['免費','小型工程','書面報價','一個工作日','複雜'],['範圍','合約','審批'],['廢料','清單']] :
          [['photos','plans','1–2 weeks'],['free','small jobs','written quote','one working day','Complex'],['scope','contract','approvals'],['waste','list']];
        verify(booking.length===4 && bookingTerms.every((terms,i)=>terms.every(term=>booking[i].text.includes(term))) &&
          main.querySelector('.demo-steps + p a[href="#quote-checklist"]') && main.querySelector('#quote-checklist'), 'booking sequence and quotation jump');
        verify(within('.flat-prep',['designer','landlord consent','dust barriers','quieter tools','deposits','lift bookings'],['設計師','業主同意','防塵屏障','低噪音工具','按金','預約貨梯']), 'preparation responsibilities');
        verify(within('.flat-sequence',['working day','photos','progress report','delays','drain openings','recyclables'],['每個工作日','相片','進度報告','延誤','去水口','可回收']), 'daily reporting, protection and recycling');
        verify(within('.handover-checks',['authorised representative','renovator','removal depth','regardless of size','Statutory certificates','sweeping','waterproofing'],['獲授權','裝修師傅','拆除深度','不論大小','法定證書','清掃','防水']), 'joint inspection, records and finishing boundary');
        const topics=zh?['底層砂漿','防水層','防火','支架','螺絲孔','屋宇署']:['screed','waterproofing','fire protection','frames','fixing holes','Buildings Department'];
        verify(topics.every((term,i)=>main.querySelectorAll('.estate-cards article p')[i]?.text.includes(term)), 'residential scope detail by card');
        const summaries = zh ? [
          "按議定深度拆除地板、牆磚及底層砂漿。",
          "拆除廚櫃、潔具及瓷磚。",
          "檢查暗喉及電線後拆除間隔牆。",
          "拆除天花板及支架，保護原有喉管及電線。",
          "拆卸入牆衣櫃及移除電器。",
          "清拆前評估施工通道及結構要求。"
        ] : [
          "We remove tiles, paint and agreed floor layers.",
          "We strip out cabinets, fittings and tiles.",
          "We check for hidden pipes and wiring first.",
          "Pipes and wiring stay protected as panels come down.",
          "We dismantle wardrobes and remove appliances.",
          "We assess access and structural needs first."
        ];
        verify(within('.scope-checks',['layers','pipes','waterproofing','concrete','load-bearing','water heaters','Buildings Department'],['地磚','喉管','防水層','混凝土','承重','熱水爐','屋宇署']) &&
          ['/furniture-disposal/','/unauthorized-structure-demolition/'].every(url=>main.querySelectorAll('.scope-checks a').some(a=>a.getAttribute('href')===(zh?pairs[url]:url))), 'phone precautions and local service links');
        const scopeCards = main.querySelectorAll('.estate-cards article');
        verify(summaries.every((sentence,i)=>scopeCards[i]?.querySelector('.scope-preview')?.text.trim()===sentence),
          'approved mobile service summaries in scope card order');
        verify(main.querySelectorAll('.residential-links a').length===3 && main.querySelectorAll('.estate-cards article').length===6, 'service and related cards');
        verify(within('.demo-case',['Whampoa Garden','550'],['黃埔花園','550']) &&
          within('.demo-case',['Kennedy Town','Shun On Building','450'],['堅尼地城','順安大廈','450']), 'residential projects');
        verify(within('.price-layout .duration-note',['scope','access'],['工期','清拆範圍','搬運通道']) &&
          !main.querySelector('.demo-case + p:not(.cta)'), 'duration belongs with pricing');
        verify(sectionHas(['registration','insurance documents','payment dates'],['註冊資格','保單','付款日期']), 'contract verification');
        verify(within('details', ['stairs','schedule'], ['樓梯','工期']), 'access and renovation timing');
      }
      if (estate) {
        const items=main.querySelectorAll('[data-removal-faq] details');
        const questions=schema.flatMap(s=>s['@graph']||s).flatMap(s=>s['@type']==='FAQPage'?s.mainEntity:[]);
        const norm=s=>s?.replace(/\s+/g,' ').trim();
        verify(questions.length===9 && items.every((d,i)=>norm(d.querySelector('summary').text)===norm(questions[i]?.name) && norm(d.querySelector('p').text)===norm(questions[i]?.acceptedAnswer?.text)), 'FAQ schema and visible answers');
        verify(rows.some(r=>r.includes('980') && r.includes(zh?'單純清走傢俬':'Furniture collection only')) && body.split('HK$980').length===2,'furniture-only minimum');
        verify(has('With your permission','經你同意') && has('from your deposit','從按金扣除'), 'estate permission and deposit');
        verify(has('larger demolition project','大型清拆') && has('standalone','個別') && has('3–5','3至5'), 'rates scope and duration');
        for(const [i,rate] of ['200–300','200–300','30–40','25–50','800–1,400'].entries()){
          const unit=(zh?['直呎','平方呎','100平方呎']:['linear ft','sq ft','100 sq ft'])[i<2?0:i===4?2:1];
          verify(rows[4+i]?.includes('HK$'+rate) && rows[4+i].includes(unit),'unit price '+i);
        }
        for(const word of ['HK$5–10','20%','MWC 80/2010','500','1981'])verify(body.includes(word),'housing '+word);
        verify(main.querySelectorAll('#housing-scope img').length===6 && main.querySelectorAll('#renovation-moving a img').length===4 && main.querySelectorAll('#residential-menu a').length===6,'scope, services and menu');
        verify(['/home-demolition/','/moving/residential-moving/','/junk-removal/','/furniture-disposal/'].every(local),'related services');
        verify(links.some(x=>x?.startsWith('https://www.housingauthority.gov.hk/') && x.endsWith(zh?'TC.pdf':'EN.pdf')) && main.querySelectorAll('#housing-handover > details li').length===7 && main.querySelectorAll('#housing-handover > ol > li strong').length===3,'official charges and key return');
        const proof=main.querySelectorAll('details[name="proof"]');
        verify((zh?['電線','喉管','地面','升降機及走廊','另行評估']:['wiring','pipes','floor areas','lift and corridor','separately']).every(word=>proof[1]?.text.includes(word)) &&
          proof[2]?.text.includes(zh?'可預先約定提供完工相片或影片':'arrange completion photos or video in advance'),'housing protection and optional handover media');
        const comparison=main.querySelector('#housing-handover details');
        const labels=comparison?.querySelectorAll('tbody th').map(x=>x.text.trim()).join('|');
        verify(labels===(zh?'清拆|修補|清場|廢料|其他':'Removal|Repairs|Clearance|Waste|Extras') &&
          (zh?['正常損耗','門窗玻璃','屋邨辦事處','螺絲孔','瓷磚']:['wear and tear','door and window glass','estate office','screw holes','tiles']).every(term=>comparison.text.includes(term)), 'repair comparison scope and exceptions');
        const drafts=links.filter(x=>x?.startsWith('https://wa.me/')).map(x=>new URL(x).searchParams.get('text'));
        verify(drafts.length===3 && drafts.every(t=>t===drafts[0] && t?.includes(zh?'3. 屋邨名稱':'3. Estate name') && t.includes(zh?'4. 服務日期':'4. Preferred service date')), 'local four-point quote');
        verify(['Josephine Yee','Ming Chung Chan','happy shopper'].every(n=>body.includes(n)),'customer review selection');
      } else {
        verify(local('/demolition-projects/') && local('/unauthorized-structure-demolition/') && local('/furniture-disposal/'), 'specialist links');
        verify(rows.some(r => r.includes('12,000') && r.includes(zh ? '一併清拆' : 'together')) && rows.some(r => r.includes('14,500') && r.includes(zh ? '不包括廚房及浴室' : 'Excludes the kitchen and bathroom')), 'partial strip-out scope');
        for (const price of ['24,000','35,000','800–1,400']) verify(rows.some(r => r.includes(price)), 'home price '+price);
      }
    }
    const inspect=(s,label)=>{
      const requirePolicy=(ok,message)=>verify(ok,label+' '+message);
      requirePolicy(!/20 years of combined|team.{0,18}20 years|20年清拆經驗|Speedy Move (?:was founded in|since|自|成立於)\s*1981|報價單、合約、註冊文件及保單|contractor named in the quote and contract|five (?:company-owned|owned) (?:vehicles|trucks)|自有5輛|自設5架/i.test(s),'outdated experience, attribution or fleet claim');
      requirePolicy(!/24[- ]?hour after.sales|24\s*小時售後|Speedy Move.{0,10}(?:20 years|20年|註冊)/i.test(s),'unsupported claim');
      for(const m of s.matchAll(/MWC\s*80\/2010/g)){
        const prefix=s.slice(Math.max(0,m.index-180),m.index);
        const housingContractor=[rates,'/public-housing-demolition/'].includes(key) && (zh?/小型工程承建商註冊\s*$/:/Registered Minor Works Contractor\s*$/).test(prefix) && s.slice(m.index,m.index+460).includes(zh?'同一管理團隊營運的關聯公司跟你簽訂。註冊及保險均由簽約承建商持有':'associated company under the same management signs the demolition contract with you. The contracting company holds the registration and insurance');
        const namedContractor=key==='/unauthorized-structure-demolition/' && (zh?/同一管理團隊營運的關聯公司跟你簽訂。\s*小型工程承建商註冊\s*$/:/associated company under the same management signs the demolition contract with you\.\s*Registered Minor Works Contractor\s*$/).test(prefix) && s.includes(zh?'註冊及保險均由簽約承建商持有':'The contracting company holds the registration and insurance');
        const officeContractor=key==='/office-demolition/' && ((zh?/小型工程承建商註冊\s*$/:/Registered Minor Works Contractor\s*$/).test(prefix) || /Itemised Written Quote|分項書面報價/.test(prefix)) && s.includes(zh?'清拆合約由同一管理團隊營運的關聯公司與您簽訂。註冊及保險均由簽約承建商持有':'associated company under the same management signs the demolition contract with you. The contracting company holds the registration and insurance');
        requirePolicy(housingContractor || namedContractor || officeContractor || (zh?/同一管理團隊營運的關聯公司(?:與您|跟你)簽訂。該公司持有[^。]*$/:/associated company under the same management signs the demolition contract and holds[^.]*$/i).test(prefix),'registration attribution');
      }
      const checkedCopy=key==='/public-housing-demolition/' && !zh
        ? s.replace('Suspected asbestos. We can arrange a registered asbestos consultant’s assessment before work. A registered asbestos contractor handles any removal.', '')
        : ['/public-housing-demolition/','/home-demolition/',hub,rates,faq].includes(key)?s.replaceAll(zh?'如懷疑物料含石棉，我們可安排註冊石棉顧問在施工前評估。如需清拆，會由註冊石棉承辦商處理。':'If we suspect asbestos, we can arrange a specialist assessment by a registered asbestos consultant before work starts. A registered asbestos contractor handles any required removal.',''):key==='/office-demolition/'?s.replace(zh?'懷疑物料含石棉怎麼辦？':'What if we suspect asbestos?','').replaceAll(zh?'如懷疑物料含石棉，我們可安排註冊石棉顧問在施工前評估。如需清拆，會由註冊石棉承辦商處理。相關費用另行列明。':'If we suspect asbestos, we can arrange a registered asbestos consultant’s assessment before work starts. A registered asbestos contractor handles any removal. Specialist fees are listed separately.','').replaceAll(zh?'石棉':'Asbestos','').replaceAll(zh?'石棉':'asbestos',''):key==='/unauthorized-structure-demolition/'?s.replace(zh?'懷疑建材含石棉怎麼辦？':'What if I suspect asbestos?','').replace(zh?'如懷疑物料含石棉，我們可安排註冊石棉顧問評估。如需清拆，會由註冊石棉承辦商處理。':'If you suspect asbestos, we can arrange an assessment by a registered asbestos consultant. A registered asbestos contractor handles any removal.',''):s;

      requirePolicy(!/asbestos|石棉/i.test(checkedCopy),'review asbestos wording');
      for(const m of s.matchAll(/20%/g)){
        const context=s.slice(Math.max(0,m.index-65),m.index+110);
        const nightContext=s.slice(Math.max(0,m.index-125),m.index+360);
        const detailed=key==='/unauthorized-structure-demolition/' && (zh?
          ['施工須遵守大廈規定','獲准於晚上10時至翌晨7時施工，另加20%','繳付附加費不等於獲准施工','一般建築工程如使用機動設備，晚上7時至翌晨7時、星期日及公眾假期全日均須先取得有效的建築噪音許可證']:
          ['Building rules apply','Permitted work from 10pm to 7am costs 20% extra','Paying the surcharge doesn’t authorise the work','General construction using powered mechanical equipment requires a valid construction noise permit from 7pm to 7am and all day on Sundays and public holidays']
        ).every(term=>nightContext.includes(term));
        const priceNight=key===rates && (zh?['獲准夜間施工','另加20%','晚上10時至翌晨7時','施工須符合大廈規定及相關法定許可要求']:['Permitted night work','20%','10 pm to 7 am','subject to building rules and any required statutory permits']).every(t=>nightContext.includes(t));
        requirePolicy(priceNight || detailed || (zh?/獲准於晚上10時至翌晨7時施工另加20%。施工時段須符合大廈規定及相關法定許可要求/:/Permitted work between 10 pm and 7 am carries a 20% surcharge\. Working hours depend on building rules and any required statutory permits/).test(context),'night work permissions');
      }
    };
    inspect(body,'body');
    for(const el of doc.querySelectorAll('title,meta[name=description],meta[property^="og:"],meta[name^="twitter:"]'))
      inspect(el.getAttribute('content')||el.text,'metadata');
    for(const node of schema) inspect(JSON.stringify(node),'schema');
  }
  for(const error of errors) console.error(error);
  console.log(parents.length*2,'demolition policy pages;',errors.size,'failures');
  if(errors.size) process.exitCode=1;
}

async function auditDemolitionLayout(housingOnly=false) {
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  const widths=[320,390,767,768,820,899,900,1023,1024,1025,1064,1080,1108,1120,1140,1440];
  const specialists=new Set(['home','shop','office','restaurant','unauthorized-structure'].map(s=>'/'+s+'-demolition/'));
  let pages=0, pricing=0;
  try {
    const p=await browser.newPage({reducedMotion:'reduce'});
    for(const key of Object.keys(pairs).filter(k=>k.includes('demolition') && !k.startsWith('/zh/'))){
      if(housingOnly && key!=='/public-housing-demolition/')continue;
      for(const path of [key,pairs[key]]){
        await p.setViewportSize({width:1440,height:900});
        const res=await p.goto(origin+path,{waitUntil:'domcontentloaded'});
        check(res.status()===200 && decodeURI(p.url())===origin+path,path+' route');
        pages++;
        const selector='article.demolition-page .price-layout.move-offer .move-pair > .split-photo';
        const photos=p.locator(selector);
        if(key==='/demolition-prices/') check(await p.locator('main .dp-row > img').count()===3,path+' three price guide photos');
        if(specialists.has(key) && key!=='/office-demolition/' && key!=='/home-demolition/'){
          check(await photos.count()===1,path+' expected one pricing photo');
          pricing++;
        }
        if(key==='/office-demolition/' || key==='/home-demolition/'){
          check(await p.locator('main .dp-row > img').count()===1,path+' expected one pricing photo');
          pricing++;
        }
        await waitForSiteEffects(p);
        await photos.evaluateAll(async nodes=>Promise.all(nodes.map(async node=>{
          const img=node.querySelector('img');
          img.loading='eager';
          await img.decode();
        })));
        const residential=key==='/home-demolition/';
        const housing=key==='/public-housing-demolition/';
        const commercialLayout=['/restaurant-demolition/','/shop-demolition/'].includes(key);
        const officeLayout=key==='/office-demolition/';
        if(residential || housing || commercialLayout || key==='/unauthorized-structure-demolition/') {
          await p.locator('main .estate-block img').evaluateAll(nodes=>Promise.all(nodes.map(img=>{
            img.loading='eager';
            return img.decode();
          })));
        }
        for(const width of residential || commercialLayout || officeLayout ? [...widths,360,374,375,444,559,560,899,900,...(commercialLayout?[389,391,430,475]:[])] : housing ? [...new Set([...widths,360,375,389,391,426,430,767,768,799,800,959,960])] : key==='/demolition-and-restoration/' ? [...widths,360,375,430,431] : widths){
          await p.setViewportSize({width,height:(residential||commercialLayout||officeLayout) && width===320?640:(residential||commercialLayout||officeLayout) && width===390?844:900});
          await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
          if(key==='/unauthorized-structure-demolition/' && [320,390,768,1440].includes(width))
            for(const warning of await p.evaluate(serviceLayoutReview)) console.log('LAYOUT REVIEW',p.url(),width,warning);
          const issues=await p.evaluate(async selector=>{
            await document.fonts.ready;
            const problems=[];
            if(document.querySelector('#ubw-scope')){
              const cards=[...document.querySelectorAll('.uw-cards > div')];
              if(cards.filter(c=>c.offsetTop===cards[0].offsetTop).length!==(innerWidth<800?2:3))problems.push('UBW category columns');
              const photo=document.querySelector('.how-photo img');
              if(!photo || !photo.naturalWidth || !photo.src.endsWith('/ubw-rooftop-assessment.webp'))problems.push('UBW process photo');
              const contact=document.querySelector('[data-shared="contact-info"] .cta a');
              if(!contact || Math.abs(contact.getBoundingClientRect().left+contact.offsetWidth/2-document.documentElement.clientWidth/2)>2)problems.push('UBW contact alignment');
              for(const el of document.querySelectorAll('.uw-rows summary,[data-removal-faq] summary'))if(el.offsetHeight<44)problems.push('UBW disclosure size');
              for(const row of document.querySelectorAll('.uw-block'))if(Math.abs(row.offsetWidth-Math.min(document.documentElement.clientWidth-32,1088))>2)problems.push('UBW section width');
              const table=document.querySelector('#pricing table');
              if(cards.length!==6 || (innerWidth<768 && cards[0].offsetTop!==cards[1].offsetTop)) problems.push('UBW scope layout');
              if(!table || table.offsetWidth>table.parentElement.clientWidth+1 ||
                 [...table.querySelectorAll('th,td')].some(c=>parseFloat(getComputedStyle(c).fontSize)<14 || c.scrollWidth>c.clientWidth+1)) problems.push('UBW rate fit');
              if(!document.querySelector('.ph-nav.residential-jumps #residential-menu')) problems.push('missing UBW section navigation');
            }
            const contractorTopics=[...document.querySelectorAll('main .contract-topic')];
            const fivePoint=!!document.querySelector('#parent-contractor,#shop-contractor,#restaurant-contractor');
            if(fivePoint && contractorTopics.length!==5) problems.push('missing contractor topics');
            if(contractorTopics.length===5){
              const [lead,...checks]=contractorTopics, rect=e=>e.getBoundingClientRect();
              const switches=lead.parentElement.querySelectorAll('.topic-toggle');
              if(innerWidth<768){
                if(switches.length!==5 || switches[0].ariaExpanded!=='true' ||
                  [...switches].filter(b=>b.ariaExpanded==='true').length!==1 ||
                  getComputedStyle(lead).borderBottomWidth!=='0px') problems.push('contractor mobile group');
              } else {
                const icon=lead.querySelector('svg'), title=lead.querySelector('h3'), body=lead.querySelector('.topic-body');
                const [a,b,c,d]=checks.map(rect);
                if(switches.length || getComputedStyle(lead).borderBottomWidth!=='1px' ||
                  [icon,title,body].some(e=>Math.abs(rect(e).left+rect(e).right-document.documentElement.clientWidth)>2) ||
                  rect(icon).width!==32 || rect(icon).height!==32 || getComputedStyle(icon).color!=='rgb(173, 80, 0)' ||
                  getComputedStyle(title).flexDirection!=='column' || getComputedStyle(title).textAlign!=='center' ||
                  Math.abs(rect(body).width-Math.min(768,rect(lead).width))>1 ||
                  [...body.querySelectorAll('p')].some(e=>getComputedStyle(e).textAlign!=='center') ||
                  a.top<=rect(lead).bottom || a.top!==b.top || c.top!==d.top || a.left!==c.left || b.left!==d.left ||
                  a.right>=b.left || c.top<=Math.max(a.bottom,b.bottom) || Math.abs(a.width-b.width)>1 ||
                  checks.some(e=>getComputedStyle(e.querySelector('p')).textAlign==='center')) problems.push('contractor centred lead or 2x2 grid');
              }
            }
            for (const card of document.querySelectorAll('main .demo-case')) {
              const photo=card.querySelector('img'), title=card.querySelector('h3');
              const rows=[...card.querySelectorAll('dd,p strong')];
              // 15D-14E-13A — check actual rendered facts and copy across all seven pairs.
              const phone=innerWidth<768, rect=e=>e.getBoundingClientRect();
              const copy=card.querySelector(':scope > div'), facts=copy.querySelector('.case-facts');
              const style=getComputedStyle(copy), line=getComputedStyle(facts);
              const [area,time]=facts.querySelectorAll('dd'), labels=[...facts.querySelectorAll('dt')];
              const inline=!phone && (rect(facts).width>=437 || !facts.matches(':lang(en)'));
              const parentMobile=phone && !!card.closest('#project-track[aria-labelledby="parent-projects"]');
              const gap=phone?(parentMobile?6:10):14;
              if(parentMobile){
                const link=copy.querySelector('a.project-link');
                if(!link || rect(link).height<44 || rect(link).bottom>rect(card).bottom ||
                   parseFloat(style.paddingTop)!==12 || parseFloat(style.paddingBottom)!==4 ||
                   parseFloat(line.paddingTop)!==4 || parseFloat(line.paddingBottom)!==4 ||
                   (innerWidth<=430 && rect(card).height>500))
                  problems.push('main project height, spacing or service target '+title.textContent);
              }
              if(style.display!=='flex'||parseFloat(style.paddingLeft)!==(phone?16:20)||
                 Math.abs(rect(facts).top-rect(title).bottom-gap)>1||
                 Math.abs(rect(copy.querySelector('p')).top-rect(facts).bottom-gap)>1 ||
                 line.borderTopWidth!=='1px'||line.borderBottomWidth!=='1px'||line.fontSize!=='14px'||
                 labels.length!==2 || labels.some(el=>getComputedStyle(el).fontWeight!=='600'||
                   getComputedStyle(el).color===getComputedStyle(area).color) ||
                 Math.abs(rect(area).top-rect(time).top)>1 || rect(area).right>=rect(time).left ||
                 (inline && (facts.offsetHeight>48 || labels.some(el=>Math.abs(rect(el).top-rect(el.nextElementSibling).top)>1))) ||
                 (!phone && (Math.abs(rect(photo).width-rect(card).width*.45)>1||Math.abs(rect(photo).right-rect(card).right)>1)))
                problems.push('project spacing, facts or photo '+title.textContent);
              if (rows.length!==5 || rows.some(row=>!row.offsetHeight || !row.textContent.trim()) ||
                  card.scrollWidth>card.clientWidth+1 || card.scrollHeight>card.clientHeight+1)
                problems.push('project fields or clipping '+title?.textContent);
              if (innerWidth<768 && (!photo || photo.getBoundingClientRect().bottom>title.getBoundingClientRect().top+1 ||
                  Math.abs(photo.offsetHeight-photo.offsetWidth*9/16)>1))
                problems.push('project mobile photo '+title?.textContent);
            }
            if(document.documentElement.scrollWidth>innerWidth) problems.push('horizontal overflow');
            for(const card of document.querySelectorAll('main .residential-testimonials blockquote')){
              const portrait=card.querySelector('.move-person img');
              const stars=card.querySelectorAll('.review-stars span');
              if(stars.length!==5 || [...stars].some(star=>!star.offsetWidth || !star.offsetHeight) ||
                !portrait?.offsetWidth || !portrait.naturalWidth) problems.push('missing testimonial stars or portrait');
            }
            if(document.querySelector('main #office-scope') && document.querySelector('main .uw-cards')){
              const all=s=>Array.from(document.querySelectorAll('main '+s));
              if(all('.uw-cards > div').length!==6) problems.push('office card count');
              if(innerWidth<800 && all('.uw-cards > div')[0] && all('.uw-cards > div')[1] && all('.uw-cards > div')[0].offsetTop!==all('.uw-cards > div')[1].offsetTop) problems.push('office card columns');
              for(const el of document.querySelectorAll('main .uw-rows summary, main [data-removal-faq] summary')) if(el.offsetHeight<44) problems.push('office disclosure size');
              for(const row of document.querySelectorAll('main .uw-block')) if(Math.abs(row.offsetWidth-Math.min(document.documentElement.clientWidth-32,1088))>2) problems.push('office section width');
            }
            if(document.querySelector('main #restaurant-scope')){
              const restaurant=true;
              const all=s=>Array.from(document.querySelectorAll('main '+s)),phone=innerWidth<768;
              const rect=s=>all(s)[0].getBoundingClientRect();
              const columns=s=>getComputedStyle(all(s)[0]).gridTemplateColumns.split(' ').length;
              if(columns('.home-property-list')!==(innerWidth>=390?2:1)||columns('.estate-cards')!==(innerWidth>=900?3:2)) problems.push((restaurant?'restaurant ':'office ')+'grid');
              if(all('.scope-preview').filter(e=>e.offsetHeight).length!==(phone?6:0) || all('.estate-cards article p').filter(e=>e.offsetHeight).length!==(phone?0:6)) problems.push((restaurant?'restaurant ':'office ')+'summaries');
              if(all('.estate-block img').some(i=>!i.naturalWidth)||all('.estate-block td').some(td=>parseFloat(getComputedStyle(td).fontSize)<14)) problems.push((restaurant?'restaurant ':'office ')+'image or table text');
              if(restaurant){
                const note=all('.scope-check')[0], panel=note?.closest('details');
                if(!panel) problems.push('missing scope checklist');
                else {
                  const opened=panel.open;
                  panel.open=true;
                  if(!!note.offsetHeight!==phone || note.scrollWidth>note.clientWidth+1) problems.push('restaurant checklist visibility');
                  panel.open=opened;
                }
              }
              const groups=(restaurant?['.special','.contract','.restaurant-management']:['.special','.contract']).map(s=>all(s+' .topic-toggle'));
              const active=g=>g.filter(t=>t.ariaExpanded==='true');
              for(const [i,g] of groups.entries()){
                if(g.length!==(phone?[restaurant?6:4,5,3][i]:0)) problems.push((restaurant?'restaurant ':'office ')+'toggle count');
                if(!phone)continue;
                if(active(g).length!==1||active(g)[0]!==g[0])problems.push((restaurant?'restaurant ':'office ')+'initial topic');
                for(const t of g){
                  if(t.ariaExpanded!=='true')t.click();
                  if(active(g).length!==1||active(g)[0]!==t||!document.getElementById(t.getAttribute('aria-controls'))?.offsetHeight||groups.some(other=>other!==g && active(other)[0]!==other[0])) problems.push((restaurant?'restaurant ':'office ')+'independent disclosures');
                }
                if(g[0]?.ariaExpanded==='false')g[0].click();
              }
              if (document.documentElement.lang.startsWith('zh')) {
                // Measure the final characters across inline wrappers after fonts load.
                const checkEnding = el => {
                  if (!el.offsetHeight) return;
                  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
                  const range=document.createRange(), chars=[];
                  while(walker.nextNode()) {
                    const node=walker.currentNode;
                    for(let i=0;i<node.length;i++) {
                      if(!node.data[i].trim()) continue;
                      range.setStart(node,i);
                      range.setEnd(node,i+1);
                      const box=range.getBoundingClientRect();
                      if(box.width) chars.push({y:box.y,letter:node.data[i]});
                    }
                  }
                  if(!chars.length) return;
                  const last=chars.at(-1).y;
                  if(Math.abs(chars[0].y-last)<3) return;
                  const tail=chars.filter(c=>Math.abs(c.y-last)<3).map(c=>c.letter).join('');
                  if(/^[一-鿿]?[。！？、，：；]*$/.test(tail))
                    problems.push((restaurant?'restaurant ':'office ')+'isolated ending '+el.textContent.slice(-16));
                };
                all('article.demolition-page :is(h1,h2,h3,p,summary,.scope-preview)').forEach(checkEnding);
                for(const item of all('details[name=office-rate], main details[name=restaurant-rate], main .service-faq details')) {
                  const wasOpen=item.open;
                  item.open=true;
                  item.querySelectorAll('p').forEach(checkEnding);
                  item.open=wasOpen;
                }
                if(phone) {
                  for(const toggle of groups[0]) {
                    if(toggle.ariaExpanded!=='true') toggle.click();
                    document.getElementById(toggle.getAttribute('aria-controls')).querySelectorAll('p').forEach(checkEnding);
                  }
                  if(groups[0][0].ariaExpanded!=='true') groups[0][0].click();
                }
              }
              if(all(':is(.restaurant-estimates,.office-estimates)').length!==1 || all(':is(.restaurant-estimates,.office-estimates) th, main :is(.office-estimates,.restaurant-estimates) td').some(c=>c.scrollWidth>c.clientWidth+1 || parseFloat(getComputedStyle(c).fontSize)<14)) problems.push((restaurant?'restaurant ':'office ')+'estimate fit');
              if(phone && (rect('.move-pair img').top<rect('.move-pair table').bottom-1||rect('.residential-rates').top-rect('.move-pair img').bottom>25||rect('.project-track').scrollWidth<rect('.project-track').width*2.9))problems.push((restaurant?'restaurant ':'office ')+'pricing or carousel');
              if(innerWidth<900)for(const id of [restaurant?'restaurant-preparation':'office-preparation','quote-checklist'])if(rect('#'+id+' + div > img').top<rect('#'+id+' + div > div').bottom-1)problems.push((restaurant?'restaurant ':'office ')+'mobile order '+id);
            }
            if(document.querySelector('main #shop-scope')){
              const all=s=>Array.from(document.querySelectorAll('main '+s));
              const wong=all('#shop-testimonial + .residential-testimonials blockquote');
              if(wong.length!==1 || wong[0].querySelector('img')?.getAttribute('src')!=='/demolition/review-wong.webp' ||
                !/Mr\. Wong|王經理/.test(wong[0].innerText)) problems.push('shop review attribution');
              const phone=innerWidth<768;
              if(all('.contract .topic-toggle').length!==(phone?5:0) || all('.special .topic-toggle').length!==(phone?4:0)) problems.push('shop disclosures');
              const compact=innerWidth<900;
              const box=s=>all(s)[0].getBoundingClientRect();
              if(all('#shop-scope ~ details,#shop-scope ~ div details').length || !all('#shop-scope + .shop-intro + .estate-cards').length)
                problems.push('isolated scope disclosure or missing intro');
              const types=all('.home-property-list > div');
              if(types.length!==8 || all('.home-property-list dt svg').length!==8 ||
                types.some((x,i)=>i && (Math.abs(x.offsetTop-types[i-1].offsetTop)<2)!==(innerWidth>=390 && i%2===1)))
                problems.push('shop type grid');
              for(const row of types){
                const copy=row.querySelector('dd');
                if(!!copy.querySelector('.small-copy')?.offsetHeight!==phone ||
                  !!copy.querySelector('.wide-copy')?.offsetHeight===phone ||
                  copy.scrollWidth>copy.clientWidth+1 ||
                  (phone && innerWidth>=390 && (getComputedStyle(copy).paddingInlineStart!=='0px' ||
                    copy.offsetHeight>4.1*parseFloat(getComputedStyle(copy).lineHeight))))
                  problems.push('shop type summary fit');
              }
              for(const cls of ['shop-prep-full','shop-prep-short']){
                const paragraphs=all('.'+cls);
                if(paragraphs.length!==3 || paragraphs.some(x=>!!x.offsetHeight!==(cls==='shop-prep-short'?phone:!phone)))
                  problems.push('shop preparation copy '+cls);
              }
              const cards=all('.estate-cards article');
              if(cards.length!==6 || cards.some(card=>!!card.querySelector('.scope-preview')?.offsetHeight!==phone ||
                !!card.querySelector('p')?.offsetHeight===phone)) problems.push('shop scope breakpoint');
              const notes=all('.shop-scope-note');
              const firstOpen=selector=>all(selector).every((t,i)=>t.ariaExpanded===String(i===0));
              if(phone && (!firstOpen('.contract .topic-toggle') || !firstOpen('.special .topic-toggle')))
                problems.push('shop first topic per section');
              if(phone) for(const toggle of all('.special .topic-toggle')){
                if(toggle.ariaExpanded!=='true') toggle.click();
                if(!firstOpen('.contract .topic-toggle')) problems.push('specialist changed contractor');
                const panel=document.getElementById(toggle.getAttribute('aria-controls'));
                if(!panel?.offsetHeight || panel.scrollWidth>panel.clientWidth+1 ||
                  all('.special [aria-expanded=true]').length!==1 ||
                  [...panel.querySelectorAll('.shop-scope-note')].some(x=>!x.offsetHeight || x.scrollWidth>x.clientWidth+1))
                  problems.push('shop specialist opening or scope retention');
              }
              if(phone){
                const [first,second]=all('.contract .topic-toggle');
                second?.click();
                if(second?.ariaExpanded!=='true' || all('.contract .topic-toggle[aria-expanded=true]').length!==1 ||
                  all('.special .topic-toggle').at(-1)?.ariaExpanded!=='true') problems.push('contractor group independence');
                first?.click();
                const specialist=all('.special .topic-toggle')[0];
                if(specialist?.ariaExpanded==='false') specialist.click();
              }
              if(notes.length!==8 || notes.some(x=>!x.closest('.special-topic, details[name=shop-rate]')))
                problems.push('shop mobile scope destinations');
              if(phone) for(const row of all('details[name=shop-rate]:has(.shop-scope-note)')){
                row.open=true;
                if([...row.querySelectorAll('.shop-scope-note')].some(x=>!x.offsetHeight || x.scrollWidth>x.clientWidth+1))
                  problems.push('shop price disclosure scope retention');
                row.open=false;
              }
              for(const [id,count] of [['preparation',3],['handover',3],['contractor',5]]){
                const icons=all('#shop-'+id+' + div h3 svg');
                if(icons.length!==count || icons.some(x=>!x.getBoundingClientRect().width || x.getAttribute('aria-hidden')!=='true'))
                  problems.push('shop icons '+id);
              }
              if(!compact && box('#shop-preparation + div img').right>box('#shop-preparation + div .handover-checks').left)
                problems.push('shop preparation photo side');
              const table=box('.move-pair table');
              if(table.top-box('#demolition-pricing').top>340 ||
                !all('.move-pair p strong')[0]?.textContent.includes('HK$40–50') ||
                (innerWidth<1024 && box('.move-pair .split-photo').top<table.bottom-1))
                problems.push('shop first rate or photo order');
              if(phone){
                const photo=box('.move-pair .split-photo img');
                const gap=box('.shop-estimates h3').top-photo.bottom;
                if(!photo.height || gap<15 || gap>25 || table.top-box('.move-pair h3 + p').bottom<7)
                  problems.push('shop pricing introduction or photo spacing');
                if(all('#shop-handover + .rate-band .handover-checks p').filter(p=>p.offsetHeight).length!==3)
                  problems.push('shop handover guidance missing');
              }
              const estimates=all('.shop-estimates table');
              if(estimates.length!==2 || (Math.abs(estimates[0].getBoundingClientRect().top-estimates[1].getBoundingClientRect().top)<2)===phone)
                problems.push('shop estimate and duration alignment');
              if(compact) for(const id of ['shop-preparation','quote-checklist']){
                const row='#'+id+' + .rate-band';
                if(box(row+' > img').top<box(row+' > div').bottom-1) problems.push(id+' stacked order');
              }
              if(innerWidth<900 && box('#shop-process + .rate-band img').width>561) problems.push('shop process photo too wide');
              const questions=all('.service-faq summary');
              if(all('.special li strong').length!==6 || all('.special h3 svg').length!==4 || all('.service-faq .faq-topic').length ||
                questions.length!==8 || questions.some(x=>x.offsetHeight<44 || getComputedStyle(x).paddingBlock!=='16px') ||
                box('.service-faq').height>(innerWidth<375?825:740)) problems.push('shop specialist labels or collapsed FAQ density');
              if(!phone){
                const heights=all('.special .topic-body').map(x=>x.offsetHeight);
                if(Math.abs(heights[2]-heights[3])>120) problems.push('shop specialist column imbalance');
              }
              if(all('.estate-cards article').filter(x=>x.offsetTop===all('.estate-cards article')[0].offsetTop).length!==(innerWidth<900?2:3)) problems.push('shop scope columns');
              if(all('table td').some(x=>parseFloat(getComputedStyle(x).fontSize)<14||x.scrollWidth>x.clientWidth+1)) problems.push('shop table readability');
              if(all('.demo-case').length!==2||all('.project-controls').some(x=>!!x.offsetHeight!==phone)) problems.push('shop carousel');
            }
            if(document.querySelector('main #housing-charges')){
              for(const [sel,count,cols] of [['#housing-scope',6,3],['#renovation-moving',4,4],['#project-track',2,2]]){
                const grid=document.querySelector(sel);
                const cells=[...grid.children];
                const n=innerWidth>=800?cols:2;
                if(sel==='#project-track'){
                  const arrows=[...document.querySelectorAll('.project-controls button')];
                  const photo=grid.querySelector("img").getBoundingClientRect();
                  if(innerWidth<800 && arrows.some(b=>Math.abs(b.getBoundingClientRect().top+20-photo.top-photo.height/2)>2)) problems.push("housing arrow alignment");
                  if(arrows.length!==2 || arrows.some(b=>innerWidth<800 ? b.offsetWidth!==40 || b.offsetHeight!==40 : b.offsetWidth!==0)
                    || Math.abs(grid.scrollWidth-grid.clientWidth*(innerWidth<800?2:1))>2) problems.push('housing example controls or slide widths');
                }
                if(cells.length!==count || cells.filter(c=>c.offsetTop===cells[0].offsetTop).length!==n ||
                  cells.some(c=>c.scrollWidth>c.clientWidth+1) || Math.abs(grid.getBoundingClientRect().left-(innerWidth-grid.offsetWidth)/2)>2)
                  problems.push(sel+' layout');
              }
              if([...document.querySelectorAll('main table :is(th,td)')].some(c=>c.offsetWidth && (parseFloat(getComputedStyle(c).fontSize)<13 || c.scrollWidth>c.clientWidth+1))) problems.push('housing table fit');
              const gap=document.querySelector('#quote-checklist h2').getBoundingClientRect().top-document.querySelector('#renovation-moving').getBoundingClientRect().bottom;
              if(Math.abs(gap-40)>1) problems.push('housing contact gap '+gap);
              if([...document.querySelectorAll('.uw-rows summary')].some(el=>el.offsetHeight<48 || /[?？]/.test(el.textContent))) problems.push('housing accordion labels or height');
              const quotes=[...document.querySelectorAll('main a[href*="wa.me"],.whatsapp-float')];
              if(quotes.length!==4 || quotes.some(a=>a.href!==quotes[0].href || a.offsetHeight<44)) problems.push('housing quote actions');
              if(getComputedStyle(document.querySelector('.residential-jumps')).position!=='sticky' ||
                [...document.querySelectorAll('#residential-menu a')].some(a=>a.offsetHeight<44 || !document.querySelector(a.hash)))
                problems.push('housing sticky navigation');
            }
            if(document.querySelector('main #residential-scope')){
              const centred=(el,limit)=>{
                const rect=el.getBoundingClientRect();
                if(Math.abs(rect.width-Math.min(limit,document.documentElement.clientWidth-32))>1 ||
                  Math.abs(rect.left+rect.right-document.documentElement.clientWidth)>2)
                  problems.push(el.className+' width '+rect.width);
              };
              document.querySelectorAll('main .rate-band,main .estate-cards,main .residential-links,main .price-layout .move-pair').forEach(el=>centred(getComputedStyle(el).display==="contents" ? el.querySelector(".price-scroll") : el,1088));
              document.querySelectorAll('main .residential-compare').forEach(el=>centred(el,896));
              document.querySelectorAll('main .residential-rates,main .residential-rates table').forEach(el=>centred(el,1088));
              for(const el of document.querySelectorAll('main .price-scroll, main .residential-compare,main .residential-links a')){
                if(el.scrollWidth>el.clientWidth+1) problems.push('residential content overflow');
              }
              const tables=[...document.querySelectorAll('main .move-prices')];
              if(tables.length!==3 || tables.some(table=>[...table.querySelectorAll('td,th')].some(cell=>
                parseFloat(getComputedStyle(cell).fontSize)<13 || cell.scrollWidth>cell.clientWidth+1)))
                problems.push('minimum table type or cell overflow');
              const first=document.querySelector('main .flat-sequence h3');
              const utilities=first?.nextElementSibling;
              const gas=utilities?.nextElementSibling;
              if(!utilities?.matches('p') || !gas?.matches('p') || !gas.nextElementSibling?.matches('h3') ||
                !/water and electricity|截水及截電/.test(utilities.innerText) ||
                !/registered gas installer|註冊氣體裝置技工/.test(gas.innerText) ||
                [utilities,gas].some(el=>!el.offsetHeight || el.scrollHeight>el.clientHeight+1))
                problems.push('Step 1 utility and gas guidance must be visible before Step 2');
              const notes=document.querySelector('main .scope-checks summary');
              if(!notes || (innerWidth<768 ? notes.offsetHeight<44 : notes.offsetHeight!==0))
                problems.push('mobile precautions visibility');
              const jumps = [...document.querySelectorAll('main .residential-jumps a')];
              const targets = ['residential-scope','demolition-pricing','residential-projects','residential-process','residential-contractor','residential-faq'];
              const menu=document.querySelector('main .residential-jumps');
              const row=menu.querySelector('#residential-menu');
              if(getComputedStyle(menu).position!=='sticky' || menu.querySelector('button') ||
                (innerWidth<768 && (getComputedStyle(row).overflowX!=='auto' ||
                  jumps.some(a=>a.offsetTop!==jumps[0].offsetTop)))) problems.push('sticky horizontal section menu');
              if(jumps.length!==6 || jumps.some((a,i)=>a.hash!=='#'+targets[i] || !document.getElementById(targets[i]) ||
                a.getBoundingClientRect().height<44 || a.scrollWidth>a.clientWidth+1)) problems.push('residential shortcuts');
              const quote = document.querySelector('main #quote-checklist + .rate-band .cta a');
              const contact = document.querySelector('main .contact-zh h2, main [data-shared="contact-info"] h2');
              const quotePhoto = document.querySelector('main #quote-checklist + .rate-band > img');
              const quoteBottom = Math.max(quote?.getBoundingClientRect().bottom ?? 0, quotePhoto?.getBoundingClientRect().bottom ?? 0);
              if(!quote || !quotePhoto || !contact || Math.abs(contact.getBoundingClientRect().top-quoteBottom-(innerWidth<768?40:64))>2)
                problems.push('quote to contact spacing');
              const bounds=e=>e.getBoundingClientRect();
              const one=s=>document.querySelector('main '+s);
              const all=s=>[...document.querySelectorAll('main '+s)];
              const actions=all('.furniture-hero-actions a');
              if(actions.length!==2 || actions.some(a=>bounds(a).height>48 || bounds(a).height<44) ||
                (innerWidth<375 && bounds(actions[0]).bottom>bounds(actions[1]).top)) problems.push('hero action wrapping');
              const images=all('.estate-block img');
              if(images.some(img=>!img.naturalWidth || +img.getAttribute('width')!==img.naturalWidth ||
                +img.getAttribute('height')!==img.naturalHeight)) problems.push('missing or inaccurate image dimensions');
              const facts=all('.residential-facts span');
              if(facts.length!==3 || facts.some(el=>Math.abs(bounds(el).top-bounds(facts[0]).top)>1 ||
                el.scrollWidth>el.clientWidth+1 || el.parentElement.scrollWidth>el.parentElement.clientWidth+1))
                problems.push('family, project and insurance label alignment');
              const scope=all('.estate-cards article');
              if(all('.flat-prep h3 svg').length!==3 || all('.flat-sequence h3').length!==3 ||
                all('.case-facts dd').length!==6 || !one('.move-pair h3') ||
                !one('.residential-rates details:nth-of-type(2)').textContent.includes('20%')) problems.push('residential pricing, project facts or process');
              const related=all('.residential-links a > img');
              const sidePhotos=all(':is(.rate-band, .split-photo) > img');
              const scopePhotos=all('.estate-cards article > img');
              if(sidePhotos.length!==8 || scopePhotos.length!==6) problems.push('home demolition photo inventory: '+sidePhotos.length+' side, '+scopePhotos.length+' scope');
              for(const photo of [...sidePhotos,...scopePhotos,...(innerWidth<768?[]:related)]){
                const {width,height}=bounds(photo);
                if(!width || Math.abs(height-width*2/3)>1 || getComputedStyle(photo).objectFit!=='cover')
                  problems.push('expected 3:2 cover for '+photo.getAttribute('src')+' at '+width+' x '+height);
              }
              const steps=all('.renovation-steps li').map(el=>bounds(el));
              if(steps.length!==3 || steps.slice(1).some((r,i)=>innerWidth<768 ? r.top<steps[i].bottom : Math.abs(r.top-steps[0].top)>1 || r.left<steps[i].right)) problems.push('renovation step layout');
              const comparison=one('.project-comparison'), deck=one('.project-deck');
              if(!comparison || !deck || Math.abs(bounds(comparison).width-bounds(deck).width)>1 ||
                bounds(comparison).bottom>bounds(deck).top) problems.push('project comparison alignment');
              const rateTable=one('.price-layout .price-scroll'), ratePic=one('.price-layout .split-photo');
              if(innerWidth<768 && rateTable && ratePic && bounds(rateTable).top-bounds(ratePic).bottom>24)
                problems.push('excess mobile pricing gap');
              const portraits=all('.residential-testimonials .move-person img');
              if(related.length!==3 || portraits.length!==2 || portraits.some((img,i)=>!img.src.endsWith(i?'review-ho.webp':'review-lee.webp') || bounds(img).width!==52)) problems.push('related images or reviewer portraits');
              for(const img of [...related,...all('.estate-cards article > img')]){
                const css=getComputedStyle(img), card=bounds(img.parentElement), pic=bounds(img);
                if(parseFloat(css.borderBottomLeftRadius) || parseFloat(css.borderBottomRightRadius) ||
                  Math.abs(pic.width-card.width*(innerWidth<768 && related.includes(img) ? .35 : 1))>1 || Math.abs(pic.top-card.top)>1 || (innerWidth<768 && related.includes(img) && (Math.abs(pic.bottom-card.bottom)>1 || Math.abs(pic.left-card.left)>1))) problems.push('card image edges');
              }
              const columns=innerWidth<900?2:3;
              if(scope.filter(e=>Math.abs(bounds(e).top-bounds(scope[0]).top)<2).length!==columns) problems.push('scope columns');
              if(all('.handover-checks h3').length!==3 || all('#residential-contractor + div h3 svg').filter(e=>bounds(e).width>=24).length!==4)
                problems.push('handover headings or credentials');
              for(const row of all('.estate-block .rate-band:not(:has(.demo-steps))')){
                const image=bounds(row.querySelector('img')), copy=bounds(row.querySelector('div'));
                if(innerWidth<900 && image.bottom>copy.top-15) problems.push('stack image before supporting text');
                if(innerWidth>=900 && Math.abs(image.top+image.bottom-copy.top-copy.bottom)>4) problems.push('supporting photo alignment');
                if(innerWidth<768 && row.querySelector('.demo-quote-items')) {
                  for(const edge of [image,copy]) if(Math.abs(edge.left-16)>1 || Math.abs(edge.right-innerWidth+16)>1) problems.push('inner quote padding');
                }
              }
              const bookingBand=one('.demo-steps').closest('.rate-band');
              const bookingPhoto=bounds(bookingBand.querySelector('img')), bookingText=bounds(bookingBand.querySelector('div'));
              if(innerWidth<800 ? bookingPhoto.top<bookingText.bottom-1 :
                 Math.abs(bookingPhoto.top+bookingPhoto.bottom-bookingText.top-bookingText.bottom)>4)
                problems.push('booking photo and checklist order or alignment');
              const propertyRows=all('.home-property-list > div');
              if(propertyRows.length!==7 || propertyRows.some(row=>{
                const [label,copy]=[...row.children].map(bounds);
                return !copy.height || row.scrollWidth>row.clientWidth+1 ||
                  (innerWidth<768 ? copy.top<label.bottom-1 : Math.abs(label.top-copy.top)>2);
              })) problems.push('property list wrapping or alignment');
              for(const card of scope){
                const short=card.querySelector('.scope-preview'), full=card.querySelector('p');
                if(short && innerWidth<768 && (short.scrollWidth>short.clientWidth+1 ||
                   short.scrollHeight>short.clientHeight+1 || bounds(short).bottom>bounds(card).bottom+1))
                  problems.push('clipped mobile scope summary');
                if(!short || !full || card.querySelector('button,details') ||
                   !!bounds(short).height!==(innerWidth<768) || !!bounds(full).height!==(innerWidth>=768) ||
                   !/^[^.。]+[.。]$/.test(short.textContent.trim()) || card.scrollWidth>card.clientWidth+1)
                  problems.push('scope sentence or desktop copy');
              }
              const toggles=all('.topic-toggle');
              if(innerWidth<768){
                const buttons=all('.residential-rates .hub-actions a').map(bounds);
                if(all('.scope-preview').filter(e=>bounds(e).height).length!==6)
                  problems.push('scope preview');
                if(related.some(img=>img.parentElement.scrollHeight>175))problems.push('oversized related card');
                if(innerWidth<=444 && all('.demo-case').some(el=>bounds(el).height>480))problems.push('oversized phone project card');
                if(buttons.length!==2 || Math.abs(buttons[0].top-buttons[1].top)>1 || buttons[1].left-buttons[0].right<11 ||
                   buttons.some(b=>b.height<44 || b.right>innerWidth-15)) problems.push('mobile pricing actions');
                if(toggles.length!==4 || toggles.some((t,i)=>bounds(t).height<44 || t.getAttribute('aria-expanded')!==String(i===0)))
                  problems.push('mobile topic controls');
                for(const t of toggles){
                  const content=t.getAttribute('aria-controls').split(' ').map(id=>document.getElementById(id));
                  for(let i=0;i<2;i++){
                    t.click();
                    if(content.some(el=>!el || !!bounds(el).height!==(t.getAttribute('aria-expanded')==='true') || el.scrollWidth>el.clientWidth+1))
                      problems.push('topic disclosure '+t.getAttribute('aria-controls'));
                  }
                }
                for(const t of toggles.slice(1)){
                  t.click();
                  const open=all('.contract-review .topic-toggle[aria-expanded=true]');
                  if(open.length!==1 || open[0]!==t) problems.push('exclusive contractor topics');
                }
                toggles[0]?.click();
                const track=one('.project-track'), controls=all('.project-controls button');
                const count=one('.project-controls [role=status]');
                if(!track || controls.length!==2 || controls.some(el=>bounds(el).height<44 || !el.getAttribute('aria-label')) ||
                   getComputedStyle(track).scrollSnapType!=='x mandatory') problems.push('project carousel controls');
                else {
                  track.scrollLeft=0;
                  for(const [button,index] of [[1,1],[1,2],[1,0],[0,2],[0,1],[0,0]]){
                    controls[button].click();
                    if(Math.abs(track.scrollLeft-index*track.clientWidth)>1 || count.textContent!==(index+1)+' / 3')
                      problems.push('project carousel movement or count');
                  }
                }
                for(const card of all('.demo-case')){
                  const photo=bounds(card.querySelector('img'));
                  const values=[...card.querySelectorAll('dd')].map(bounds);
                  if(Math.abs(bounds(card).width-track.clientWidth)>1 || Math.abs(values[0].top-values[1].top)>1 ||
                    !bounds(card.querySelector('strong')).height || card.scrollWidth>card.clientWidth+1)
                    problems.push('mobile project facts or clipping');
                  if(Math.abs(photo.top-bounds(card).top)>1 || Math.abs(photo.height-photo.width*9/16)>1 ||
                    photo.bottom>bounds(card.querySelector('h3')).top) problems.push('mobile project photo order');
                }
              }else if(toggles.length) problems.push('desktop topic controls');
              const bar=bounds(menu);
              if(Math.abs(bar.left)>1 || Math.abs(bar.right-document.documentElement.clientWidth)>1 ||
                getComputedStyle(menu).boxShadow==='none') problems.push('submenu divider edges');
              if(innerWidth>=768)centred(one('#residential-menu'),1088);
              if(all('.handover-checks h3 svg').length!==3 || all('.contract-review .rate-band > div > div > h3').length!==4)
                problems.push('handover icons or contractor grouping');
              const cards=all('.demo-case');
              if(cards.length!==3)problems.push('project count');
              if(innerWidth>=768 && (bounds(one('.project-controls')).height || !bounds(one('.demo-case strong')).height ||
                cards.slice(1).some((card,i)=>bounds(card).top<bounds(cards[i]).bottom))) problems.push('stacked desktop projects');
              if(innerWidth>=768)for(const card of cards){
                const box=bounds(card), img=bounds(card.querySelector('img'));
                const first=bounds(card.querySelector('h3')), last=bounds(card.querySelector('p:last-child'));
                if(Math.abs(img.width-box.width*.45)>1 || Math.abs(img.right-box.right)>1 ||
                   Math.abs(img.top-box.top)>1 || Math.abs(img.bottom-box.bottom)>1 ||
                   Math.abs(parseFloat(getComputedStyle(card).minHeight)-340)>1 ||
                   box.height-(last.bottom-first.top)>130) problems.push('project image or whitespace');
              }
              const full=one('.move-pair > div:first-child'), partial=one('.residential-rates');
              const pricePhoto=one('.move-pair .split-photo');
              if(innerWidth>=1024 && Math.abs(bounds(full).top+bounds(full).bottom-bounds(pricePhoto).top-bounds(pricePhoto).bottom)>4)
                problems.push('pricing column centring');
              if(!partial || bounds(partial).top<bounds(one(".duration-note")).bottom-1 ||
                (innerWidth<1024 ? bounds(pricePhoto).top<bounds(full.querySelector("p")).bottom-1 || bounds(pricePhoto).bottom>bounds(full.querySelector(".price-scroll")).top+1 : bounds(partial).top<bounds(pricePhoto).bottom-1))
                problems.push('price table and photo order');
              if(Math.abs(bounds(pricePhoto).height-bounds(pricePhoto).width/1.5)>2) problems.push('pricing crop');
            }
            for(const box of document.querySelectorAll(selector)){
              const grid=box.parentElement, img=box.querySelector('img');
              const parent=getComputedStyle(grid).display==='contents' ? grid.closest('.estate-block') : grid;
              const r=box.getBoundingClientRect(), row=parent.getBoundingClientRect(), photo=img.getBoundingClientRect();
              if(!img.naturalWidth || !r.height || r.left<row.left-1 || r.right>row.right+1 ||
                ['top','left','bottom','right'].some(edge=>Math.abs(photo[edge]-r[edge])>1))
                problems.push('photo bounds');
              if(innerWidth>=1024){
                const left=!!box.closest('.price-block');
                const edge=left?'left':'right';
                const col=parseFloat(getComputedStyle(grid).gridTemplateColumns.split(' ').at(left?0:-1));
                if(!Number.isFinite(col) || Math.abs(r.width-col)>1 || Math.abs(r.height-r.width/1.5)>1 ||
                  Math.abs(r[edge]-row[edge])>1 || getComputedStyle(img).objectFit!=='cover')
                  problems.push('pricing column or 3:2 crop');
              }
            }
            return problems;
          },selector);
          check(!issues.length,path+' '+width+' '+issues.join(', '));
          if(commercialLayout && [320,390,430].includes(width)){
            const density=await p.evaluate(()=>[...document.querySelectorAll('main h2')].map(h=>{
              const section=h.closest('section')||h.parentElement;
              const screens=section.offsetHeight/innerHeight;
              const long=[...section.querySelectorAll('p,dd')].filter(x=>x.innerText.trim() &&
                x.offsetHeight>4.1*parseFloat(getComputedStyle(x).lineHeight)).length;
              const repeats=[...section.querySelectorAll('dl,ul,ol,.estate-cards')].some(x=>
                x.children.length>=6 && x.children[0].offsetTop!==x.children[1].offsetTop);
              return {heading:h.innerText,screens:+screens.toFixed(2),long,repeats};
            }).sort((a,b)=>b.screens-a.screens));
            console.log(path,width,'MOBILE REVIEW',JSON.stringify(density.filter((x,i)=>i<3||x.screens>1||x.long||x.repeats)));
          }
          if(key==='/public-housing-demolition/' && [320,390,768,1024,1440].includes(width)){
            const flags=await p.evaluate(async()=>{
              const issues=[];
              const row=document.querySelector('#residential-menu');
              const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
              const menuLinks=[...row.querySelectorAll('a')];
              const html=document.documentElement, previous=html.style.scrollBehavior;
              html.style.scrollBehavior='auto';
              for(const link of [...menuLinks,...menuLinks.slice(0,-1).reverse()]){
                const heading=document.querySelector(link.hash);
                if(!heading?.matches('h2')){issues.push(link.hash+' must target the visible heading');continue;}
                link.click();
                await frame();
                await frame();
                const clear=heading.getBoundingClientRect().top-row.parentElement.getBoundingClientRect().bottom;
                if(clear<19 || clear>25) issues.push(link.hash+' heading clearance '+Math.round(clear));
                if(row.parentElement.hasAttribute('data-more')!==(row.scrollLeft+row.clientWidth<row.scrollWidth-1)) issues.push(link.hash+' menu fade');
                const r=link.getBoundingClientRect(), b=row.getBoundingClientRect();
                if(link.getAttribute('aria-current')!=='location' || r.left<b.left-1 || r.right>b.right+1 ||
                  heading.getBoundingClientRect().top<b.bottom-1) issues.push(link.hash+' active menu or clearance');
              }
              // Test the summary the customer selected, not just the open attribute.
              const totals=[];
              for(const name of ['housing-pricing','scope','estate','proof','faq']){
                const panels=[...document.querySelectorAll('main details[name="'+name+'"]')];
                if(panels.length<2){issues.push(name+' missing grouped answers');continue;}
                panels.forEach(d=>d.open=false);
                const baseline=document.documentElement.scrollHeight;
                let maxExtra=0;
                for(const panel of panels){
                  const summary=panel.querySelector('summary');
                  summary.scrollIntoView({block:'center',behavior:'instant'});
                  await frame();
                  const before=summary.getBoundingClientRect().top;
                  summary.click();
                  await frame();
                  const bounds=summary.getBoundingClientRect();
                  const id=name+' '+summary.textContent;
                  if(!panel.open || panels.some(d=>d!==panel && d.open)) issues.push(id+' grouped state');
                  if(Math.abs(bounds.top-before)>2 || bounds.top<row.parentElement.getBoundingClientRect().bottom ||
                    bounds.bottom+64>innerHeight) issues.push(id+' lost heading '+Math.round(before)+' to '+Math.round(bounds.top));
                  if(panel.scrollWidth>panel.clientWidth+1 || html.scrollWidth>html.clientWidth+1) issues.push(id+' expanded overflow');
                  maxExtra=Math.max(maxExtra,document.documentElement.scrollHeight-baseline);
                }
                panels.at(-1).open=false;
                await frame();
                if(Math.abs(document.documentElement.scrollHeight-baseline)>2 || maxExtra<=0) issues.push(name+' collapse height');
                totals.push(name+' +'+maxExtra);
              }
              html.style.scrollBehavior=previous;
              for(const q of document.querySelectorAll('#housing-faq ~ details summary')){
                const walker=document.createTreeWalker(q,NodeFilter.SHOW_TEXT);
                const range=document.createRange(), lines=new Map();
                while(walker.nextNode()){
                  const n=walker.currentNode;
                  for(let i=0;i<n.length;i++){
                    range.setStart(n,i);range.setEnd(n,i+1);
                    const rect=range.getBoundingClientRect();
                    if(rect.width) lines.set(rect.top,(lines.get(rect.top)||'')+n.data[i]);
                  }
                }
                if(lines.size>1 && /^(?:[a-zA-Z]+|[一-鿿])[？?]*$/.test([...lines.values()].at(-1).trim()))
                  issues.push('FAQ ending '+q.innerText);
              }
              window.scrollTo({top:0,behavior:'instant'});
              await frame();
              return {issues,totals};
            });
            if(width===390 || width===1440) console.log(path,width,'expanded heights (px)',flags.totals.join(', '));
            check(!flags.issues.length,path+' '+width+' '+flags.issues.join(', '));
          }
          if(residential && [320,390,444,768,1440].includes(width)){
            const report=msg=>{if(msg.text().startsWith('MOBILE REVIEW'))console.log(path,width,msg.text());};
            p.on('console',report);
            const flags=await p.evaluate(async()=>{
              const failures=[];
              const nav=document.querySelector('.residential-jumps');
              const row=nav.querySelector('#residential-menu');
              const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
              for(const id of ['demolition-pricing','strip-options','home-handover','residential-projects','home-handover','demolition-pricing','residential-faq','residential-related','quote-checklist','residential-faq']){
                const h=document.getElementById(id);
                h.scrollIntoView({behavior:'instant'});
                await frame();
                if(id==='residential-faq' && h.getBoundingClientRect().top-nav.getBoundingClientRect().bottom<23)
                  failures.push('sticky heading clearance');
                const active=nav.querySelector('[aria-current]');
                const expected=['strip-options','home-handover'].includes(id)?'residential-scope':
                  ['residential-related','quote-checklist'].includes(id)?null:id;
                if(expected ? active?.hash!=='#'+expected : active)
                  failures.push('menu state at '+id);
                if(active && (active.getBoundingClientRect().left < row.getBoundingClientRect().left-1 ||
                  active.getBoundingClientRect().right > row.getBoundingClientRect().right+1))
                  failures.push('active section outside menu at '+id);
              }
              if(innerWidth<768){
                const sections=[...document.querySelectorAll('main .estate-block')];
                const height=innerHeight-nav.offsetHeight-document.querySelector("header.site-nav").offsetHeight;
                const report=sections.map(el=>{
                  const lines=[...el.querySelectorAll('p')].filter(p=>!p.closest("details:not([open])") && p.getClientRects().length && p.offsetHeight>3.5*parseFloat(getComputedStyle(p).lineHeight)).length;
                  return {title:el.querySelector('h2')?.textContent, screens:+(el.offsetHeight/height).toFixed(2),longParagraphs:lines};
                }).sort((a,b)=>b.screens-a.screens);
                console.info('MOBILE REVIEW '+JSON.stringify(report.filter((v,i)=>i<3||v.screens>1||v.longParagraphs>=3)));
              }
              const panels=[...document.querySelectorAll('main .service-faq details,main .residential-rates details,main .scope-checks')];
              const state=panels.map(el=>[el.name,el.open]);
              for(const el of panels){el.removeAttribute('name');el.open=true;}
              await frame();
              for(const el of document.querySelectorAll('main article.demolition-page :is(p,li,summary,h2,h3)')){
                if(!el.getBoundingClientRect().height || el.querySelector('p,li'))continue;
                const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
                const lines=[],range=document.createRange();
                let node,top;
                while((node=walker.nextNode())){
                  for(let i=0;i<node.length;i++){
                    range.setStart(node,i);
                    range.setEnd(node,i+1);
                    const box=range.getBoundingClientRect();
                    if(!box.width)continue;
                    if(top===undefined || Math.abs(top-box.top)>6){lines.push('');top=box.top;}
                    lines[lines.length-1]+=node.data[i];
                  }
                }
                if(lines.length<2)continue;
                const last=lines.at(-1).trim();
                if(/^(?:[一-鿿]|[a-zA-Z]+)?[.,!?。！？、，]*$/.test(last)){
                  // This established service name needs two lines on narrow cards.
                  if(innerWidth<560 && el.matches('.estate-cards h3') && el.textContent==='Kitchens and bathrooms' && last==='bathrooms' && el.scrollWidth<=el.clientWidth)continue;
                  if(el.matches('.residential-links h3') && el.textContent==='Public housing reinstatement' && last==='reinstatement')continue;
                  failures.push('isolated ending '+el.textContent.trim().slice(-32));
                }
              }
              panels.forEach((el,i)=>{el.open=state[i][1];if(state[i][0])el.name=state[i][0];});
              window.scrollTo({top:0,behavior:'instant'});
              return failures;
            });
            p.off("console",report);
            for(const flag of flags)check(false,path+' '+width+' '+flag);
          }
        }
      }
    }
  } finally { await browser.close(); }
  check(housingOnly ? pages===2 && pricing===0 : pages===20 && pricing===10,'demolition layout coverage');
  for(const issue of errors)console.error(issue);
  console.log(pages,'pages,',housingOnly?'public housing,':pricing+' specialist layouts plus two price guides,',widths.length,'widths,',errors.size,'failures');
  if(errors.size)process.exitCode=1;
}

async function auditDemolitionParents() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  try {
    for (const route of ['/demolition-and-restoration/', '/zh/清拆服務/']) {
      const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
      const verify = (ok, msg) => { if (!ok) errors.add(route+' '+msg); };
      page.on('pageerror',e=>verify(false,e.message));
      const response = await page.goto(origin+route,{waitUntil:'domcontentloaded'});
      verify(response.status()===200,'route');
      await page.waitForSelector('.ph-examples .project-controls[data-ready]');
      const zh=route.startsWith('/zh/');
      const expected=['unauthorized-structure','public-housing','home','office','shop','restaurant'].map(n=>'/'+n+'-demolition/');
      const main=page.locator('main article').first();
      const cards=main.locator('.dp-related > a');
      const targets=await cards.evaluateAll(els=>els.map(e=>decodeURI(e.pathname)));
      verify(targets.length===8 && expected.every((path,i)=>targets[i]===(zh?pairs[path]:path)),'specialist destinations');
      const links=await main.locator('a[href]').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
      const chats=links.filter(x=>x.startsWith('https://wa.me/')).map(x=>new URL(x).searchParams.get('text'));
      verify(chats.length===5 && new Set(chats).size===3 && chats.every(x=>x?.includes('4. ') && x.includes(zh?'地址':'Address')),'quotation prompts');
      for(const url of new Set(links.filter(x=>x.startsWith('/')))){
        if(!url.startsWith('/demolition/case-')) verify(url.startsWith('/zh/')===zh,'language '+url);
        const res=await page.request.get(origin+url,{maxRedirects:0});
        verify(res.status()===200,'destination '+url);
      }
      const facts=await main.evaluate(async root=>{
        const all=s=>Array.from(root.querySelectorAll(s));
        const media=all('img[src^="/demolition/"]');
        const broken=[];
        await Promise.all(media.map(async img=>{img.loading='eager';try{await img.decode()}catch{broken.push(img.src)}}));
        return {
          broken, photos:media.filter(e=>!e.src.includes('/logo-')).length,
          sections:all('h2').map(e=>e.innerText),nav:all('.ph-nav a').map(e=>e.hash),
          missing:all('a[href^="#"]').filter(e=>!document.getElementById(decodeURIComponent(e.hash.slice(1)))).length,
          rates:all('#home-full-prices td').map(e=>e.innerText),
          reviews:root.querySelector('#parent-reviews').textContent.match(/Ming Chung Chan|Josephine Yee|KY Chia/g),
          schema:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some(s=>JSON.stringify(JSON.parse(s.textContent)).match(/"@type":"Question"/g)?.length===8),
          projects:all('#project-track>div').map(e=>e.textContent),text:root.textContent
        };
      });
      verify(!facts.broken.length && facts.photos===14,'photos '+facts.photos+' '+facts.broken);
      verify(facts.sections.length===9 && facts.nav.length===7 && !facts.missing,'sections and anchors');
      verify(facts.rates.join('|')==='HK$12,500|3–5|HK$24,000|5–7|HK$35,000|7–10','residential rates '+facts.rates);
      verify(facts.reviews?.join('|')==='Ming Chung Chan|Josephine Yee|KY Chia','Google review order');
      verify(facts.schema && await main.locator('details[name=faq]').count()===8,'FAQ schema and content');
      verify(facts.projects.length===3 && ['650','1,200','15,000'].every((v,i)=>facts.projects[i].includes(v)),'projects');
      for(const term of ['MWC 80/2010','1981','HK$980','HK$12,000','HK$14,500','20%',zh?'石棉':'asbestos',zh?'1,000萬':'10 million'])verify(facts.text.includes(term),term);
      for(const width of [390,320,360,375,429,430,431,438,767,768,799,800,1024,1440,390]){
        await page.setViewportSize({width,height:844});
        const result=await main.evaluate(root=>{
          const all=s=>Array.from(root.querySelectorAll(s));
          const grid=root.querySelector('.dp-related'), bad=[];
          const overflow=()=>document.documentElement.scrollWidth>innerWidth+1;
          if(overflow())bad.push('page');
          for(const d of all('details')){
            d.open=true;
            if(overflow()||d.scrollWidth>d.clientWidth+2)bad.push(d.querySelector('summary').innerText);
            d.open=false;
          }
          for(const e of all('.dp-related>a,.dp-related b,#project-track>div,.page-hero h1,.uw-trust>div')){
            if(e.scrollWidth>e.clientWidth+2)bad.push(e.innerText.slice(0,26));
          }
          return {bad,cols:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
            actionMismatch:[...grid.querySelectorAll('a')].some(card =>
              card.querySelector('h3').innerText.includes('→') ||
              Boolean(card.querySelector('b').offsetHeight) !== (innerWidth >= 1024)),
            height:document.documentElement.scrollHeight,slide:root.querySelector('#project-track>div').offsetHeight};
        });
        verify(!result.bad.length && result.cols===(width<768?2:4) && !result.actionMismatch,width+' '+JSON.stringify(result));
        if(width<=430)verify(result.slide<=500,width+' project height '+result.slide);
        if(width===390||width===1440)console.log(route,width,result.height,'px');
      }
      for(const [selector,track] of [['.project-controls button','#project-track'],['.google-arrow','.google-track']]){
        const controls=main.locator(selector),row=main.locator(track).first();
        await controls.last().tap();
        await page.waitForTimeout(550);
        verify(await row.evaluate(e=>e.scrollLeft>10),selector+' next');
        await controls.first().tap();
        await page.waitForTimeout(550);
        verify(await row.evaluate(e=>e.scrollLeft<5),selector+' previous');
      }
      await main.locator('.ph-nav a').nth(1).tap();
      // Long jumps and header transitions can finish on different frames.
      const landed = await page.evaluate(async () => {
        const heading = document.getElementById('demolition-pricing');
        const nav = document.querySelector('main .ph-nav');
        const deadline = performance.now() + 5000;
        let previous, stable = 0;
        while (performance.now() < deadline) {
          await new Promise(requestAnimationFrame);
          const top = heading.getBoundingClientRect().top;
          const gap = top - nav.getBoundingClientRect().bottom;
          const active = nav.querySelector('a[href="#demolition-pricing"][aria-current="location"]');
          if (active && location.hash === '#demolition-pricing' && gap >= 12 && gap <= 44 &&
              previous && previous.top === top && previous.gap === gap && previous.scroll === scrollY) {
            if (++stable >= 5) return true;
          } else stable = 0;
          previous = { top, gap, scroll: scrollY };
        }
        return false;
      });
      verify(landed, 'sticky price target did not settle below menu');
      await page.keyboard.press('Tab');
      await cards.first().focus();
      verify(await cards.first().evaluate(e=>getComputedStyle(e).outlineStyle!=='none'),'card focus');
      await page.close();
    }
  } finally {await browser.close()}
  for(const error of errors) console.error(error);
  console.log('Demolition parents',errors.size,'failures');
  if(errors.size) process.exitCode=1;
}

async function auditDemolitionFacts(){
  const pairs=require('../content/language-pairs.json');
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)});
  const reference=new Map();
  const failures=[];
  try {
    for(const en of ['/demolition-and-restoration/','/home-demolition/','/public-housing-demolition/']){
      for(const route of [en,pairs[en]]){
        const page=await browser.newPage();
        await page.goto(origin+route,{waitUntil:'domcontentloaded'});
        for(const width of [320,360,390,430,479,480,767,768,1024,1440]){
          await page.setViewportSize({width,height:900});
          const result=await page.evaluate(async zh=>{
            await document.fonts.ready;
            const facts=document.querySelector('.page-hero + .home-highlights');
            const nav=document.querySelector('.home-highlights + .ph-nav');
            const trust=document.querySelector('main .uw-trust');
            if(!facts || !nav || !trust) return {issue:'placement'};
            const directory=!!document.querySelector('main #parent-services');
            const housing=!!document.querySelector('main #housing-process');
            const expected=zh
              ? ['逾40年清拆經驗',directory?'免費上門評估':'免費上門視察','書面報價',housing?'驗樓後跟進':'收費事先確認']
              : ['40+ Years’ Experience',directory?'Free Site Assessment':'Free Site Visits',directory?'Written Quotations':'Written Quotes',housing?'Post-Inspection Support':directory?'Costs Agreed Upfront':'Costs Confirmed Upfront'];
            const nodes=[...facts.querySelectorAll('.home-benefits [role=listitem] span')];
            const box=e=>e.getBoundingClientRect();
            const rect=box(facts);
            if(nodes.length!==4 || nodes.some((n,i)=>n.textContent!==expected[i] ||
              !box(n).height || n.scrollWidth>n.clientWidth+1)) return {issue:'values, labels or wrapping'};
            if(trust.children.length!==3 || !trust.innerText.includes('MWC 80/2010') ||
              !trust.innerText.includes(zh?'1,000萬':'10 million') || !trust.parentElement.innerText.includes('1981'))
              return {issue:'contractor facts'};
            const logos=directory && facts.nextElementSibling?.querySelector('.home-venues');
            if(directory && (!logos || document.querySelectorAll('main .home-venues').length!==1 ||
              !logos.querySelector('.venue-track img') || !box(logos).height ||
              Math.abs(box(logos).top-rect.bottom)>2 ||
              !trust.parentElement.innerText.includes(zh?'受租戶或其他承建商':'tenants and other contractors')))
              return {issue:'project logos or contractor clarification'};
            if(Math.abs(rect.top-box(facts.previousElementSibling).bottom)>2 ||
              Math.abs(box(nav).top-(logos?box(logos):rect).bottom)>2) return {issue:'highlight gap'};
            return {style:[rect.width,rect.left,...nodes.map(n=>{
              const s=getComputedStyle(n);
              return [s.fontSize,s.fontWeight,s.color,s.lineHeight,s.textAlign];
            })]};
          },route!==en);
          const key=width+'-'+(route===en);
          if(!reference.has(key)) reference.set(key,JSON.stringify(result.style));
          if(result.issue || reference.get(key)!==JSON.stringify(result.style))
            failures.push(route+' '+width+' '+(result.issue || 'style mismatch'));
        }
        await page.close();
      }
    }
  } finally {await browser.close()}
  if(failures.length) throw Error(failures.join('\n'));
  console.log('Demolition highlights passed on six routes at ten widths');
}

// 15M: exercise the two new residential layouts independently of other services.
async function auditResidentialDemolition(){
  const assert=require('node:assert/strict');
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'});
  try {
    for(const route of ['/home-demolition/',pairs['/home-demolition/']]){
      const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
      const faults=[];
      p.on('pageerror',e=>faults.push(e.message));
      const res=await p.goto(origin+route,{waitUntil:'domcontentloaded'});
      assert.equal(res.status(),200);
      assert.equal(decodeURI(p.url()),origin+route);
      await waitForSiteEffects(p);
      const links=await p.evaluate(async route=>{
        const zh=route.startsWith('/zh/'),all=s=>[...document.querySelectorAll(s)],q=s=>document.querySelector(s);
        const expect=(ok,label)=>{if(!ok)throw Error(route+' '+label)};
        await document.fonts.ready;
        await Promise.all(all('main img').map(i=>{i.loading='eager';return i.decode()}));
        const hero=new Image();
        hero.src='/demolition/home-process.webp';
        await hero.decode();
        expect(getComputedStyle(q('.page-hero')).backgroundImage.includes(hero.src),'hero');
        expect(all('main h1').length===1 && q('main h1').textContent===(zh?'住宅清拆及還原工程':'Residential Demolition in Hong Kong'),'H1');
        expect(decodeURI(q('link[rel=canonical]').href)==='https://speedy-move.com'+route && q('link[hreflang=en-HK]') && q('link[hreflang=zh-HK]'),'metadata');
        expect(all('.home-benefits [role=listitem]').length===4 && all('.ph-nav a').length===6,'navigation');
        expect(all('main a[href^="#"]').every(a=>document.getElementById(a.hash.slice(1))),'anchor');
        expect(all('.uw-cards>div').length===6 && q('.uw-cards img[src$="residential-metal-gate.webp"]') && all('.dp-related a').length===4,'cards');
        expect(all('#residential-properties strong').length===8 && all('[name=res-proof] strong').length>=3 && all('#residential-process + ol li').length===3,'scope and process');
        const text=q('main').textContent;
        for(const token of ['12,500','24,000','35,000','12,000','14,500','800–1,400','200–300','25–50','30–40','5–10','20%','980','MWC 80/2010','1981','500',zh?'石棉':'asbestos',zh?'一年':'one year',zh?'防水':'waterproofing',zh?'合資格':'qualified'])expect(text.includes(token),token);
        expect(all('#project-track>div').length===3 && all('.ph-examples button').length===2,'projects');
        ['whampoa','kennedy','mos'].forEach((id,i)=>{
          const node=all('#project-track>div')[i];
          expect(node.querySelector('img').src.endsWith('/case-'+id+'.webp') && node.querySelector('strong').textContent.includes([550,450,650][i]) && node.querySelector('strong span:last-child').textContent.includes([4,4,5][i]),id);
        });
        const reviews=q('#residential-testimonials').textContent;
        for(const name of ['Ming Chung Chan','Madhu Motwani','KY Chia'])expect(reviews.includes(name),name);
        const wa=all('main a[href*="wa.me"],.whatsapp-float');
        expect(wa.length===4 && wa.every(a=>a.href===wa[0].href && a.href.startsWith('https://wa.me/85298477838?text=')) && new URL(wa[0].href).searchParams.get('text').match(/^[1-4]\. /gm)?.length===4,'quotation');
        const faq=all('[data-removal-faq] details'),schema=all('script[type="application/ld+json"]').flatMap(e=>JSON.parse(e.textContent)['@graph']||[]);
        const answers=schema.find(x=>x['@type']==='FAQPage')?.mainEntity,clean=s=>s.replace(/\s+/g,'');
        expect(schema.some(x=>x['@type']==='Service') && schema.some(x=>x['@type']==='BreadcrumbList') && faq.length===10 && answers?.length===10 && faq.every((e,i)=>clean(e.querySelector('summary').textContent)===clean(answers[i].name)&&clean(e.querySelector('.faq-a').textContent)===clean(answers[i].acceptedAnswer.text)),'schema');
        return [...new Set(all('main a[href^="/"]').map(a=>a.href))];
      },route);
      assert.equal(links.length>=9,true);
      for(const url of links)assert.equal((await p.request.get(url,{maxRedirects:0})).status(),200,url);
      for(const width of [320,360,390,429,767,768,800,960,1024,1440]){
        await p.setViewportSize({width,height:width===429?944:width>=768?900:844});
        await p.waitForTimeout(140);
        const metrics=await p.evaluate(()=>{
          const all=s=>[...document.querySelectorAll(s)],q=s=>document.querySelector(s),box=e=>e.getBoundingClientRect(),height=()=>document.documentElement.scrollHeight;
          const original=height(),expanded={};
          const fit=()=>{if(document.documentElement.scrollWidth>innerWidth || all('main table,main td,main summary,main p,main h3').some(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2))throw Error('Overflow '+innerWidth)};
          fit();
          for(const d of all('main details[name]')){
            d.open=true;fit();expanded[d.name]=Math.max(expanded[d.name]||0,height()-original);d.open=false; height();
          }
          for(const a of all('main .uw-links a'))if(box(a).height<44||Math.abs(box(a).left+box(a).width/2-innerWidth/2)>2)throw Error('Follow-up link');
          if(all('.uw-cards>div').filter(e=>e.offsetTop===q('.uw-cards>div').offsetTop).length!==(innerWidth>=800?3:2))throw Error('Grid '+innerWidth);
          return {height:original,max:original-innerHeight,scroll:['.page-hero a','#home-full-prices tbody tr','.uw-cards p','#project-track h3','main a[href^="tel:"]'].map(s=>Math.max(0,Math.round(box(q(s)).bottom+scrollY-innerHeight))),expanded};
        });
        if([390,429,1440].includes(width))console.log(route,width,JSON.stringify(metrics));
      }
      for(const width of [390,429,1440]){
        await p.setViewportSize({width,height:width===390?844:width===429?944:900});
        for(const i of [0,1,2,3,4,5,2]){
          const link=p.locator('.ph-nav a').nth(i);
          await link.click();await p.waitForTimeout(550);
          const gap=await link.evaluate(a=>document.querySelector(a.hash).getBoundingClientRect().top-a.closest('nav').getBoundingClientRect().bottom);
          assert.ok(Math.abs(gap-22)<3,route+' '+width+' '+i+' gap '+gap);
        }
        if(width<800)for(const [index,number] of [[1,2],[1,3],[0,2],[0,1]]){
          await p.locator('.ph-examples button').nth(index).click();
          await p.waitForTimeout(300);
          assert.equal(await p.locator('.ph-examples [aria-live]').innerText(),number+' / 3');
        }
      }
      for(const prefix of ['tel','mailto']){
        const link=p.locator('main a[href^="'+prefix+':"]').first();
        await link.hover();await p.waitForTimeout(400);
        assert.equal(await link.evaluate(a=>getComputedStyle(a).color),'rgb(173, 80, 0)');
      }
      assert.deepEqual(faults,[]);await p.close();
    }
  }finally{await browser.close()}
  console.log('Residential demolition checks passed for both languages');
}

// 15N. Explicit local design comparison. Never part of release scope discovery.
async function checkDemolitionMenu(page,route,width){
  const error=await page.evaluate(async()=>{
    await document.fonts.ready;
    const nav=document.querySelector('main .ph-nav'),row=nav?.querySelector('#residential-menu');
    if(!row || getComputedStyle(nav).position!=='sticky')return 'missing sticky menu';
    const links=[...row.querySelectorAll('a')];
    const boxes=links.map(a=>a.getBoundingClientRect());
    if(boxes.length<2 || row.offsetHeight!==44 || boxes.some(b=>b.height!==44) ||
       links.some(a=>!a.hash || !document.getElementById(a.hash.slice(1))))return 'invalid links or row height';
    if(innerWidth<768){
      if(getComputedStyle(row).overflowX!=='auto' || boxes.some((b,i)=>i && Math.abs(b.left-boxes[i-1].right)>1))
        return 'mobile scrolling or spacing changed';
      return;
    }
    const gaps=boxes.slice(1).map((b,i)=>b.left-boxes[i].right);
    const left=boxes[0].left,right=document.documentElement.clientWidth-boxes.at(-1).right;
    if(Math.abs(left-right)>1 || Math.abs(row.clientWidth-Math.min(896,nav.clientWidth))>1 ||
       row.scrollWidth>row.clientWidth || Math.min(...gaps)<1 || Math.max(...gaps)-Math.min(...gaps)>1 ||
       Math.abs(boxes.at(-1).right-boxes[0].left-row.clientWidth)>1)
      return JSON.stringify({left,right,gaps,width:row.clientWidth});
  });
  if(error)throw Error(route+' '+width+'px sticky menu '+error);
}

async function checkDemolitionCredentials(page,route,width){
  const issue=await page.evaluate(async()=>{
    await document.fonts.ready;
    const row=document.querySelector('main .uw-trust');
    if(!row || row.children.length!==3)return 'expected three cards';
    const rect=e=>e.getBoundingClientRect(),box=rect(row),cards=[...row.children];
    const stacked=innerWidth<800;
    if(cards.some(c=>c.scrollWidth>c.clientWidth || !c.querySelector('strong')))return 'overflow or missing label';
    if(stacked){
      if(cards.some((c,i)=>Math.abs(rect(c).width-box.width)>1 || (i && rect(c).top<rect(cards[i-1]).bottom)))
        return 'mobile cards must stack';
      return;
    }
    const intro=row.parentElement.querySelector('h2 + p');
    if(!intro || getComputedStyle(intro).textAlign!=='center' ||
       [...row.parentElement.querySelectorAll(':scope > p')].some(p=>p!==intro && getComputedStyle(p).textAlign!=='left'))
      return 'intro or explanatory text alignment';
    if(Math.abs(box.width-Math.min(896,row.parentElement.clientWidth))>1 ||
       Math.abs(box.left+box.right-document.documentElement.clientWidth)>1)return 'row width or centring';
    for(const [i,c] of cards.entries()){
      const b=rect(c),label=c.querySelector('strong');
      if(Math.abs(b.width-(box.width-32)/3)>1 || Math.abs(b.top-box.top)>1 ||
         (i && Math.abs(b.left-rect(cards[i-1]).right-16)>1))return 'column width or gap';
      if(box.width>=896 && label.offsetHeight>parseFloat(getComputedStyle(label).lineHeight)+1)return 'wrapped '+label.innerText;
    }
  });
  if(issue)throw Error(route+' '+width+'px credentials: '+issue);
}

async function checkProjectPair(page,route,width){
  const issue=await page.evaluate(()=>{
    const track=document.querySelector('main #project-track');
    if(!track || track.children.length!==2)return 'expected two examples';
    const rect=node=>node.getBoundingClientRect();
    const row=rect(track),[first,last]=Array.from(track.children,rect);
    if(innerWidth<800){
      const shop=track.matches('[aria-labelledby="shop-projects"]');
      const carousel=!shop||innerWidth<768;
      if(!shop){
        const controls=track.closest('.ph-examples')?.querySelectorAll('button[aria-controls="project-track"]');
        if(controls?.length!==2 || [...controls].some(b=>b.offsetWidth<40 || b.offsetHeight<40))
          return 'missing mobile project controls';
        const img=rect(track.querySelector('img'));
        if(Math.abs(img.height-img.width*9/16)>1 || [...controls].some(b=>Math.abs(rect(b).top+rect(b).height/2-img.top-img.height/2)>2))
          return 'mobile project photo ratio or arrow alignment';
      }
      if(Math.abs(first.width-row.width)>1 || Math.abs(last.width-row.width)>1 ||
         (carousel?track.scrollWidth<row.width*1.95:last.top<first.bottom-1))
        return 'mobile carousel or stacked layout changed';
      return;
    }
    if(Math.abs(row.width-Math.min(896,track.parentElement.clientWidth))>1 ||
       Math.abs(row.left+row.right-document.documentElement.clientWidth)>1 ||
       Math.abs(first.top-last.top)>1 || Math.abs(last.left-first.right-24)>1)
      return 'expected centred two-column layout with 24px gap';
    for(const card of track.children){
      const photo=card.querySelector('img'),box=rect(card);
      if(!photo || Math.abs(box.width-(row.width-24)/2)>1 || card.scrollWidth>card.clientWidth)
        return 'card width or overflow';
      const img=rect(photo);
      if(Math.abs(img.width-box.width)>1 || Math.abs(img.height-img.width*9/16)>1 ||
         Math.abs(img.top-box.top)>1 || getComputedStyle(photo).objectFit!=='cover')
        return 'expected full-width 16:9 photo above text';
    }
  });
  if(issue)throw Error(route+' '+width+'px projects: '+issue);
}

async function auditDemolitionReference(phase){
  const routes=['unauthorized-structure-demolition','public-housing-demolition','demolition-prices',
    'home-demolition','demolition-and-restoration','office-demolition','shop-demolition',
    'restaurant-demolition','demolition-projects','demolition-faq'].map(s=>'/'+s+'/');
  const ids=routes.map((_,i)=>String(i+12));
  const menusOnly=phase==='menus',menuIds=['12','13','14','15','16','17'];
  const credentialsOnly=phase==='credentials',credentialIds=[...menuIds];
  const cardsOnly=phase==='cards',pairIds=['12','13','18'];
  const focused=cardsOnly?pairIds:credentialsOnly?credentialIds:menusOnly?menuIds:null;
  if(!focused&&phase!=='all'&&!ids.includes(phase))throw Error('Choose phase 12–21 or all');
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
  let reviews=0;
  const widths=[[390,844],[429,944],[768,1024],...(cardsOnly?[[800,1024],[1150,900]]:[]),[1440,900]];
  async function measure(id,zh){
    const en=routes[Number(id)-12],route=zh?pairs[en]:en;
    if(!route)throw Error('Missing translation '+en);
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
    const errors=[],rows=[];
    p.on('pageerror',e=>errors.push(e.message));
    try{
      const response=await p.goto(origin+route,{waitUntil:'domcontentloaded'});
      if(response.status()!==200||decodeURI(p.url())!==origin+route)throw Error('Unexpected response '+route);
      await waitForSiteEffects(p);
      for(const [width,height] of widths){
        await p.setViewportSize({width,height});
        await p.waitForTimeout(200);
        if((cardsOnly||!focused)&&pairIds.includes(id))await checkProjectPair(p,route,width);
        if(cardsOnly)continue;
        if(menuIds.includes(id))await checkDemolitionMenu(p,route,width);
        if(menusOnly)continue;
        if(credentialIds.includes(id))await checkDemolitionCredentials(p,route,width);
        if(credentialsOnly)continue;
        const row=await p.evaluate(async()=>{
          await document.fonts.ready;
          const all=s=>Array.from(document.querySelectorAll(s)).filter(e=>e.getClientRects().length);
          const first=s=>all(s)[0],rect=e=>e.getBoundingClientRect(),round=Math.round;
          if(all('main h1').length!==1||document.documentElement.scrollWidth>innerWidth+1)throw Error('H1 or horizontal overflow');
          const styles={},scroll={},headings=all('main h2'),order=[];
          function sample(k,e,props,dimensions=[]){
            if(!e)return;
            const c=getComputedStyle(e);
            styles[k]=[...props.map(x=>c[x]),...dimensions.map(x=>round(rect(e)[x]))].join(' ');
          }
          const font=['fontSize','fontWeight','lineHeight','color'];
          for(const h of headings){
            const label=h.id+' '+h.parentElement.id+' '+h.innerText;
            const key=[['faq',/faq|常見問題/i],['process',/process|how .*works|流程/i],['pricing',/pricing|costs|收費及工期|清拆收費/i],
              ['reviews',/reviews|評價/i],['scope',/ubw-scope|housing-services|residential-scope|office-scope|what we remove|清拆項目/i],
              ['projects',/examples|projects|案例|示例/i],['credentials',/contractor|承建商/i],
              ['related',/related|相關/i],['contact',/quote-checklist|contact|聯絡/i]]
              .find(([,re])=>re.test(label))?.[0];
            if(!key||order.includes(key))continue;
            order.push(key);
            sample(key+'Heading',h,font);
            const next=h.nextElementSibling;
            if(next&&next.offsetHeight)styles[key+'Gap']=round(rect(next).top-rect(h).bottom);
          }
          sample('hero',first('.page-hero'),[],['height']);
          sample('nav',first('.ph-nav'),[],['height']);
          sample('quote',first('main a[href*="wa.me"]'),font.concat('backgroundColor'),['height']);
          sample('accordion',first('main details summary'),font.concat('paddingTop','paddingBottom'));
          sample('card',first('main .uw-cards>div'),['borderRadius','backgroundColor'],['width']);
          sample('photo',first('main .uw-cards img'),['objectFit'],['width','height']);
          sample('carousel',first('main .ph-examples'),[],['width']);
          sample('projectArrow',first('main .ph-examples button'),['borderRadius'],['width','height']);
          sample('cardHeading',first('main .uw-cards h3'),font);
          sample('cardText',first('main .uw-cards p'),font);
          sample('email',first('main a[href^="mailto:"]'),font);
          sample('reviewArrow',first('main .google-arrow'),[],['width','height']);
          sample('phone',first('main a[href^="tel:"]'),font);
          const reach=e=>e?Math.max(0,round(rect(e).bottom+scrollY-innerHeight)):null;
          for(const [key,selector] of Object.entries({quote:'main a[href*="wa.me"]',scope:'main .uw-cards p, main #parent-services + .dp-related p',
            price:'main tbody tr',project:'main .ph-examples h3',contact:'main a[href^="tel:"]'}))scroll[key]=reach(first(selector));
          const total=document.documentElement.scrollHeight;
          let expansion=0;
          for(const d of all('main details:not([open])')){
            if(d.name&&document.querySelector('details[open][name="'+CSS.escape(d.name)+'"]'))continue;
            d.open=true;expansion=Math.max(expansion,document.documentElement.scrollHeight-total);d.open=false;
            void d.offsetHeight;
          }
          return {styles,order,total,max:total-innerHeight,scroll,expansion};
        });
        rows.push(row);
      }
      if(errors.length)throw Error(route+' '+errors.join(', '));
      return rows;
    }finally{await p.close();}
  }
  try{
    for(const zh of [false,true]){
      const ref=await measure('13',zh);
      const selected=focused??[...new Set(['13',...(phase==='all'?ids:[phase])])];
      for(let j=0;j<selected.length;j+=3){
        await Promise.all(selected.slice(j,j+3).map(async id=>{
        const rows=id==='13'?ref:await measure(id,zh);
        const service=['12','13','15','17','18','19'].includes(id);
        const flags=new Map();
        rows.forEach((r,i)=>{
          const b=ref[i],w=widths[i][0];
          const flag=k=>flags.set(k,[...(flags.get(k)||[]),w]);
          if(service&&r.order.join()!==b.order.join())flag('section order');
          for(const [k,v] of Object.entries(b.styles)){
            if(!(k in r.styles)){if(service||['nav','hero','quote','phone','email'].includes(k))flag('check missing '+k);continue;}
            if(typeof v==='number'?Math.abs(r.styles[k]-v)>3:r.styles[k]!==v)flag(k);
          }
          if(r.total>b.total+widths[i][1])flag('extra screen');
          if(id==='13'&&(!r.styles.nav||!r.styles.card||!r.styles.photo||!r.styles.accordion||!r.styles.carousel||
            !r.order.includes('process')||r.order[0]!=='process'||r.scroll.contact===null))throw Error('Public Housing reference incomplete '+w);
          console.log(id,zh?'ZH':'EN',w,JSON.stringify({height:r.total,max:r.max,...r.scroll,expanded:r.expansion}));
        });
        if(flags.size){reviews++;console.log('REVIEW',id,zh?'ZH':'EN',JSON.stringify(Object.fromEntries(flags)));}
        }));
      }
    }
    if(cardsOnly)return console.log('Project pairs verified on',pairIds.length*2,'routes at',widths.length,'widths');
    if(menusOnly)return console.log('Sticky menus verified on',menuIds.length*2,'routes at',widths.length,'widths');
    if(credentialsOnly)return console.log('Credentials verified on',credentialIds.length*2,'routes at',widths.length,'widths');
    console.log('Demolition reference comparisons complete.',reviews,'routes need review. Null = target not measured.');
    if(reviews)process.exitCode=1;
  }finally{await browser.close();}
}
