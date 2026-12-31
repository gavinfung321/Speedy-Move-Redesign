"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site, profiles } from "@/lib/site";

const services = [
  { en: "Junk Removal", zh: "清理垃圾", enPath: "/junk-removal/", zhPath: "/zh/清理垃圾/" },
  { en: "Furniture Disposal", zh: "棄置傢俬", enPath: "/furniture-disposal/", zhPath: "/zh/棄置傢俬/" },
  { en: "Appliance Removal", zh: "棄置電器", enPath: "/appliance-removal/", zhPath: "/zh/棄置電器/" },
  { en: "Moving", zh: "搬屋", enPath: "/moving/", zhPath: "/zh/搬屋/" },
  { en: "Demolition & Reinstatement", zh: "清拆及還原工程", enPath: "/demolition-and-restoration/", zhPath: "/zh/清拆服務/" },
];

const icons = {
  Facebook: <path d="M14 22v-9h3l.5-3.5H14V7c0-1 .3-1.8 1.9-1.8H18V2.1C17.6 2 16.4 2 15 2c-3 0-5 1.8-5 5v2.5H7V13h3v9z" />,
  Instagram: <>
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
    </g>
    <circle cx="17.5" cy="6.5" r="1.2" />
  </>,
  LinkedIn: <>
    <circle cx="5" cy="5" r="2.1" />
    <path d="M3.2 8.5h3.6V21H3.2zm6 0h3.5v1.7c.8-1.3 2.1-2 3.9-2 3.6 0 4.4 2.3 4.4 5.6V21h-3.7v-6.5c0-1.6-.3-3-2.1-3-1.9 0-2.3 1.4-2.3 3V21H9.2z" />
  </>,
};

export function SiteFooter() {
  const pathname = usePathname();
  const addressSplit = site.address.lastIndexOf(", ") + 2;
  const chinese = pathname.startsWith("/zh/") || pathname === "/zh";

  return (
    <footer className="site-footer bg-[var(--moss)] text-white">
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-8 md:grid-cols-3 md:gap-8 md:py-12">
        <div>
          <p className="text-lg font-extrabold">Speedy Move</p>
          <p className="mt-3 text-sm leading-6 text-white/80">
            {chinese
              ? "香港清理垃圾、棄置傢俬、搬屋及清拆服務。"
              : "Junk removal, furniture disposal, moving, and demolition across Hong Kong."}
          </p>

        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-white/70">{chinese ? "服務項目" : "Services"}</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-3 text-sm md:mt-3 md:block md:space-y-2">
            {services.map((item) => (
              <li key={item.enPath}>
                <Link href={chinese ? item.zhPath : item.enPath} className="transition-colors duration-150 hover:text-[var(--orange)]">
                  {chinese ? item.zh : item.en}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-white/70">{chinese ? "聯絡" : "Contact"}</p>
          <ul className="mt-1 text-sm md:mt-3 md:space-y-2 leading-6">
            <li>
              <a href={site.whatsapp} className="transition-colors duration-150 hover:text-[var(--orange)]">
                {chinese ? "WhatsApp 報價" : "WhatsApp for a quote"}
              </a>
            </li>
            <li>
              <a href={`tel:${site.phoneTel}`} className="transition-colors duration-150 hover:text-[var(--orange)]">
                {chinese ? "致電" : "Call"} {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="transition-colors duration-150 hover:text-[var(--orange)]">
                {site.email}
              </a>
            </li>
            <li>{chinese ? <>香港九龍觀塘道460號觀塘工業中心<span className="whitespace-nowrap">9樓N室</span></> : <>{site.address.slice(0, addressSplit)}<span className="whitespace-nowrap">{site.address.slice(addressSplit)}</span></>}</li>
          </ul>
          <div className="footer-socials">
            {(Object.keys(profiles) as (keyof typeof profiles)[]).map(name => (
              <a key={name} href={profiles[name]} target="_blank" rel="noopener noreferrer"
                aria-label={`Speedy Move ${name} ${chinese ? "（在新分頁開啟）" : "(opens in a new tab)"}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icons[name]}</svg>
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 border-t border-white/20 pt-2 text-sm text-white/80 md:col-span-3 md:pt-4">
          <Link href={chinese ? "/zh/首頁/" : "/"}>{chinese ? "首頁" : "Home"}</Link>
          <Link href={chinese ? "/zh/聯絡我們/" : "/contact/"}>{chinese ? "聯絡我們" : "Contact"}</Link>
          {chinese ? <Link href="/zh/條款及細則/">條款及細則</Link> : <Link href="/terms-conditions/" hrefLang="en">Terms and Conditions</Link>}
          <p className="md:ml-auto">
            {chinese ? "網站製作：" : "Website by "}
            <a href="https://hkaiautomation.com/" className="underline underline-offset-4">HKAAA</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
