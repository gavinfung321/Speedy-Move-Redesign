import { HomepageContact } from "@/components/homepage-contact";
import styles from "./ubw.module.css";
import { OrderContents } from "@/components/order-contents";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { loadPageReviews } from "@/lib/review-isr";
import { notFound, permanentRedirect } from "next/navigation";
import { CarouselControls } from "@/components/carousel-controls";
import { GoogleCarousel } from "@/components/google-carousel";
import { addHomeHighlights } from "@/lib/home-highlights";
import { HomeReviewDialog } from "@/components/home-review-dialog";
import { HomepageScroll } from "@/components/homepage-scroll";
import { PageSchema } from "@/components/page-schema";
import type { PageRecord } from "@/lib/pages";
import { HomepageSchema } from "@/components/homepage-schema";
import { HeroPreload } from "@/components/hero-preload";
import { ContactForm } from "@/components/contact-form";
import { ResidentialNavigation } from "@/components/residential-navigation";
import { DemoServiceTabs } from "@/components/demo-service-tabs";
import { ImportedBody } from "@/components/imported-body";
import bodyIndex from "@/content/body-index.json";
import { PostFooter } from "@/components/post-footer";
import { layoutCategoryPage, layoutChineseBlog, layoutCompanyPage, layoutContactPage, layoutPostPage, postCategory, relatedPosts } from "@/lib/company-layout";
import { layoutChineseDemolition } from "@/lib/demolition-layout";
import { demolitionJsonLd } from "@/lib/demolition-schema";
import { layoutChineseContact, layoutCollectionAreas, layoutChineseHome, layoutChineseMoving } from "@/lib/home-layout";
import { layoutItemPage, processFirst } from "@/lib/item-layout";
import { layoutLocationsPage, layoutNeighbourhoodPage } from "@/lib/location-layout";
import { allPages, findPage, languageAlternates, pageSlug, seoTitle, socialMetadata } from "@/lib/pages";
import { layoutBlog } from "@/lib/home-layout";
import { highlights } from "@/lib/home-highlights";
import { applianceQuote, clearanceQuote, junkQuote } from "@/lib/home-quote";
import { companyReviewsHtml, reviewBadge, furnitureReviewsHtml, applyHomepageReviews, googleCardMark, reviewDateLabel } from "@/lib/gbp-reviews";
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
  // Resolve local routes on demand so concurrent dev requests don't race
  // while Next rewrites its shared prerender manifest for this catch-all.
  if (process.env.NODE_ENV === "development") return [];
  return allPages
    .filter((page) => page.path !== "/" && page.template !== "category")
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
      type: page.socialType,
      socialImage: page.socialImage,
      title: page.socialTitle ?? title,
      description: page.socialDescription ?? description,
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
  const raw = (await readBody(pagePath)).replaceAll("http://wa.me/+85298477838", site.whatsapp);
  const source = page.template === "article"
    ? raw.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, "")
    : raw;
  return <>
    <PageSchema page={page} source={raw} />
    <PageContent page={page} source={source} />
  </>;
}

