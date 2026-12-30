import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { chineseMenu, mainMenu, type MenuItem } from "@/lib/menus";
import languagePairs from "@/content/language-pairs.json";
import { allPages } from "@/lib/pages";
import { site } from "@/lib/site";
import "./site.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: "%s",
  },
  description: site.description,
  icons: {
    icon: [
      {
        url: "/wp-content/uploads/2023/10/cropped-Junk-removal-Hong-Kong-1-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/wp-content/uploads/2023/10/cropped-Junk-removal-Hong-Kong-1-180x180.png",
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
    locale: "en_HK",
    images: [{ url: "/how-our-service-works.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/how-our-service-works.jpg"],
  },
};

const pairs = languagePairs as Record<string, string>;
const junkSpecialists: Record<string, [string, string]> = {
  "/glass-removal/": ["Glass", "玻璃"],
  "/hot-tub-removal/": ["Bathtubs & Hot Tubs", "浴缸及按摩浴缸"],
  "/renovation-waste-disposal/": ["Renovation Waste", "裝修廢料"],
  "/scrap-metal-disposal/": ["Scrap Metal", "廢金屬"],
  "/tire-recycling/": ["Tyres", "車胎"],
};

const itemLabels: Record<string, [string, string]> = {
  ...junkSpecialists,
  "/trash-removal/": ["Household Junk", "家居垃圾"],
  "/bbq-grill-disposal/": ["BBQ Grills", "燒烤爐"],
  "/yard-waste-removal/": ["Garden Waste", "園藝廢物"],
  "/exercise-equipment-removal/": ["Exercise Equipment", "健身器材"],
  "/treadmill-removal/": ["Treadmills", "跑步機"],
  "/pool-table-removal/": ["Pool Tables", "桌球枱"],
  "/trampoline-playset-removal/": ["Trampolines & Playsets", "彈床及兒童遊樂設施"],
  "/bicycle-removal/": ["Bicycles", "單車"],
  "/carpet-removal/": ["Carpets & Rugs", "地氈"],
  "/massage-chair-disposal/": ["Massage Chairs", "按摩椅"],
  "/sofa-removal/": ["Sofas", "梳化"],
  "/mattress-disposal/": ["Mattresses", "床褥"],
  "/bed-removal/": ["Bed Frames", "床架"],
  "/table-desk-removal/": ["Tables & Desks", "餐枱及書枱"],
  "/wardrobe-removal/": ["Wardrobes", "衣櫃"],
  "/outdoor-furniture-removal/": ["Outdoor Furniture", "戶外傢俬"],
  "/piano-removal/": ["Pianos", "鋼琴"],
};

const applianceLinks = [
  ["/refrigerator-removal/", "Fridges & Freezers", "雪櫃及冰櫃"],
  ["/washer-dryer-removal/", "Washing Machines & Dryers", "洗衣機及乾衣機"],
  ["/air-conditioner-removal/", "Air Conditioners", "冷氣機"],
  ["/dishwasher-removal/", "Dishwashers", "洗碗機"],
  ["/oven-removal/", "Ovens", "焗爐"],
  ["/microwave-disposal/", "Microwaves", "微波爐"],
  ["/television-removal/", "TVs", "電視"],
  ["/computer-recycling/", "Computers", "電腦"],
  ["/printer-recycling/", "Printers", "打印機"],
  ["/electronic-waste-disposal/", "Electronics", "電子產品"],
] as const;

const applianceMenu: MenuItem = {
  href: "/appliance-removal/",
  label: "Appliance Removal",
  children: applianceLinks.map(([href, label]) => ({ href, label, children: [] })),
};

const englishHeaderItems = mainMenu.map(item => ({
  ...item,
  children: item.children.map(service => {
    if (service.href === "/moving/") {
      return { ...service, children: [
        { href: "/moving/residential-moving/", label: "Residential Moving", children: [] },
        { href: "/moving/office-relocation/", label: "Office Relocation", children: [] },
        { href: "/moving/warehouse-moving/", label: "Warehouse Moving", children: [] },
        { href: "/moving/village-house-moving/", label: "Village Houses & Villas", children: [] },
      ] };
    }
    if (service.href !== "/furniture-disposal/" && service.href !== "/junk-removal/") return service;
    const parent = service.href;
    const extra = allPages.filter(page =>
      page.parentPath === parent &&
      !service.children.some(child => child.href === page.path)
    ).map(page => ({
      href: page.path,
      label: page.title,
      children: [],
    }));
    if (parent === "/junk-removal/") {
      for (const [href, [label]] of Object.entries(junkSpecialists)) {
        if (![...service.children, ...extra].some(child => child.href === href)) {
          extra.push({ href, label, children: [] });
        }
      }
    }
    const children = [...service.children, ...extra].map(child => ({
      ...child,
      label: itemLabels[child.href ?? ""]?.[0] ?? child.label,
    }));
    if (parent === "/junk-removal/") children.sort((a,b) => Number(b.href === "/trash-removal/") - Number(a.href === "/trash-removal/"));
    return { ...service, children };
  }).flatMap(service => service.href === "/furniture-disposal/" ? [service, applianceMenu] : [service]),
}));

function localiseItem(item: MenuItem): MenuItem {
  if (!item.href) return { label: "服務項目", children: item.children.map(localiseItem) };
  const href = pairs[item.href];
  const local = chineseMenu.find(entry => entry.href === href);
  if (local && item.href !== "/furniture-disposal/" && item.href !== "/junk-removal/") return local;
  const label = itemLabels[item.href]?.[1]
    ?? applianceLinks.find(([path]) => path === item.href)?.[2]
    ?? local?.label ?? allPages.find(page => page.path === href)?.title;
  return {
    href: href ?? item.href,
    label: label ?? item.label,
    children: item.children.map(localiseItem),
  };
}

const chineseHeaderItems = englishHeaderItems.map(localiseItem);

export function SiteLayout({ children, lang }: Readonly<{ children: React.ReactNode; lang: "en-HK" | "zh-HK" }>) {
  return (
    <html lang={lang}>
      <head>
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className={`${inter.className} ${inter.variable} ${playfair.variable} antialiased`}>
        <SiteHeader englishItems={englishHeaderItems} chineseItems={chineseHeaderItems} />
        <main>{children}</main>
        <SiteFooter />
        <WhatsAppButton />
      </body>
    </html>
  );
}

export function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="en-HK">{children}</SiteLayout>;
}
