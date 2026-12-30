import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { GoogleCarousel } from "@/components/google-carousel";
import { addHomeHighlights } from "@/lib/home-highlights";
import { HomeReviewDialog } from "@/components/home-review-dialog";
import { HomepageScroll } from "@/components/homepage-scroll";
import { ImportedBody } from "@/components/imported-body";
import { applyHomepageReviews, googleCardMark, reviewDateLabel } from "@/lib/gbp-reviews";
import { loadPageReviews } from "@/lib/review-isr";
import { findPage, languageAlternates, seoTitle, socialMetadata } from "@/lib/pages";
import { HomepageSchema } from "@/components/homepage-schema";
import { HeroPreload } from "@/components/hero-preload";

const homepage = findPage("/")!;
const title = seoTitle(homepage);

export const metadata: Metadata = {
  title: { absolute: title },
  description: homepage.description,
  alternates: {
    canonical: "/",
    languages: languageAlternates("/"),
  },
  ...socialMetadata({
    title,
    socialImage: homepage.socialImage,
    description: homepage.description,
    path: "/",
    language: "en",
  }),
};

export const revalidate = 3600;

export default async function Page() {
  const source = await readFile(path.join(process.cwd(), "content", "bodies", "4993.html"), "utf8");
  const body = source
    .replaceAll("<!--google-g-->", googleCardMark)
    .replaceAll(/<time datetime="([^"]+)"><\/time>/g, (_, iso: string) => {
      const label = reviewDateLabel(iso);
      return `<time datetime="${iso}">${label}</time>`;
    });
  const reviews = await loadPageReviews();
  const html = addHomeHighlights(applyHomepageReviews(body, reviews, "en"), "en");

  return (
    <>
      <HeroPreload image="home" />
      <HomepageSchema includeWebsite />
      <article className="home-copy home-page">
        <ImportedBody collection html={html} variant="home" />
        <GoogleCarousel />
        <HomeReviewDialog language="en" />
        <HomepageScroll />
      </article>
    </>
  );
}
