import { SiteLayout } from "@/app/site-layout";

export { metadata } from "@/app/site-layout";

export default async function PageLayout({ children, params }: LayoutProps<"/[...slug]">) {
  const { slug } = await params;
  return <SiteLayout lang={slug[0] === "zh" ? "zh-HK" : "en-HK"}>{children}</SiteLayout>;
}
