import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { CarouselControls } from "@/components/carousel-controls";
import { GoogleCarousel } from "@/components/google-carousel";
import { HomeReviewDialog } from "@/components/home-review-dialog";
import { HomepageScroll } from "@/components/homepage-scroll";
import { HomepageSchema } from "@/components/homepage-schema";
import { ContactForm } from "@/components/contact-form";
import { DemoServiceTabs } from "@/components/demo-service-tabs";
import { ImportedBody } from "@/components/imported-body";
import bodyIndex from "@/content/body-index.json";
import { PostFooter } from "@/components/post-footer";
import { layoutCategoryPage, layoutChineseBlog, layoutCompanyPage, layoutContactPage, layoutMovingProcess, layoutPostPage, postCategory, relatedPosts } from "@/lib/company-layout";
import { layoutChineseDemolition } from "@/lib/demolition-layout";
import { demolitionJsonLd } from "@/lib/demolition-schema";
import { layoutChineseHome, layoutChineseJunk, layoutChineseMoving, layoutChineseProcess } from "@/lib/home-layout";
import { layoutItemPage } from "@/lib/item-layout";
import { layoutLocationsPage, layoutNeighbourhoodPage } from "@/lib/location-layout";
import { allPages, findPage, languageAlternates, pageSlug, seoTitle, socialMetadata } from "@/lib/pages";
import { applyHomepageReviews, googleCardMark, loadGoogleReviews, reviewDateLabel } from "@/lib/gbp-reviews";
import { site } from "@/lib/site";

const bodies = bodyIndex as Record<string, { id: string }>;

async function readBody(pagePath: string): Promise<string> {
  const entry = bodies[pagePath];
  if (!entry) return "";
  try {
    return await readFile(path.join(process.cwd(), "content", "bodies", `${entry.id}.html`), "utf8");
  } catch {
    return "";
  }
}

type RouteParams = { slug: string[] };

function routePath(slug: string[]): string {
  const decoded = slug.map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      return segment;
    }
  });
  return `/${decoded.join("/")}/`;
}

export function generateStaticParams(): RouteParams[] {
  return allPages
    .filter((page) => page.path !== "/")
    .map((page) => ({ slug: pageSlug(page.path) }));
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { slug } = await params;
  const page = findPage(routePath(slug));
  if (!page) return {};
  const title = seoTitle(page);
  const description = page.description || undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: page.path, languages: languageAlternates(page.path) },
    ...socialMetadata({
      socialImage: page.socialImage,
      title,
      description,
      path: page.path,
      language: page.language,
    }),
  };
}