async function PageContent({ page, source }: { page: PageRecord; source: string }) {
  const collectionPage = page.template === "item-service" || page.template === "core-service";
  const body = collectionPage
    ? source.replaceAll('data-shared="how-it-works"', 'data-shared="how-it-works-furniture"')
      .replaceAll('data-shared="how-it-works-zh"', 'data-shared="how-it-works-collection-zh"')
    : source;
  const parent = page.parentPath ? findPage(page.parentPath) : undefined;
  const isBicycle = page.path === "/bicycle-removal/" || page.path === "/zh/棄置單車/";
  // Keep the shared collection layout when an item moves to Junk Removal.
  const isCarpet = page.path === "/carpet-removal/" || page.path === "/zh/棄置地毯/";
  const isFridge = page.path === "/refrigerator-removal/" || page.path === "/zh/棄置雪櫃/";
  const isWasher = page.path === "/washer-dryer-removal/" || page.path === "/zh/棄置洗衣機及乾衣機/";
  const isAirConditioner = page.path === "/air-conditioner-removal/" || page.path === "/zh/棄置冷氣機/";
  const isElectronics = body.includes("<section data-electronics-reviews>");
  const isKitchen = body.includes("<section data-appliance-reviews>") && !isAirConditioner && !isFridge && page.template === "item-service";
  const collectionGroup = body.match(/<section data-(fitness|billiards|playset|household|grill|garden|glass|bath|debris|metal|tyres|discovery)-reviews>/)?.[1] as "fitness" | "billiards" | "playset" | "household" | "grill" | "garden" | "glass" | "bath" | "debris" | "metal" | "tyres" | "discovery" | undefined;
  const isSofa = page.path === "/sofa-removal/" || page.path === "/zh/棄置梳化/";
  const serviceClass = isSofa ? "home-copy service-page furniture-subservice clearance-page"
    : collectionGroup || isKitchen || isElectronics || isAirConditioner || isBicycle || isCarpet || isFridge || isWasher || parent?.path === "/furniture-disposal/" || parent?.path === "/zh/棄置傢俬/"
    ? "home-copy service-page furniture-subservice"
    : "home-copy service-page";
  const isAppliance = page.path === "/appliance-removal/" || page.path === "/zh/棄置電器/";
  const serviceBody = layoutCollectionAreas(!isAppliance && page.template === "item-service" ? layoutItemPage(body, Boolean(parent)) : body, page.path);
  const hero = body.startsWith('<section class="page-hero"');
  const isFurnitureDisposal = page.path === "/furniture-disposal/" || page.path === "/zh/棄置傢俬/";
  const isMattress = page.path === "/mattress-disposal/" || page.path === "/zh/棄置床褥/";
  const isBed = page.path === "/bed-removal/" || page.path === "/zh/棄置床架/";
  const isWardrobe = page.path === "/wardrobe-removal/" || page.path === "/zh/棄置衣櫃/";
  const isTable = page.path === "/table-desk-removal/" || page.path === "/zh/棄置桌子與書桌/";
  const isChair = page.path === "/massage-chair-disposal/" || page.path === "/zh/棄置按摩椅/";
  const isPiano = page.path === "/piano-removal/" || page.path === "/zh/棄置鋼琴/";
  const isOutdoor = page.path === "/outdoor-furniture-removal/" || page.path === "/zh/戶外傢俬棄置/";
  const isOffice = page.path === "/moving/office-relocation/" || page.path === "/zh/辦公室搬遷/";
  const reviewService = body.includes("<section data-junk-reviews>") ? "junk" : isOffice ? "office" : body.includes("<section data-moving-reviews>") ? "moving" : collectionGroup ? collectionGroup : isElectronics ? "electronics" : isWasher ? "washer" : isKitchen || isAppliance || isFridge || isAirConditioner ? "appliance" : isCarpet ? "carpet" : isBicycle ? "bicycle" : isOutdoor ? "outdoor" : isPiano ? "piano" : isChair ? "chair" : isTable ? "table" : isWardrobe ? "wardrobe" : isBed ? "bed" : isMattress ? "mattress" : isSofa ? "sofa" : "furniture";
  const showServiceReviews = isFurnitureDisposal || reviewService !== "furniture";
  const furnitureLanguage = page.language === "zh" ? "zh" : "en";
  const reviewData = showServiceReviews ? await loadPageReviews() : null;
  const furnitureReviews = showServiceReviews
    ? furnitureReviewsHtml(reviewData, furnitureLanguage, reviewService, page.path)
    : "";
  const withReviews = (html: string) => {
    if (isSofa) {
      html = html.replace("<!--rating-->", () => reviewBadge(reviewData, furnitureLanguage))
        .replace('<section class="service-faq">', `<section class="home-copy${furnitureLanguage === "zh" ? " faq-zh" : ""}" id="furniture-faq" data-shared="faq">`);
    }
    if (isAppliance || isFurnitureDisposal || reviewService === "junk") {
      const quote = (isAppliance ? applianceQuote : isFurnitureDisposal ? clearanceQuote : junkQuote)(furnitureLanguage === "zh");
      html = html.replace("<!--rating-->", () => reviewBadge(reviewData, furnitureLanguage))
        .replace("<!--benefits-->", () => highlights(furnitureLanguage, isFurnitureDisposal, isAppliance))
        .replaceAll(site.whatsapp, () => quote);
    }
    return html.replace(reviewService === "furniture" ? "<!--furniture-reviews-->" : `<section data-${reviewService}-reviews></section>`, () => furnitureReviews);
  };
  const reviewControls = showServiceReviews && (
    <><GoogleCarousel /><HomeReviewDialog language={furnitureLanguage} /></>
  );
  if (page.path === "/unauthorized-structure-demolition/" || page.path === "/zh/清拆僭建物/") {
    const zh = furnitureLanguage === "zh";
    const reviews = await loadPageReviews();
    const draft = zh
      ? "你好，我想查詢僭建物清拆服務。\n1. 相片或影片：\n2. 面積或圖則：\n3. 工程地址：\n4. 清拆及還原指引或政府文件（如有）："
      : "Hi, I’d like a quote for unauthorised structure removal.\n1. Photos or video:\n2. Floor area or plans:\n3. Property address:\n4. Removal and reinstatement guidelines or government documents (if available):";
    const url = site.whatsapp + "?text=" + encodeURIComponent(draft);
    const html = body.replaceAll(site.whatsapp, () => url)
      .replace("<!--rating-->", () => reviewBadge(reviews, furnitureLanguage))
      .replace("<!--benefits-->", () => highlights(furnitureLanguage, false, false, true))
      .replace("<!--company-reviews-->", () => companyReviewsHtml(reviews, furnitureLanguage));
    return <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(demolitionJsonLd(page, body)).replace(/</g, "\\u003c") }} />
      <article className={"home-copy service-page clearance-page " + styles.removal}>
        <ImportedBody html={html} variant="home" language={furnitureLanguage} />
        <HomepageContact zh={zh} removalUrl={url} />
        <GoogleCarousel /><HomeReviewDialog language={furnitureLanguage} />
      </article>
    </>;
  }
  const serviceTemplates = new Set(["core-service", "item-service", "moving", "demolition"]);
  if (page.path === "/locations/" || page.path === "/zh/服務地區/") {
    return (
      <article className="home-copy location-page">
        <ImportedBody html={layoutLocationsPage(body).replace('<div data-shared="contact-info-zh"></div>', () => layoutChineseContact())} variant="home" />
      </article>
    );
  }

  if (page.template === "location" && (page.language === "en" || page.path === "/zh/服務地區/愉景灣/")) {
    return (
      <article className="home-copy service-page">
        <ImportedBody route={page.path} html={withReviews(layoutNeighbourhoodPage(body))} variant="home" language={furnitureLanguage} />
        {reviewControls}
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

  if (page.path === "/zh/關於我們/" || page.path === "/zh/常見問題/" || page.path === "/zh/收費/" || (page.language === "en" && (page.path === "/pricing/" || page.path === "/faq/" || page.path === "/our-story/" || page.path === "/blog/" || page.path === "/terms-conditions/"))) {
    return (
      <article className={(page.path === "/our-story/" || page.path === "/zh/關於我們/") ? "home-copy service-page story-page" : (page.path === "/faq/" || page.path === "/zh/常見問題/") ? "home-copy service-page faq-page" : "home-copy service-page"}>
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
        {body.includes('class="order-contents"') && <OrderContents key={page.path} />}
        <PostFooter previous={related.previous} next={related.next} similar={related.similar} language={page.language} />
      </article>
    );
  }


  if (page.language === "en" && page.template === "demolition") {
    const schema = demolitionJsonLd(page, body);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
        <article className="home-copy service-page demolition-page">
          <ImportedBody html={processFirst(layoutChineseDemolition(body, { locale: "en" }))} variant="home" />
          <DemoServiceTabs />
          {(["/restaurant-demolition/", "/zh/餐廳清拆/", "/office-demolition/", "/zh/辦公室清拆/", "/shop-demolition/", "/zh/商舖清拆/", "/public-housing-demolition/", "/zh/公屋清拆/", "/home-demolition/", "/zh/住宅清拆/", "/demolition-and-restoration/", "/zh/清拆服務/"].includes(page.path)) && <ResidentialNavigation />}
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "en" && (serviceTemplates.has(page.template) || page.path === "/donation/")) {
    return (
      <>
        {isFurnitureDisposal && <HeroPreload image="furniture" />}
        {page.path === "/junk-removal/" && <HeroPreload image="junk" />}
        <article className={isAppliance ? "home-copy service-page clearance-page appliance-page" : isFurnitureDisposal ? "home-copy service-page clearance-page" : reviewService === "junk" ? "home-copy service-page clearance-page junk-page" : serviceClass}>
          <ImportedBody route={page.path} collection={isFurnitureDisposal || isAppliance || serviceClass.includes("furniture-subservice")} html={withReviews(isAppliance ? serviceBody : processFirst(serviceBody))} variant="home" language="en" breadcrumb={parent && [parent, page]} />
          <CarouselControls />
          {reviewControls}
        </article>
      </>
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
      <>
        <article className="home-copy service-page">
          <ImportedBody route={page.path} html={withReviews(processFirst(layoutChineseMoving(body)))} variant="home" breadcrumb={parent && [parent, page]} />
          {reviewControls}
          <CarouselControls />
        </article>
      </>
    );
  }

  if (page.language === "zh" && (page.path === "/zh/清理垃圾/" || page.path === "/zh/棄置傢俬/")) {
    return (
      <>
        <HeroPreload image={isFurnitureDisposal ? "furniture" : "junk"} />
        <article className={isFurnitureDisposal ? "home-copy service-page clearance-page" : reviewService === "junk" ? "home-copy service-page clearance-page junk-page" : serviceClass}>
          <ImportedBody route={page.path} collection={isFurnitureDisposal} html={withReviews(isFurnitureDisposal ? body.replace("<!--clearance-guides-->", () => layoutBlog("furniture-guides-zh")) : body)} variant="home" />
          <CarouselControls />
          {reviewControls}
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
        <article className="home-copy service-page demolition-page">
          <ImportedBody html={processFirst(layoutChineseDemolition(body))} variant="home" />
          <DemoServiceTabs />
          {(["/restaurant-demolition/", "/zh/餐廳清拆/", "/office-demolition/", "/zh/辦公室清拆/", "/shop-demolition/", "/zh/商舖清拆/", "/public-housing-demolition/", "/zh/公屋清拆/", "/home-demolition/", "/zh/住宅清拆/", "/demolition-and-restoration/", "/zh/清拆服務/"].includes(page.path)) && <ResidentialNavigation />}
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
    const reviews = await loadPageReviews();
    const html = addHomeHighlights(applyHomepageReviews(laidOut, reviews, "zh"), "zh");
    return (
      <>
        <HeroPreload image="home" />
        <HomepageSchema />
        <article className="home-copy home-page">
          <ImportedBody collection html={html} variant="home" />
          <GoogleCarousel />
          <HomeReviewDialog language="zh" />
          <HomepageScroll />
        </article>
      </>
    );
  }

  if (page.language === "zh" && page.template === "item-service") {
    return (
      <article className={isAppliance ? "home-copy service-page clearance-page appliance-page" : isFurnitureDisposal ? "home-copy service-page clearance-page" : reviewService === "junk" ? "home-copy service-page clearance-page junk-page" : serviceClass}>
        <ImportedBody route={page.path} collection={isFurnitureDisposal || isAppliance || serviceClass.includes("furniture-subservice")} html={withReviews(isAppliance ? serviceBody : processFirst(serviceBody))} variant="home" breadcrumb={parent && [parent, page]} />
        {reviewControls}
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
        <Link href="/" className="font-bold text-[var(--text-link)] transition-colors duration-150 hover:text-[var(--ink)]">
          Back to the homepage
        </Link>
      </p>
    </article>
  );
}
