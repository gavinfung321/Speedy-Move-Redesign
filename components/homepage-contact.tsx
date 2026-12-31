import { applianceQuote, clearanceQuote, homeQuote, junkQuote } from "@/lib/home-quote";
import { site } from "@/lib/site";

export function HomepageContact({ zh, directory = false, residential = false, pricing = false, housing = false, office = false, item = false, itemQuoteUrl, removalUrl, appliance = false, clearance = false, junk = false }: { directory?: boolean; residential?: boolean; pricing?: boolean; housing?: boolean; office?: boolean; item?: boolean; itemQuoteUrl?: string; removalUrl?: string; appliance?: boolean; junk?: boolean; zh: boolean; clearance?: boolean }) {
  const url = item ? (itemQuoteUrl ?? site.whatsapp) : removalUrl || (appliance ? applianceQuote(zh) : junk ? junkQuote(zh) : clearance ? clearanceQuote(zh) : homeQuote(zh).url);
  return (
    <section id={directory || housing || pricing || residential || office ? "quote-checklist" : undefined} className="home-copy" data-shared="contact-info">
      <h2>{zh ? "聯絡我們" : "Contact Us"}</h2>
      {directory ? <p className="homepage-contact-intro">{zh ? "WhatsApp 傳送現場相片或影片、面積及地址，即可免費初步估價。如有還原指引或政府文件，可一併提供。" : "WhatsApp us site photos or a video, the floor area and address for a free estimate. Include any reinstatement requirements or government documents you have."}</p> : office ? <p className="homepage-contact-intro">{zh ? "WhatsApp 傳送相片或影片、面積或圖則、地址、業主文件及交吉日期，即可免費初步估價。傳送前請遮蓋機密資料。" : "WhatsApp us photos or a video, the floor area or plans, address, landlord documents and handover date for a free estimate. Mask confidential details first."}</p> : residential ? <p className="homepage-contact-intro">{zh ? "WhatsApp 傳送單位相片或影片、面積及地址，即可免費初步估價。" : "WhatsApp us photos or a video of your flat, its size and address for a free estimate."}</p> : pricing ? <p className="homepage-contact-intro">{zh ? "透過 WhatsApp 傳送現場相片或影片、面積及地址，即可免費初步估價。" : "WhatsApp us photos or a video, the floor area and address for a free initial estimate."}</p> : housing ? <p className="homepage-contact-intro">{zh ? "WhatsApp 傳送單位相片、面積、屋邨名稱及服務日期，即可免費初步估價。" : "WhatsApp us photos of your flat, its size, the estate name and your preferred date for a free estimate."}</p> : removalUrl ? <p className="homepage-contact-intro">{zh ? "資料未齊也沒問題，先用 WhatsApp 傳送現場相片或清拆令，我們會跟你了解工程需要，免費初步估價。" : "Don’t have everything yet? WhatsApp us site photos or your removal order. We’ll go through the work with you and give you a free estimate."}</p> : appliance ? <p className="homepage-contact-intro">{zh ? "透過 WhatsApp 傳送電器相片、所在地區及希望上門的日期，即可免費報價。" : "WhatsApp us photos of your appliances, your location and preferred collection date for a free quote."}</p> : junk ? <p className="homepage-contact-intro">{zh ? "透過 WhatsApp 傳送物品相片或短片、所在地區及希望上門的日期，即可免費報價。" : "WhatsApp us photos or a short video, your location and preferred collection date for a free quote."}</p> : clearance ? <>
        <p className="homepage-contact-intro">{zh
          ? <>WhatsApp 傳送相片、所在地區及希望上門的日期，<span className="whitespace-nowrap">即可免費報價。</span></>
          : "WhatsApp us photos, your location and preferred collection date for a free quote."}</p>
      </> : <>
      <p className="homepage-contact-intro">
        {zh ? "透過 WhatsApp 傳送物品相片、所在地區及希望上門的日期，即可索取免費報價。" : "WhatsApp us photos of your items, your location and preferred date for a free quote."}
      </p>
      </>}
      <p className="cta"><a href={url}>{zh ? "免費報價" : "Get a Free Quote"}</a></p>

      <div className="contact-layout">
        <ul className="contact-facts">

          <li><a href={`tel:${site.phoneTel}`}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"/></svg><span>{zh ? "電話：" : "Call: "}<strong>{site.phoneDisplay}</strong></span></a></li>
          <li><a href={`mailto:${site.email}`}><svg viewBox="2.7 4.7 18.6 14.6" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span>{zh ? "電郵：" : "Email: "}<strong>{site.email}</strong></span></a></li>
          <li><svg viewBox="5.2 4.4 13.6 17.6" aria-hidden="true"><path d="M12 21.2c0 0-6-5.1-6-10a6 6 0 0 1 12 0c0 4.9-6 10-6 10Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="12" cy="11.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span>{zh ? "地址：" : "Address: "}<strong>{zh ? <>香港九龍觀塘道460號觀塘工業中心<span className="whitespace-nowrap">9樓N室</span></> : site.address}</strong></span></li>
        </ul>
        <iframe
          className="contact-map"
          title={zh ? "觀塘 Speedy Move 地圖" : "Map of Speedy Move in Kwun Tong"}
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=Kwun%20Tong%20Industrial%20Centre%2C%20460%20Kwun%20Tong%20Road%2C%20Kowloon&hl=${zh ? "zh-TW" : "en"}&z=15&output=embed`}
        />
      </div>
    </section>
  );
}