export default async function ChecklistPage({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;
  const pagePath = routePath(slug);
  if (pagePath === "/zh/\u5bb6\u5c45\u5783\u573e/") {
    permanentRedirect("/zh/\u5bb6\u5c45\u5783\u573e\u8655\u7406/");
  }
  const page = findPage(pagePath);
  if (!page) notFound();
  const source = await readBody(pagePath);
  const collectionPage = page.template === "item-service" || page.template === "core-service";
  const body = collectionPage
    ? source.replaceAll('data-shared="how-it-works"', 'data-shared="how-it-works-furniture"')
      .replaceAll('data-shared="how-it-works-zh"', 'data-shared="how-it-works-collection-zh"')
    : source;
  const parent = page.parentPath ? findPage(page.parentPath) : undefined;
  const serviceBody = page.template === "item-service" ? layoutItemPage(body, Boolean(parent)) : body;
  const hero = body.startsWith('<section class="page-hero"');
  const isFurnitureDisposal = page.path === "/furniture-disposal/" || page.path === "/zh/棄置傢俬/";
  const furnitureSchema = isFurnitureDisposal && (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.language === "zh" ? "棄置傢俬服務" : "Furniture Disposal in Hong Kong",
      url: new URL(page.path, site.url).href,
      areaServed: { "@type": "AdministrativeArea", name: "Hong Kong" },
      provider: { "@type": "MovingCompany", name: site.name, url: site.url },
    }).replace(/</g, "\\u003c") }} />
  );

  const serviceTemplates = new Set(["core-service", "item-service", "moving", "demolition"]);
  if (page.language === "en" && page.path === "/locations/") {
    return (
      <article className="home-copy location-page">
        <ImportedBody html={layoutLocationsPage(body)} variant="home" />
      </article>
    );
  }

  if (page.language === "en" && page.template === "location") {
    return (
      <article className="home-copy service-page">
        <ImportedBody html={layoutNeighbourhoodPage(body)} variant="home" />
        <CarouselControls />
      </article>
    );
  }

  if ((page.language === "en" && page.path === "/contact/") || (page.language === "zh" && page.path === "/zh/聯絡我們/")) {
    const contact = layoutContactPage(body, page.language === "zh" ? "zh" : "en");
    return (
      <article className="home-copy service-page">
        <div className="home-copy">
          <div dangerouslySetInnerHTML={{ __html: contact.hero }} />
          <ul className="contact-points" dangerouslySetInnerHTML={{ __html: contact.facts }} />
          <div className="service-detail contact-ask">
            <div dangerouslySetInnerHTML={{ __html: contact.close }} />
            <ContactForm language={page.language === "zh" ? "zh" : "en"} />
          </div>
        </div>
      </article>
    );
  }

  if (page.language === "zh" && page.path === "/zh/網誌/") {
    return (
      <article className="home-copy service-page">
        <ImportedBody html={layoutChineseBlog(body)} variant="home" />
      </article>
    );
  }

  if (page.language === "en" && (page.path === "/pricing/" || page.path === "/faq/" || page.path === "/our-story/" || page.path === "/blog/" || page.path === "/terms-conditions/")) {
    return (
      <article className={page.path === "/our-story/" ? "home-copy service-page story-page" : "home-copy service-page"}>
        <ImportedBody html={layoutCompanyPage(page.path, body)} variant="home" />
      </article>
    );
  }

  if (page.language === "en" && page.template === "category") {
    const blog = await readBody("/blog/");
    return (
      <article className="home-copy service-page">
        <ImportedBody html={layoutCategoryPage(page.title, blog)} variant="home" />
      </article>
    );
  }

  if ((page.language === "en" || page.language === "zh") && page.template === "article") {
    const related = relatedPosts(page.path);
    return (
      <article className="home-copy service-page">
        <ImportedBody html={layoutPostPage(page.path, page.title, postCategory(page.path), body)} variant="home" />
        <PostFooter previous={related.previous} next={related.next} similar={related.similar} language={page.language} />
      </article>
    );
  }

  if (page.language === "en" && page.path === "/moving-process/") {
    return (
      <article className="home-copy service-page process-page">
        <ImportedBody html={layoutMovingProcess(body)} variant="home" />
        <CarouselControls />
      </article>
    );
  }

  if (page.language === "en" && page.template === "demolition") {
    const schema = demolitionJsonLd(page, body);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <article className="home-copy service-page">
          <ImportedBody html={layoutChineseDemolition(body, { locale: "en" })} variant="home" />
          <DemoServiceTabs />
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "en" && (serviceTemplates.has(page.template) || page.path === "/donation/")) {
    return (
      <>
        {furnitureSchema}
        <article className="home-copy service-page">
          <ImportedBody html={serviceBody} variant="home" language="en" breadcrumb={parent && [parent, page]} />
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "zh" && page.path === "/zh/搬屋流程/") {
    return (
      <article className="home-copy service-page process-page">
        <ImportedBody html={layoutChineseProcess(body)} variant="home" />
        <CarouselControls />
      </article>
    );
  }

  if (
    page.language === "zh" &&
    (page.path === "/zh/搬屋/" ||
      page.path === "/zh/住宅搬屋/" ||
      page.path === "/zh/辦公室搬遷/" ||
      page.path === "/zh/倉庫搬運/" ||
      page.path === "/zh/搬別墅村屋/")
  ) {
    return (
      <article className="home-copy service-page">
        <ImportedBody html={layoutChineseMoving(body)} variant="home" />
        <CarouselControls />
      </article>
    );
  }

  if (page.language === "zh" && (page.path === "/zh/清理垃圾/" || page.path === "/zh/棄置傢俬/")) {
    return (
      <>
        {furnitureSchema}
        <article className="home-copy service-page">
          <ImportedBody html={layoutChineseJunk(body)} variant="home" />
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "zh" && page.path === "/zh/捐贈電器傢俬/") {
    return (
      <article className="home-copy service-page">
        <ImportedBody html={body} variant="home" />
        <CarouselControls />
      </article>
    );
  }

  if (page.language === "zh" && (page.template === "demolition" || page.path === "/zh/清拆常見問題/" || page.path === "/zh/工程案例/")) {
    const schema = demolitionJsonLd(page, body);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <article className="home-copy service-page">
          <ImportedBody html={layoutChineseDemolition(body)} variant="home" />
          <DemoServiceTabs />
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "zh" && page.template === "homepage") {
    const laidOut = layoutChineseHome(body)
      .replaceAll("<!--google-g-->", googleCardMark)
      .replaceAll(/<time datetime="([^"]+)"><\/time>/g, (_, iso: string) => {
        const label = reviewDateLabel(iso, "zh");
        return `<time datetime="${iso}">${label}</time>`;
      });
    const reviews = await loadGoogleReviews();
    const html = applyHomepageReviews(laidOut, reviews, "zh");
    return (
      <>
        <HomepageSchema image={page.socialImage} />
        <article className="home-copy home-page">
          <ImportedBody html={html} variant="home" />
          <GoogleCarousel />
          <HomeReviewDialog language="zh" />
          <HomepageScroll />
        </article>
      </>
    );
  }

  if (page.language === "zh" && page.template === "item-service") {
    return (
      <article className="home-copy service-page">
        <ImportedBody html={serviceBody} variant="home" breadcrumb={parent && [parent, page]} />
        <CarouselControls />
      </article>
    );
  }

  if (page.language === "zh") {
    return (
      <article className="home-copy service-page">
        {body ? <ImportedBody html={body} variant="home" /> : page.description ? <p>{page.description}</p> : null}
      </article>
    );
  }

  return (
    <article className={hero ? "mx-auto max-w-3xl px-4 pb-16" : "mx-auto max-w-3xl px-4 py-16"}>
      {hero ? null : <h1 className="text-4xl font-extrabold">{page.title}</h1>}
      {body ? (
        <div className={hero ? undefined : "mt-8"}>
          <ImportedBody html={body} variant="page" />
        </div>
      ) : page.description ? (
        <p className="mt-6 text-lg leading-8">{page.description}</p>
      ) : null}
      <a
        href={site.whatsapp}
        className="site-button mt-10 inline-flex rounded-[var(--radius-button)] bg-[var(--orange)] px-5 py-3 font-bold text-[var(--ink)]"
      >
        WhatsApp a quote
      </a>
      <p className="mt-8">
        <Link href="/" className="font-bold text-[var(--orange-deep)] transition-colors duration-150 hover:text-[var(--orange-link)]">
          Back to the homepage
        </Link>
      </p>
    </article>
  );
}
