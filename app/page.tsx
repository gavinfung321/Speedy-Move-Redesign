import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { GoogleCarousel } from "@/components/google-carousel";
import { HomeReviewDialog } from "@/components/home-review-dialog";
import { HomepageScroll } from "@/components/homepage-scroll";
import { ImportedBody } from "@/components/imported-body";
import { applyHomepageReviews, googleCardMark, loadGoogleReviews, reviewDateLabel } from "@/lib/gbp-reviews";
import { findPage, languageAlternates, seoTitle, socialMetadata } from "@/lib/pages";
import { HomepageSchema } from "@/components/homepage-schema";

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
  const reviews = await loadGoogleReviews();
  const html = applyHomepageReviews(body, reviews, "en");

  return (
    <>
      <HomepageSchema image={homepage.socialImage} includeWebsite />
      <article className="home-copy home-page">
        <ImportedBody html={html} variant="home" />
        <GoogleCarousel />
        <HomeReviewDialog language="en" />
        <HomepageScroll />
      </article>
    </>
  );
}
