import { site } from "@/lib/site";

export function HomepageContact({ zh }: { zh: boolean }) {
  return (
    <section className="home-copy" data-shared="contact-info">
      <h2>{zh ? "聯絡我們" : "Contact Speedy Move"}</h2>
      <p className="homepage-contact-intro">
        {zh
          ? "如需報價，請透過 WhatsApp 傳送相片並註明地區。我們全天候回覆查詢。"
          : "For a quote, send us photos and your district on WhatsApp. We reply 24/7."}
      </p>
      <div className="contact-layout">
        <ul className="contact-facts">
          <li><a href={site.whatsapp}><img className="contact-whatsapp" src="/whatsapp.svg" width="24" height="24" alt="" /><span>{zh ? "WhatsApp：" : "WhatsApp: "}<strong>{site.phoneDisplay}</strong></span></a></li>
          <li><a href={`tel:${site.phoneTel}`}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"/></svg><span>{zh ? "電話：" : "Call: "}<strong>{site.phoneDisplay}</strong></span></a></li>
          <li><a href={`mailto:${site.email}`}><svg viewBox="2.7 4.7 18.6 14.6" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span>{zh ? "電郵：" : "Email: "}<strong>{site.email}</strong></span></a></li>
          <li><svg viewBox="5.2 4.4 13.6 17.6" aria-hidden="true"><path d="M12 21.2c0 0-6-5.1-6-10a6 6 0 0 1 12 0c0 4.9-6 10-6 10Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><circle cx="12" cy="11.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span>{zh ? "地址：" : "Address: "}<strong>{zh ? "香港九龍觀塘道460號觀塘工業中心9樓N室" : site.address}</strong></span></li>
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
