import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { chineseMenu } from "@/lib/menus";
import { allPages } from "@/lib/pages";
import { site } from "@/lib/site";
import "./globals.css";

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

const chineseHeaderItems = chineseMenu.map((item) => {
  if (item.href !== "/zh/棄置傢俬/") return item;
  const children = allPages
    .filter((page) => page.parentPath === item.href)
    .map((page) => ({ label: page.title, href: page.path, children: [] }));
  return { ...item, children };
});

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = (await headers()).get("x-speedy-lang") === "zh-HK" ? "zh-HK" : "en-HK";
  return (
    <html lang={lang}>
      <head>
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className={`${inter.className} ${inter.variable} ${playfair.variable} antialiased`}>
        <SiteHeader chineseItems={chineseHeaderItems} />
        <main>{children}</main>
        <SiteFooter />
        <WhatsAppButton />
      </body>
    </html>
  );
}
