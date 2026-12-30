import type { Metadata } from "next";
import blogCovers from "@/content/blog-covers.json";
import languagePairs from "@/content/language-pairs.json";
import pages from "@/content/pages.json";
import { site } from "@/lib/site";

const pairs = languagePairs as Record<string, string>;
const covers = blogCovers as Record<string, string>;
const defaultOgImage = "/how-our-service-works.jpg";

export type PageRecord = {
  excerpt?: string;
  socialType?: "article" | "website";
  socialTitle?: string;
  socialDescription?: string;
  socialImage?: string;
  parentPath?: string;
  path: string;
  title: string;
  description: string;
  seoTitle: string;
  language: string;
  template: string;
  postType: string;
};

export const allPages = pages as PageRecord[];

export function findPage(path: string): PageRecord | undefined {
  const normalized = path.endsWith("/") ? path : `${path}/`;
  return allPages.find((page) => page.path === normalized);
}

export function pageSlug(path: string): string[] {
  return path.split("/").filter(Boolean);
}

export function languageAlternates(path: string): Record<string, string> | undefined {
  const other = pairs[path];
  if (!other) return undefined;
  const english = path.startsWith("/zh/") ? other : path;
  const chinese = path.startsWith("/zh/") ? path : other;
  return { "en-HK": english, "zh-HK": chinese, "x-default": english };
}

export function seoTitle(page: PageRecord): string {
  const raw = page.seoTitle || page.title;
  return raw
    .replace(/%title%/gi, page.title)
    .replace(/%sitename%/gi, site.name)
    .replace(/%sep%/gi, "-")
    .replace(/%page%/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function socialMetadata(input: {
  type?: PageRecord["socialType"];
  socialImage?: string;
  title: string;
  description?: string;
  path: string;
  language?: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const description = input.description || undefined;
  const image = input.socialImage || covers[input.path] || defaultOgImage;
  const locale = input.language === "zh" ? "zh_HK" : "en_HK";
  return {
    openGraph: {
      type: input.type ?? "website",
      siteName: site.name,
      title: input.title,
      description,
      url: input.path,
      locale,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: [image],
    },
  };
}
