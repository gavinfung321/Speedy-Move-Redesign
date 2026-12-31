export const site = {
  name: "Speedy Move",
  url: "https://speedy-move.com",
  phoneDisplay: "(852) 9847 7838",
  phoneTel: "+85298477838",
  whatsapp: "https://wa.me/85298477838",
  email: "info@speedy-move.com",
  address: "Room N, 9/F, Kwun Tong Industrial Centre, 460 Kwun Tong Road, Kowloon, Hong Kong",
  title: "Junk Removal | Furniture Disposal | Moving service in Hong Kong",
  description:
    "Speedy Move provides eco-friendly junk removal, furniture disposal & moving service for homes & businesses throughout Hong Kong. WhatsApp us for free quote now!",
} as const;

export const profiles = {
  Facebook: "https://www.facebook.com/SpeedyMoveHK/",
  Instagram: "https://www.instagram.com/speedymovehk/",
  LinkedIn: "https://www.linkedin.com/company/speedymovehk/",
} as const;

export const businessId = site.url + "/#business";
export const websiteId = site.url + "/#website";
export const businessSchema = {
  "@id": businessId,
  "@type": "LocalBusiness",
  name: site.name,
  url: site.url + "/",
  image: new URL("/wp-content/uploads/speedy-move-home-share.jpg", site.url).href,
  logo: new URL("/wp-content/uploads/2023/10/Junk-removal-Hong-Kong-2.png", site.url).href,
  sameAs: Object.values(profiles),
  telephone: site.phoneTel,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Room N, 9/F, Kwun Tong Industrial Centre, 460 Kwun Tong Road",
    addressLocality: "Kowloon",
    addressRegion: "Hong Kong",
    addressCountry: "HK",
  },
  areaServed: "Hong Kong",
} as const;
