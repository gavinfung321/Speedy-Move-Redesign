import { readFileSync } from "node:fs";
import path from "node:path";
import { getCache } from "@vercel/functions";
import { gbpClient } from "@/lib/gbp-auth";

const DAY = 86_400;
const REVIEW_KEY = "speedy-move-google-reviews-v1";
const RETENTION = 28 * DAY;

type GoogleReview = {
  reviewer?: { displayName?: string; profilePhotoUrl?: string };
  starRating?: string;
  comment?: string;
  createTime?: string;
  updateTime?: string;
};

type ReviewsPayload = {
  reviews?: GoogleReview[];
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
};

const STAR_VALUE: Record<string, number> = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export type HomepageReviews = {
  averageRating: number;
  totalReviewCount: number;
  reviews: { name: string; stars: number; text: string; photo: string; when: string }[];
};

function refreshToken() {
  if (process.env.GBP_REFRESH_TOKEN) return process.env.GBP_REFRESH_TOKEN;
  try {
    const file = readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
    const raw = file.match(/^GBP_REFRESH_TOKEN=(.*)$/m)?.[1];
    if (!raw) return "";
    return raw.startsWith('"') ? (JSON.parse(raw) as string) : raw;
  } catch {
    return "";
  }
}

async function accessToken() {
  const refresh = refreshToken();
  if (!refresh) return "";
  const { id, secret } = gbpClient();
  const body = new URLSearchParams({
    client_id: id,
    client_secret: secret,
    refresh_token: refresh,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store", signal: AbortSignal.timeout(5000),
  });
  const payload = (await response.json()) as { access_token?: string; error?: string };
  if (!response.ok) {
    const reason = ["invalid_grant", "invalid_client", "unauthorized_client"].includes(payload.error || "")
      ? payload.error : "request failed";
    console.error("[reviews] Google OAuth", response.status, reason);
  }
  return response.ok ? payload.access_token || "" : "";
}

function originalComment(comment: string) {
  const original = "(Original)";
  const translated = "(Translated by Google)";
  let text = comment;
  if (text.includes(original)) text = text.slice(text.lastIndexOf(original) + original.length);
  const translatedAt = text.indexOf(translated);
  if (translatedAt >= 0) text = text.slice(0, translatedAt);
  return text.replace(/^\(Translated by Google\)\s*/i, "").trim();
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === "&") return "&amp;";
    if (char === "<") return "&lt;";
    if (char === ">") return "&gt;";
    if (char === '"') return "&quot;";
    return "&#x27;";
  });
}

function starSpans(score: number) {
  return Array.from({ length: 5 }, (_, index) => {
    const fill = Math.max(0, Math.min(1, score - index)) * 100;
    return `<span style="--fill:${fill}%"></span>`;
  }).join("");
}

type ReviewLanguage = "en" | "zh";

function relativeDate(iso: string, language: ReviewLanguage) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return { label: "", iso: "" };
  const elapsed = Date.now() - then;
  if (elapsed < 0) return { label: language === "zh" ? "今天" : "today", iso };
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const format = new Intl.RelativeTimeFormat(language === "zh" ? "zh-Hant" : "en", { numeric: "always" });
  if (elapsed < hour) return { label: format.format(-Math.max(1, Math.round(elapsed / minute)), "minute"), iso };
  if (elapsed < day) return { label: format.format(-Math.round(elapsed / hour), "hour"), iso };
  if (elapsed < 7 * day) return { label: format.format(-Math.round(elapsed / day), "day"), iso };
  if (elapsed < 30 * day) return { label: format.format(-Math.max(1, Math.round(elapsed / (7 * day))), "week"), iso };
  if (elapsed < 365 * day) return { label: format.format(-Math.max(1, Math.round(elapsed / (30.44 * day))), "month"), iso };
  return { label: format.format(-Math.max(1, Math.round(elapsed / (365.25 * day))), "year"), iso };
}

function skipReviewer(name: string) {
  const clean = name.trim().toLowerCase().replace(/\.$/, "");
  return clean.includes("@") || ["justine si", "lila", "happy shopper", "jonathan k"].includes(clean);
}

function photoUrl(url: string | undefined) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

const googleWordmark = `<svg class="google-wordmark" viewBox="0 0 272 92" role="img" aria-label="Google"><path fill="#EA4335" d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/><path fill="#FBBC05" d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/><path fill="#4285F4" d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"/><path fill="#34A853" d="M225 3v65h-9.5V3h9.5z"/><path fill="#EA4335" d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"/><path fill="#4285F4" d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91.36 15.93 16.32.47 35.3.47c10.5 0 17.98 4.12 23.6 9.49l-6.64 6.64c-4.03-3.78-9.49-6.72-16.97-6.72-13.86 0-24.7 11.17-24.7 25.03 0 13.86 10.84 25.03 24.7 25.03 8.99 0 14.11-3.61 17.39-6.89 2.66-2.66 4.41-6.46 5.1-11.65l-22.49.01z"/></svg>`;

export function reviewDateLabel(iso: string, language: ReviewLanguage = "en") {
  return relativeDate(iso, language).label;
}

export const googleCardMark = `<svg class="google-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/><path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/></svg>`;

export function googleReviewScore(data: HomepageReviews | null, language: ReviewLanguage) {
  const chinese = language === "zh";
  const countLabel = chinese ? "則評論" : "reviews";
  const viewLabel = chinese ? "查看所有評論" : "Read all reviews";
  const starsLabel = (stars: number | string) => chinese ? `${stars} 星（滿分 5 星）` : `${stars} out of 5 stars`;
  const scoreArrow = '<span class="home-link-arrow" aria-hidden="true">→</span>';
  if (!data) return `<a class="google-score" href="https://share.google/3IVMyLSjZERIBvTpV" target="_blank" rel="noopener noreferrer">${googleWordmark}<span class="google-view">${viewLabel}${scoreArrow}</span></a>`;
  const rating = data.averageRating.toFixed(1);
  const score = `<span class="google-score-row"><strong>${rating}</strong><span class="review-stars" role="img" aria-label="${starsLabel(rating)}">${starSpans(data.averageRating)}</span></span><span class="google-score-row"><span class="google-count">${data.totalReviewCount.toLocaleString("en-HK")} ${countLabel}</span>${googleWordmark}</span><span class="google-view">${viewLabel}${scoreArrow}</span>`;
  const profile = `<a class="google-score" href="https://share.google/3IVMyLSjZERIBvTpV" target="_blank" rel="noopener noreferrer">${score}</a>`;
  return profile;
}

// Fixed Google Business Profile selections. Only the aggregate score refreshes.
const movingReviews = {
  en: [
    {"name":"Jason Pui","stars":5,"text":"Gavin and the team made my move and furniture disposal a breeze! From expert packing to seamless relocation, their professionalism shone through. Careful handling and efficiency defined every step. Overall, a 5-star experience, ensuring my new apartment feels like home. Highly recommended!","when":"2023-12-06","photo":""},
    {"name":"Teresa","stars":5,"text":"GREAT TEAM WORK\nYou will have a peace of mind if you appoint Speedy Move to look after your junk removal, donation and moving service. Gavin is a excellent communicator. Everything went smoothly under his supervision The moving team were on schedule, polite and hardworking. They completed the job within 5 hours. Their service was great and is highly recommended. But please make sure to submit a detailed video for  a free quote. Congratulations for a job well done! (^o^)","when":"2024-11-06","photo":""},
    {"name":"Luke Pellow","stars":5,"text":"Speedy Move provided a helpful and seamless move for my items. Customer service was prompt and the mover protected my items very well. Mover was very helpful and courteous.","when":"2025-07-01","photo":""},
  ],
  zh: [
    {"name":"Hilda Chan","stars":5,"text":"師傅友善有禮貌 要搬去村屋上樓仲要天氣唔好都完全冇問題 做野好爽手","when":"2025-08-17","photo":""},
    {"name":"Mak Daphne","stars":5,"text":"搬運者很有禮貌，我今次是搬運梳化，他小心將我的梳行用大保鮮紙層層包好，搬運時確保沒有碰到角邊，輕拿放下，很有耐性。Excellent service!","when":"2025-11-03","photo":""},
    {"name":"Jessica Lau","stars":5,"text":"搬運過程順利，同事態度好好，很幫忙！報價公道，講明無額外收費，唔會左加右加，安心！推薦大家使用！","when":"2025-04-25","photo":""},
  ],
};

const furnitureReviews = {
  "en": [
    {
      "name": "Samuel Cheung",
      "when": "2026-07-02",
      "text": "Impeccable service! Speedy Move helped me dispose of my sofa today and the whole process was flawless. From the quick quote on WhatsApp to the actual dismantling at my home, everything was smooth and professional. The mover was polite, efficient, and careful. Fantastic value for money. Thank you for the great help!",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "D S Mun",
      "when": "2025-10-17",
      "text": "I needed some furniture and miscellaneous items removed from my flat. I whatsapped with Speedy Move and they were super responsive. They gave me a price,  I paid the deposit and reserved the day.\n\nSpeedy Move arrived on time and they were like a machine, moving years worth of junk quickly out of my flat.\n\nThey are professional polite and I am very pleased with their service.\n\nHighly recommended.",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Isabella Tam",
      "when": "2026-07-28",
      "text": "Arrived in 45 minutes. I asked for my heavy Sealy mattress to be removed. Efficient and careful. Friendly attitude. I will consider this company again",
      "stars": 5,
      "photo": ""
    }
  ],
  "zh": [
    {
      "name": "Aki Lui",
      "when": "2025-10-29",
      "text": "客戶服務員回覆得好快，因為趕住要搬走舊床褥，上網就有介紹speedy move, 即刻搵佢哋，點知仲可以即日上門收，師傅態度好好，好快手就搞掂晒，值得推薦。",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Josephine Yee",
      "when": "2025-12-22",
      "text": "因要交還屋苑單位，全屋傢俬清拆，所有家中什物（陳年舊電器、舊衣服）棄掉，過程暢順，連走廊通道也清潔得妥妥貼貼 👍",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "NANA Tsui",
      "when": "2026-02-22",
      "text": "非常有效率秒回覆安排爽快\n師傅專業有交帶約定時間内出現\n1粒鐘完成拆除雙人床,衣櫃,書架",
      "stars": 5,
      "photo": ""
    }
  ]
};

const sofaReviews = {
  "en": [
    {
      "name": "Samuel Cheung",
      "when": "2026-07-02",
      "text": "Impeccable service! Speedy Move helped me dispose of my sofa today and the whole process was flawless. From the quick quote on WhatsApp to the actual dismantling at my home, everything was smooth and professional. The mover was polite, efficient, and careful. Fantastic value for money. Thank you for the great help!",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Terese Lee",
      "when": "2026-07-06",
      "text": "July 6, 2026 JASON cleared away our heavy old sofabed and two very tall closets efficiently, carefully and speedily—most pleased with the GREAT service and the very fair price. The dispatcher was VERY GOOD in arranging a time for removal that perfectly suited our tight schedule. WE HIGHLY RECOMMEND THIS HONEST NO-NONSENSE GET THE JOB DONE super company. They REALLY ARE as good as all their fabulous reviews.",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Jonathan K.",
      "when": "2024-01-13",
      "text": "I sent a message via WhatsApp, got a reply within a couple of minutes, and 2 hours later a sofa and a pair of futons that had been cluttering up my new flat had been swiftly and efficiently collected.  Really fantastic service, very professional and courteous; Speedy Move (they really live up to their name) will be my go-to outfit for moving or discarding anything in the future.",
      "stars": 5,
      "photo": ""
    }
  ],
  "zh": [
    {
      "name": "CHAN GEMINI",
      "when": "2025-11-29",
      "text": "服務快捷準時，即日就幫我送走左張梳化👍",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Wingsea",
      "when": "2025-07-28",
      "text": "非常好，有效率，專業，好快幫忙清走舊沙發、跑步機👍🏻會推介俾有需要的親朋好友😊",
      "stars": 5,
      "photo": ""
    },
    {
      "name": "Sophia Chong",
      "when": "2026-08-29",
      "text": "清拆梳化，快捷",
      "stars": 5,
      "photo": ""
    }
  ]
};

const mattressReviews = {
  "en": [
    {
      "name": "Isabella Tam",
      "stars": 5,
      "text": "Arrived in 45 minutes. I asked for my heavy Sealy mattress to be removed. Efficient and careful. Friendly attitude. I will consider this company again",
      "photo": "",
      "when": "2026-07-28T10:31:21.305146Z"
    },
    {
      "name": "A K",
      "stars": 5,
      "text": "Speedy Move was very responsive on WhatsApp, even at 6am in the morning! They took our bunk bed, service quality by the movers was excellent.",
      "photo": "",
      "when": "2025-04-30T12:23:46.022214Z"
    },
    {
      "name": "Rosa Park",
      "stars": 5,
      "text": "Speedy Move was very professional and helpful in my move and removal services. Three men arrived on time and were very “speedy” with dismantling wardrobes, bed frames, book shelves, and tv console. They didn’t leave any mess from dismantling or moving and were friendly, communicated well, and knew what they were doing. I would definitely recommend their services to others. Thank you Speedy Move!",
      "photo": "",
      "when": "2024-06-28T04:43:11.308232Z"
    }
  ],
  "zh": [
    {
      "name": "Aki Lui",
      "stars": 5,
      "text": "客戶服務員回覆得好快，因為趕住要搬走舊床褥，上網就有介紹speedy move, 即刻搵佢哋，點知仲可以即日上門收，師傅態度好好，好快手就搞掂晒，值得推薦。",
      "photo": "",
      "when": "2025-10-29T09:12:00.740903Z"
    },
    {
      "name": "NANA Tsui",
      "stars": 5,
      "text": "非常有效率秒回覆安排爽快\n師傅專業有交帶約定時間内出現\n1粒鐘完成拆除雙人床,衣櫃,書架",
      "photo": "",
      "when": "2026-02-22T04:54:38.286961Z"
    },
    {
      "name": "Chan Chan",
      "stars": 5,
      "text": "快捷，15分鐘就拆完張床",
      "photo": "",
      "when": "2025-10-25T05:45:17.652010Z"
    }
  ]
};

const RosaParkReview = {
  "name": "Rosa Park",
  "text": "Speedy Move was very professional and helpful in my move and removal services. Three men arrived on time and were very “speedy” with dismantling wardrobes, bed frames, book shelves, and tv console. They didn’t leave any mess from dismantling or moving and were friendly, communicated well, and knew what they were doing. I would definitely recommend their services to others. Thank you Speedy Move!",
  "stars": 5,
  "photo": "https://lh3.googleusercontent.com/a/ACg8ocIz3uYWCNm-UTEqQdsgnmHGErTJYvIYkcZPwpuoCbSxwcqpWg=s120-c-rp-mo-br100",
  "when": "2024-06-28T04:43:11.308232Z"
};

const NANATsuiReview = {
  "name": "NANA Tsui",
  "text": "非常有效率秒回覆安排爽快\n師傅專業有交帶約定時間内出現\n1粒鐘完成拆除雙人床,衣櫃,書架",
  "stars": 5,
  "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWzkN-AfblErOYN8caw1SQKNuamf4TWfCYGG4OneKIr8u1GmGWaVw=s120-c-rp-mo-br100",
  "when": "2026-02-22T04:54:38.286961Z"
};

const DianaWongReview = {
  "name": "Diana Wong",
  "text": "師傅拆卸及搬走傢俬，快靚正，又好禮貌，幫咗我個大忙，十分感謝🙏🏻",
  "stars": 5,
  "photo": "https://lh3.googleusercontent.com/a/ACg8ocKnQGinZYBls3K9nrLb1Ek72eRo_V1qBmvpdm2QWFNenSB9bA=s120-c-rp-mo-br100",
  "when": "2025-09-12T09:34:39.034873Z"
};

const bedReviews: Record<ReviewLanguage, HomepageReviews["reviews"]> = {
  "en": [
    {
      "name": "happy shopper",
      "text": "We needed someone to dismantle and dispose of a built in bed with a contained frame a few days before the CNY and knew that this was going to be difficult.  After an online search,  Speedy Move was the only one who responded without minutes.  They quoted us last night and today turned up at the right time and handled the matter super efficiently.. we were very impressed!! Would definitely recommend to others as we certainly will. Dont worry they communicate perfectly in English too.  No problem!",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a/ACg8ocI_Zt72j_m245G8esMJyXmVnR8SpphYXix0QZ26wYceT3cGYA=s120-c-rp-mo-br100",
      "when": "2024-02-04T08:13:03.891701Z"
    },
    {
      "name": "A K",
      "text": "Speedy Move was very responsive on WhatsApp, even at 6am in the morning! They took our bunk bed, service quality by the movers was excellent.",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a/ACg8ocKYkzX9xg1yImMJWGVCJisnQf9BxzTf6FRtPDFn0zmt4DGFhQ=s120-c-rp-mo-ba12-br100",
      "when": "2025-04-30T12:23:46.022214Z"
    },
    RosaParkReview
  ],
  "zh": [
    NANATsuiReview,
    {
      "name": "Chan Chan",
      "text": "快捷，15分鐘就拆完張床",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a/ACg8ocK7U4PTv-B7V06pPoqNUzDlvGGhaN6C46DZljZJd8yi-SEONA=s120-c-rp-mo-br100",
      "when": "2025-10-25T05:45:17.652010Z"
    },
    DianaWongReview
  ]
};

const wardrobeReviews: Record<ReviewLanguage, HomepageReviews["reviews"]> = {
  "en": [
    {
      "name": "Terese Lee",
      "text": "July 6, 2026 JASON cleared away our heavy old sofabed and two very tall closets efficiently, carefully and speedily—most pleased with the GREAT service and the very fair price. The dispatcher was VERY GOOD in arranging a time for removal that perfectly suited our tight schedule. WE HIGHLY RECOMMEND THIS HONEST NO-NONSENSE GET THE JOB DONE super company. They REALLY ARE as good as all their fabulous reviews.",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a/ACg8ocKGnipDq8QFcTqoR_GwgzpzSSg9SzBOyzZohUty8D_m9hrZMQ=s120-c-rp-mo-ba12-br100",
      "when": "2026-07-06T13:46:00.828862Z"
    },
    RosaParkReview,
    {
      "name": "Ling Ling",
      "text": "It's good to see this kind of service for junk removal, especially for bulky furniture disposal. This helps me a lot and they are very efficient and helpful.",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWWE4prve--98PRmqIlF5CqjF6uiC-OnSJ4imfCzWb9hu9kdSV2=s120-c-rp-mo-br100",
      "when": "2023-12-29T10:26:29.721287Z"
    }
  ],
  "zh": [
    NANATsuiReview,
    {
      "name": "Josephine Yee",
      "text": "因要交還屋苑單位，全屋傢俬清拆，所有家中什物（陳年舊電器、舊衣服）棄掉，過程暢順，連走廊通道也清潔得妥妥貼貼 👍",
      "stars": 5,
      "photo": "https://lh3.googleusercontent.com/a-/ALV-UjUjGvxRbgmwJaWg2hi1u1RMFeffZ7qCN21KOV8S26tVxpmxQtWAwQ=s120-c-rp-mo-ba12-br100",
      "when": "2025-12-22T13:53:29.791108Z"
    },
    DianaWongReview
  ]
};

const stairAccessReview = {
  "name": "Ching-tsz Yu",
  "when": "2026-05-10T23:59:32.335717Z",
  "photo": "https://lh3.googleusercontent.com/a/ACg8ocIa--ytBZxHr88V3J7Rfl32ZLDZcOQ6hIdIqrWC-u0OOlirkA=s120-c-rp-mo-ba12-br100",
  "stars": 5,
  "en": "(Translated from Chinese) Thank you to the Speedy Move team for their help and hard work clearing the rubbish within the agreed time. In our old walk-up building, residents were coming and going. The crew politely let them use the stairs first, which really put me at ease.",
  "zh": "感謝Speedy Move同事的協助與努力，在約定的時間內清理好垃圾。由於是舊唐樓關係，時不時會有住客上落，他們會有禮貌地讓住客先使用樓梯，這個讓我好放心。"
};

const pianoSources = [
  {
    "name": "Stephanie Cuvelier",
    "when": "2025-07-09T10:46:47.365473Z",
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjVP2PeKDVVCcL422K-DXKGqUdaLaqZsmLRk1DQnjEZVHTnOe_E=s120-c-rp-mo-br100",
    "stars": 5,
    "en": "I had a great experience with Speedy Move. They had exceptional customer service and were super prompt with responding on WhatsApp. They were able to give me a quotation with no hidden costs, and were extremely efficient in setting an appointment to remove the piano for me.\n\nI highly recommend Speedy Move for their professionalism and efficiency in handling my removal needs.",
    "zh": "（譯自英文）這次使用 Speedy Move 的服務，體驗很好。客服非常出色，WhatsApp 回覆很快，報價沒有隱藏收費，也很快就幫我約好時間上門清走鋼琴。\n\n他們處理清運工作既專業又有效率，我非常推薦 Speedy Move。"
  },
  stairAccessReview,
  {
    "name": "Terese Lee",
    "when": "2026-07-06T13:46:00.828862Z",
    "photo": "https://lh3.googleusercontent.com/a/ACg8ocKGnipDq8QFcTqoR_GwgzpzSSg9SzBOyzZohUty8D_m9hrZMQ=s120-c-rp-mo-ba12-br100",
    "stars": 5,
    "en": "July 6, 2026 JASON cleared away our heavy old sofabed and two very tall closets efficiently, carefully and speedily—most pleased with the GREAT service and the very fair price. The dispatcher was VERY GOOD in arranging a time for removal that perfectly suited our tight schedule. WE HIGHLY RECOMMEND THIS HONEST NO-NONSENSE GET THE JOB DONE super company. They REALLY ARE as good as all their fabulous reviews.",
    "zh": "（譯自英文）2026 年 7 月 6 日，JASON 小心又迅速地搬走了我們那張很重的舊梳化床和兩個很高的衣櫃。服務出色，價錢非常公道，我們十分滿意。雖然我們時間很緊，調度員還是安排了完全配合我們的清運時間。這間公司誠實、爽快、做事妥當，我們極力推薦。他們確實像大家在好評中所說的那麼好。"
  }
];

const outdoorSources = [
  {
    "name": "Iain",
    "when": "2024-02-14T11:08:29.293998Z",
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWDNd-mApaCygB93pJd3-Smms9eknkKCYPnNRk3XRfHoP6t0MQn=s120-c-rp-mo-br100",
    "stars": 5,
    "en": "Great service, quote and picked up a glass table and few chairs within an hour.",
    "zh": "（譯自英文）服務很好，由報價到上門收走一張玻璃枱及幾張椅，都在一小時內完成。"
  },
  {
    ...DianaWongReview,
    "en": "(Translated from Chinese) The crew dismantled and removed the furniture quickly and did a great job. They were very polite and helped me out a lot. Thank you so much 🙏🏻",
    zh: DianaWongReview.text
  },
  stairAccessReview,
];

const bicycleSources = [
  {
    "name": "Brenda Ho",
    "when": "2025-11-19T03:49:51.147266Z",
    "photo": "https://lh3.googleusercontent.com/a/ACg8ocL6Ysz2cq-cKedjONUQ-0BFzwBi4CwBKaYJZbF8L7U429oDlA=s120-c-rp-mo-br100",
    "stars": 5,
    "zh": "第一次幫襯, 報價後好快就預約第二日早上搬走健身單車~ 效率快, 搬運師傅有禮, 滿意",
    "en": "(Translated from Chinese) This was my first time using them. After getting a quote, I quickly booked collection of my exercise bike for the next morning. Efficient service and polite movers. Very satisfied."
  },
  {
    "name": "Ling Ling",
    "when": "2023-12-29T10:26:29.721287Z",
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWWE4prve--98PRmqIlF5CqjF6uiC-OnSJ4imfCzWb9hu9kdSV2=s120-c-rp-mo-br100",
    "stars": 5,
    "en": "It's good to see this kind of service for junk removal, especially for bulky furniture disposal. This helps me a lot and they are very efficient and helpful.",
    "zh": "（譯自英文）很高興有這樣的清理雜物服務，尤其是清走大型傢俬。這幫了我很大的忙，他們效率很高，也很樂意幫忙。"
  },
  stairAccessReview,
];

const carpetSources = [
  {
    "name": "Gary Lui",
    "when": "2024-11-22T05:04:02.665531Z",
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjXKNnDTlXmNE-Q-UWddXh7QEK2ddhmHBX53VinDoRWZsORc0sn3=s120-c-rp-mo-ba12-br100",
    "stars": 5,
    "en": "Excellent service.  Needed garbage removal from an office space and they were able to perform the removal within 2 days notice.  Very efficient and straightforward.  Kabeer, the head of the removal crew, was courteous and nice.  His team did a fantastic job to quickly finish the job over 1 afternoon and morning session.  Highly recommend their service to anyone looking to have quick garbage removal.  No hassle and nice service!",
    "zh": "（譯自英文）服務非常好！辦公室有垃圾需要清走，只提前兩天通知，他們也能安排。過程簡單，效率很高。帶隊的 Kabeer 有禮又友善。他和團隊只用了一個下午和一個上午便完成工作，做得非常好。誠意推薦給需要迅速清走垃圾的朋友。過程省心，服務也很好！"
  },
  {
    "name": "Hk Mok",
    "when": "2025-05-05T10:06:54.780325Z",
    "photo": "https://lh3.googleusercontent.com/a/ACg8ocJBYPImdGVle0iFnE1PF3FzQev9MA17LoxfCfyt9qaXqzE-Iw=s120-c-rp-mo-br100",
    "stars": 5,
    "en": "(Translated from Chinese) Thank you for helping me clear out my mum’s home. The crew were professional, efficient, friendly and attentive. When they found valuables, they handed them to us to deal with.",
    "zh": "感謝你們公司幫助我清理媽媽屋企雜物, 師傅專業效率高, 親切細心, 清理雜物時見到貴重物品會交給我們處理"
  },
  stairAccessReview,
];

const applianceSources = [
  {
    "name": "CL Chow",
    "stars": 5,
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWRtb2WaSMfBY4iv3WjFlTeqAavTX1OizORiMHzz6CTVg4NMj0b=s120-c-rp-mo-br100",
    "when": "2026-10-28T12:08:44.739323Z",
    "en": "(Translated from Chinese) I was very happy with the service. Everything was arranged quickly. The crew came to the flat and removed the fridge built into the kitchen cabinets. They also helped position the new fridge and found a workable solution after making a few adjustments.",
    "zh": "非常滿意的一次體驗\n安排迅速\n師傅到單位 完成清拆廚櫃內嵌式雪櫃 並協助安放新的雪櫃位置 再調整後 找到一個合適的方案"
  },
  {
    "name": "Josephine Yee",
    "stars": 5,
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjUjGvxRbgmwJaWg2hi1u1RMFeffZ7qCN21KOV8S26tVxpmxQtWAwQ=s120-c-rp-mo-ba12-br100",
    "when": "2025-12-22T13:53:29.791108Z",
    "en": "(Translated from Chinese) I had to hand back my flat, so I had all the furniture dismantled and the household items, including old appliances and clothes, cleared out. Everything went smoothly. They even cleaned the corridor thoroughly. 👍",
    "zh": "因要交還屋苑單位，全屋傢俬清拆，所有家中什物（陳年舊電器、舊衣服）棄掉，過程暢順，連走廊通道也清潔得妥妥貼貼 👍"
  },
  stairAccessReview,
];

const washerSources = [
  applianceSources[1],
  {
    name: "Kennard Riffendy", stars: 5, when: "2025-07-18T05:36:33.878636Z",
    photo: "https://lh3.googleusercontent.com/a/ACg8ocK-tCVC78buCzQQS9mLCJJdmLDi4mT79VOBW4pOJEDcilp6JA=s120-c-rp-mo-br100",
    en: "Brilliant service by the Speedy Move Team! They helped us sort out and carry all the things perfectly, including installation of fridge and washing machine! Outstanding!",
    zh: "（譯自英文）Speedy Move 團隊的服務非常出色！他們幫我們把所有物品整理好、搬妥，還安裝了雪櫃和洗衣機。太棒了！"
  },
  stairAccessReview,
];
const jonathanJunk = sofaReviews.en.find(review => review.name === "Jonathan K.")!;
const mixedClearance = furnitureReviews.en.find(review => review.name === "D S Mun")!;
const translatedSources = {
  junk: [
    { ...jonathanJunk, en: jonathanJunk.text, zh: "（譯自英文）我透過 WhatsApp 傳訊息，幾分鐘內就收到回覆。兩小時後，新居裡佔地方的一張梳化和兩張日式床墊已迅速清走。服務非常出色，專業又有禮。以後搬屋或棄置物品，我都會首選 Speedy Move，果然名副其實。" },
    { ...mixedClearance, en: mixedClearance.text, zh: "（譯自英文）我需要清走家中的傢俬和雜物。透過 WhatsApp 聯絡 Speedy Move 後，他們很快就回覆並報價。我付了訂金，預約了日期。Speedy Move 準時到達，動作十分俐落，很快便清走家中多年來積存的雜物。他們專業又有禮，我對服務非常滿意。極力推薦！" },
    carpetSources[0],
  ],
  discovery: [applianceSources[1], stairAccessReview, pianoSources[2]],
  glass: [
    {"name":"Wan-Yee Fok","when":"2024-06-25T02:51:00.645190Z","stars":5,"photo":"","en":"I had a glass table top break at home and didn't know how to dispose of it safely. I reached out to Speedy Move, and they replied quickly, coming the same day to help clear the dangerous waste. They were incredibly responsive, helpful, and efficient. Their swift and professional service made a stressful situation much easier. Highly recommend!","zh":"（譯自英文）家中的玻璃枱面碎了，我不知道怎樣安全處理。聯絡 Speedy Move 後，他們很快便回覆，當天就上門清走碎玻璃。他們回應迅速、樂於幫忙，效率很高。專業又快捷的服務令我輕鬆了不少。大力推薦！"},
    {"name":"Justine SI","when":"2024-02-05T11:00:01.322950Z","stars":5,"photo":"","en":"I’ve used their service twice and they are super reliable and efficient! 1st instance, I had a glasstop dining table that got broken and needed to be taken out from my apartment ASAP. They are the only one who can do the job. Took them again as the moving service provider for the new dining table and they never disappoint - on time! Plus, customer service is superb! You can get a reply in less than 5 minutes. Aside from being so efficient, I love how personalised their customer service is which is rare in HK 😃","zh":"（譯自英文）我用過他們的服務兩次，非常可靠又有效率！第一次是玻璃餐枱破了，急需搬離住所，只有他們能處理。之後再請他們搬新餐枱，也一樣準時，沒有令我失望！客服一流，不到五分鐘就有回覆。除了效率高，我也很喜歡他們按客人需要提供的貼心服務，在香港很難得 😃"},
    outdoorSources[0]
  ],
  bath: [
    {"name":"Ming Chung Chan","when":"2025-10-05T05:06:55.263595Z","stars":5,"photo":"","en":"(Translated from Chinese) The crew arrived on time and took care to avoid scratching the walls during dismantling. There were no hidden charges. I recommend them and thank Gavin in customer service for explaining everything and making the arrangements.","zh":"師傅準時到達，清拆時師傅都好用心，唔會整花牆身，亦沒有隱型收費，推介，亦都感謝客服Gavin 既講解及安排"},
    {"name":"happy shopper","when":"2024-02-04T08:13:03.891701Z","stars":5,"photo":"","en":"We needed someone to dismantle and dispose of a built in bed with a contained frame a few days before the CNY and knew that this was going to be difficult.  After an online search,  Speedy Move was the only one who responded without minutes.  They quoted us last night and today turned up at the right time and handled the matter super efficiently.. we were very impressed!! Would definitely recommend to others as we certainly will. Dont worry they communicate perfectly in English too.  No problem!","zh":"（譯自英文）農曆新年前幾天，我們要拆走一張連框架的入牆床，知道並不容易。在網上找過後，只有 Speedy Move 在幾分鐘內回覆。昨晚報價，今天就準時到場，處理得非常有效率，令我們印象深刻！我們一定會推薦給其他人。他們用英語溝通也完全沒問題！"},
    applianceSources[0]
  ],
  debris: [
    {"name":"KY Chia","when":"2024-09-24T14:45:38.872737Z","stars":5,"photo":"","en":"Extremely helpful - quote received quickly within the hour, excellent customer service, and a very professional removal team. Prices are very reasonable, too\n\nSpeedy Move helped remove a lot of our renovation and furniture debris in less than 8 hours between initial quote and removal. Will definitely use them again!","zh":"（譯自英文）非常幫得上忙，一小時內就收到報價，客服出色，清運團隊很專業，價錢也很合理。從初次報價到清走大量裝修及傢俬廢料，Speedy Move 用了不到八小時。一定會再用！"},
    {"name":"Kathy","when":"2025-02-16T05:21:37.749269Z","stars":5,"photo":"","en":"Excellent customer service and a good removal price! Gavin was very helpful, from providing the initial quote to arranging the removal of the furniture and unwanted debris within one working day. I would recommend this service to others who need any type of job like this done.","zh":"（譯自英文）客服出色，清運價錢也很合理！從初步報價到安排清走傢俬和廢料，Gavin 都很幫得上忙，一個工作天內就辦妥了。推薦給有同類需要的人。"},
    applianceSources[1]
  ],
  metal: [
    carpetSources[0],
    {"name":"Rosa Park","when":"2024-06-28T04:43:11.308232Z","stars":5,"photo":"","en":"Speedy Move was very professional and helpful in my move and removal services. Three men arrived on time and were very “speedy” with dismantling wardrobes, bed frames, book shelves, and tv console. They didn’t leave any mess from dismantling or moving and were friendly, communicated well, and knew what they were doing. I would definitely recommend their services to others. Thank you Speedy Move!","zh":"（譯自英文）Speedy Move 在搬屋及清運過程中很專業，也很樂意幫忙。三位師傅準時到達，很快就拆好衣櫃、床架、書架和電視櫃。拆卸和搬運後現場很整潔。他們態度友善，溝通良好，做事熟練。我一定會推薦給其他人。多謝 Speedy Move！"},
    {"name":"NANA Tsui","when":"2026-02-22T04:54:38.286961Z","stars":5,"photo":"","en":"(Translated from Chinese) Very efficient, with an immediate reply and quick arrangements. The professional crew kept me informed and arrived within the agreed time. They dismantled a double bed, wardrobe and bookcase in an hour.","zh":"非常有效率秒回覆安排爽快\n師傅專業有交帶約定時間内出現\n1粒鐘完成拆除雙人床,衣櫃,書架"}
  ],
  tyres: [
    {"name":"Susan Shaw","when":"2026-01-15T03:12:17.078807Z","stars":5,"photo":"","en":"Excellent communication prior to pick up. Prompt, no fuss collection. Highly recommend.","zh":"（譯自英文）上門前溝通得很好。收取物品準時又順利。大力推薦！"},
    {"name":"Vincent CW","when":"2025-05-23T13:59:45.605242Z","stars":5,"photo":"","en":"Very good and efficient service. No hidden charge. Quotation is simple and clear. Fee is very reasonable. Prompt reply. Highly recommended.","zh":"（譯自英文）服務很好，效率高，沒有隱藏收費。報價簡單清晰，收費非常合理，回覆迅速。大力推薦！"},
    {"name":"Alfred K","when":"2026-07-22T07:43:38.858356Z","stars":5,"photo":"","en":"(Translated from Chinese) The crew were polite, professional and very responsible. They arrived on time and worked quickly and neatly. Communication beforehand was good and there were no hidden charges. Highly recommended!","zh":"師傅有禮專業，十分盡責。準時到達有交帶，行動迅速整潔。事前溝通好冇隱藏收費。\n\n大推"}
  ],
  fitness: [{name:"Wingsea",when:"2025-07-28",stars:5,photo:"",zh:"非常好，有效率，專業，好快幫忙清走舊沙發、跑步機👍🏻會推介俾有需要的親朋好友😊",en:"(Translated from Chinese) Excellent, efficient and professional. They quickly removed my old sofa and treadmill 👍🏻 I’ll recommend them to friends and family who need the service 😊"}, bicycleSources[0], stairAccessReview],
  billiards: [stairAccessReview, carpetSources[0], applianceSources[1]],
  playset: outdoorSources,
  household: [applianceSources[1], carpetSources[1], stairAccessReview],
  grill: [outdoorSources[1], outdoorSources[0], stairAccessReview],
  garden: [stairAccessReview, outdoorSources[0], carpetSources[1]],
  electronics: [carpetSources[0], applianceSources[1], stairAccessReview], washer: washerSources, appliance: applianceSources, carpet: carpetSources, bicycle: bicycleSources, outdoor: outdoorSources, piano: pianoSources };

function serviceReviews(language: ReviewLanguage, sources: typeof pianoSources) {
  return sources.map(({ name, when, photo, stars, en, zh }) => ({
    name, when, photo, stars, text: language === "zh" ? zh : en,
  }));
}

const chairSources = [
  {
    "name": "Ckayee Nicole",
    "when": "2026-06-17T13:10:35.143604Z",
    "photo": "https://lh3.googleusercontent.com/a/ACg8ocLVub2k0e7i5CZ0rgM0PNWyav0mALYrYa92-hPQAgTNC6uJ5Q=s120-c-rp-mo-br100",
    "stars": 5,
    "text": "報價合理、收費均真。拆除按摩椅，師傅工作態度好又盡責。非常推薦👍🏼",
    "english": "The quote was reasonable and the charges were fair. The crew who dismantled the massage chair were responsible and had a great attitude. Highly recommended! 👍🏼"
  },
  {
    "name": "Wai Keung Liu",
    "when": "2025-10-15T10:26:27.701268Z",
    "photo": "https://lh3.googleusercontent.com/a/ACg8ocJ5W6ICvVTEPBImywaR-LHzpQL4uISlOY1hR_Pt4N5cyfW6pw=s120-c-rp-mo-br100",
    "stars": 5,
    "text": "雖然只是要求搬運張按摩椅, 對於客服高效安排, 師傳細心有禮, 專業,  整個流程非常暢順滿意, 會繼續揾他們幫手",
    "english": "I only needed a massage chair moved. Customer service arranged everything efficiently. The crew were considerate, polite and professional. It all went smoothly. I’ll use them again!"
  },
  {
    "name": "Kyle YU",
    "when": "2026-02-28T15:30:52.144329Z",
    "photo": "https://lh3.googleusercontent.com/a-/ALV-UjWreFmW5wddLRGU-FrJHc8-6B3JtgC-lT4M9lPfKBZIf8khy9fz=s120-c-rp-mo-br100",
    "stars": 5,
    "text": "客服回覆十分快速，而且準確地提供本人所需要的資料，並安排到即日回收大型傢俱，上門師傅亦十分準時，十分好的體驗，感激不盡！",
    "english": "Customer service replied very quickly with exactly the information I needed and arranged same-day collection of bulky furniture. The crew arrived right on time. A great experience. Thank you!"
  }
];

const chairReviews = {
  zh: chairSources.map(({name, when, photo, stars, text}) => ({name, when, photo, stars, text})),
  en: chairSources.map(({name, when, photo, stars, english}) => ({
    name, when, photo, stars, text: "(Translated from Chinese) " + english,
  })),
};

const tableReviews: Record<ReviewLanguage, HomepageReviews["reviews"]> = {
  "en": [
    {
      "name": "Gloria Li",
      "text": "Speedy Move has helped to dismantle a desk and removed a few pieces of furniture. The staff is on time, polite and efficient. Thanks for the service.",
      "stars": 5,
      "photo": "",
      "when": "2024-07-19T10:21:16.722500Z"
    },
    {
      "name": "Iain",
      "text": "Great service, quote and picked up a glass table and few chairs within an hour.",
      "stars": 5,
      "photo": "",
      "when": "2024-02-14T11:08:29.293998Z"
    },
    {
      "name": "Justine SI",
      "text": "I’ve used their service twice and they are super reliable and efficient! 1st instance, I had a glasstop dining table that got broken and needed to be taken out from my apartment ASAP. They are the only one who can do the job. Took them again as the moving service provider for the new dining table and they never disappoint - on time! Plus, customer service is superb! You can get a reply in less than 5 minutes. Aside from being so efficient, I love how personalised their customer service is which is rare in HK 😃",
      "stars": 5,
      "photo": "",
      "when": "2024-02-05T11:00:01.322950Z"
    }
  ],
  "zh": [
    {
      "name": "Gloria Li",
      "text": "Speedy Move 幫忙拆卸了一張書枱，並清走了幾件傢俬。員工準時、有禮又有效率。謝謝你們的服務。（英文評價中譯）",
      "stars": 5,
      "photo": "",
      "when": "2024-07-19T10:21:16.722500Z"
    },
    {
      "name": "Iain",
      "text": "服務很好，由報價到上門收走一張玻璃枱及幾張椅，都在一小時內完成。（英文評價中譯）",
      "stars": 5,
      "photo": "",
      "when": "2024-02-14T11:08:29.293998Z"
    },
    {
      "name": "Justine SI",
      "text": "我曾兩次使用他們的服務，非常可靠又有效率！第一次是玻璃面餐枱破了，急需搬離單位。只有他們能幫忙。第二次請他們搬運新餐枱，也沒令我失望，很準時！客服也很出色，不到五分鐘便收到回覆。除了效率高，我也很喜歡他們貼心的個人化服務，在香港很難得 😃（英文評價中譯）",
      "stars": 5,
      "photo": "",
      "when": "2024-02-05T11:00:01.322950Z"
    }
  ]
};

function isTranslatedService(service: string): service is keyof typeof translatedSources {
  return Object.hasOwn(translatedSources, service);
}

const [jason, teresa, luke] = movingReviews.en;
const [hilda, daphne, jessica] = movingReviews.zh;
const anna = { name: "Anna Cheng", stars: 5, photo: "", when: "2026-03-05", text: "服務安排快捷，付款方式靈活，員工搬運謹慎，態度有禮誠懇，值得推薦使用" };
const marco = { name: "Marco", stars: 5, photo: "", when: "2025-04-30", text: "報價快手, 搬運極速, 服務優質" };
const manHa = { name: "Man Ha Chu", stars: 5, photo: "", when: "2023-12-03", text: "快速報價，效率超好，服務態度很好，真正很有效率的清理及搬運公司👍🏻👍🏻👍🏻" };

// General customer feedback, not claims that each reviewer booked the specialist service.
const movingSelections: Record<string, HomepageReviews["reviews"]> = {
  "/moving/": [jason, teresa, RosaParkReview],
  "/zh/搬屋/": [jessica, anna, manHa],
  "/moving/residential-moving/": [jason, luke, tableReviews.en[2]],
  "/zh/住宅搬屋/": [daphne, jessica, anna],
  "/moving/warehouse-moving/": [luke, teresa, RosaParkReview],
  "/moving/village-house-moving/": [luke, jason, RosaParkReview],
  "/zh/倉庫搬運/": [anna, marco, jessica],
  "/zh/搬別墅村屋/": [hilda, daphne, jessica],
};

export function furnitureReviewsHtml(data: HomepageReviews | null, language: ReviewLanguage, service: "office" | "moving" | "furniture" | "sofa" | "bed" | "wardrobe" | "mattress" | "table" | "chair" | keyof typeof translatedSources = "furniture", pagePath?: string) {
  const selected = pagePath === "/furniture-disposal/" || pagePath === "/zh/棄置傢俬/"
    ? [serviceReviews(language, applianceSources)[1], serviceReviews(language, carpetSources)[0],
       language === "zh" ? furnitureReviews.zh[2] : mixedClearance]
    : service === "office"
    ? [serviceReviews(language, carpetSources)[0], language === "zh" ? anna : teresa, language === "zh" ? jessica : luke]
    : service === "moving"
    ? movingSelections[pagePath ?? ""] ?? movingReviews[language]
    : isTranslatedService(service)
    ? serviceReviews(language, translatedSources[service])
    : { chair: chairReviews, table: tableReviews, bed: bedReviews, wardrobe: wardrobeReviews, mattress: mattressReviews, sofa: sofaReviews, furniture: furnitureReviews }[service][language];
  const anchor = service !== "furniture" && service !== "moving" && service !== "office" && service !== "junk" ? ' id="collection-scope"' : "";
  const title = language === "zh" ? "客戶評價" : service === "discovery" || service === "moving" || service === "office" ? "Customer reviews" : "Customer Reviews";
  return `<section${anchor} class="home-reviews furniture-reviews"><h2>${title}</h2>${googleReviewsHtml(data, language, selected, service === "tyres")}</section>`;
}

// Original Google comments. Keep translated versions labelled.
const pricingSources = [
  translatedSources.bath[0],
  {
    name: "KY Chia", when: "2024-09-24T14:45:38.872737Z", stars: 5, photo: "",
    en: "Extremely helpful - quote received quickly within the hour, excellent customer service, and a very professional removal team. Prices are very reasonable, too\n\nSpeedy Move helped remove a lot of our renovation and furniture debris in less than 8 hours between initial quote and removal. Will definitely use them again!",
    zh: "非常幫得上忙，一小時內就收到報價，客戶服務出色，清運團隊也很專業，價錢亦很合理。\n\n由初步報價到清走大量裝修及傢俬廢料，Speedy Move 用了不到八小時。一定會再光顧！（英文評價中譯）",
  },
  {
    name: "Madhu Motwani", when: "2025-01-17T08:14:01.268044Z", stars: 5, photo: "",
    en: "Very quick and efficient! Removed a built in tv cabinet. In and out in 17mins. And very pleasant to deal with. Highly recommend",
    zh: "非常快捷有效率！拆走了一個入牆電視櫃，由到達至離開只用了17分鐘。溝通也很愉快。非常推薦。（英文評價中譯）",
  },
];

export function companyReviewsHtml(data: HomepageReviews | null, language: ReviewLanguage, housing = false, pricing = false, residential = false, directory = false, office = false) {
  const title = (directory || pricing || residential || office ? "" : "Speedy Move ") + (language === "zh" ? "客戶評價" : "Customer Reviews");
  return '<section' + (directory ? ' id="parent-reviews"' : residential ? ' id="residential-testimonials"' : '') + ' class="home-reviews furniture-reviews"><h2>' + title + '</h2>' +
    googleReviewsHtml(data, language, directory ? serviceReviews(language, [translatedSources.bath[0], applianceSources[1], pricingSources[1]]) : residential ? serviceReviews(language, [pricingSources[0], pricingSources[2], pricingSources[1]]) : pricing ? serviceReviews(language, pricingSources) : office ? serviceReviews(language, [carpetSources[0], pricingSources[1], translatedSources.bath[0]]) : housing ? serviceReviews(language, [applianceSources[1], translatedSources.bath[0], translatedSources.bath[1]]) : data?.reviews.slice(0, 3) ?? furnitureReviews[language]) + '</section>';
}

function googleReviewsHtml(data: HomepageReviews | null, language: ReviewLanguage, selected?: HomepageReviews["reviews"], tyreReviews = false, pinned = "") {
  const chinese = language === "zh";
  const starsLabel = (stars: number | string) => chinese ? `${stars} 星（滿分 5 星）` : `${stars} out of 5 stars`;
  const cards = (selected ?? data?.reviews ?? [])
    .map((review) => {
      const split = selected && review.text.length > 200 ? review.text.indexOf(". ", 100) + 1 : 0;
      const escaped = escapeHtml(split ? review.text.slice(0, split) : review.text);
      const text = tyreReviews && !chinese
        ? escaped.replace(/Highly recommend(ed)?\.$/, '<span class="whitespace-nowrap">$&</span>')
        : escaped;
      const more = split ? `<details><summary><span class="review-more">Read full review</span></summary><p>${escapeHtml(review.text.slice(split))}</p></details>` : "";
      const photo = photoUrl(review.photo);
      const portrait = photo
        ? `<img src="${escapeHtml(`/api/gbp/photo/?src=${encodeURIComponent(photo)}`)}" alt="" width="40" height="40">`
        : `<span class="review-avatar" aria-hidden="true">${escapeHtml(review.name.slice(0, 1).toUpperCase())}</span>`;
      const posted = relativeDate(review.when, language);
      const when = posted.label
        ? `<time datetime="${escapeHtml(posted.iso)}">${escapeHtml(posted.label)}</time>`
        : "";
      return `<blockquote>
${googleCardMark}
<div class="google-person">${portrait}<span><strong>${escapeHtml(review.name)}</strong>${when}</span></div>
<p class="review-stars" role="img" aria-label="${starsLabel(review.stars)}">${starSpans(review.stars)}</p>
<p class="google-text">${chinese ? text.replace(/([一-龥]{2,4}[。！？]?)$/, '<span class="whitespace-nowrap">$1</span>') : text}</p>
${more}</blockquote>`;
    });
  // Serve the mobile track without cloning any cards. Park extra recent reviews
  // in the hidden desktop row until the desktop layout swaps them with the pins.
  const initial = pinned ? cards.slice(0, 3).join("") + pinned : cards.join("");
  const reserve = pinned ? `<div class="review-grid" hidden>${cards.slice(3).join("")}</div>` : "";
  const arrow = (direction: "prev" | "next", label: string, path: string) =>
    `<button type="button" class="google-arrow google-arrow-${direction}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const profile = googleReviewScore(data, language);
  return `<div class="google-live">
${profile}
<div class="google-carousel">
${arrow("prev", chinese ? "上一則評論" : "Previous reviews", "M14.5 6.5 9 12l5.5 5.5")}
<div class="google-grid google-track"${selected ? "" : ` role="region" tabindex="0" aria-label="${chinese ? "Google 客戶評論" : "Google customer reviews"}"`}>${initial}</div>
${arrow("next", chinese ? "下一則評論" : "Next reviews", "M9.5 6.5 15 12l-5.5 5.5")}
</div>
</div>${reserve}`;
}

export function reviewBadge(data: HomepageReviews | null, language: ReviewLanguage) {
  const zh = language === "zh";
  return data?.reviews.length && data.averageRating > 0 && data.totalReviewCount > 0
    ? `<a class="hero-rating" href="https://share.google/3IVMyLSjZERIBvTpV" target="_blank" rel="noopener noreferrer">${googleCardMark}<span class="review-stars" aria-hidden="true">${starSpans(data.averageRating)}</span><span>${data.averageRating.toFixed(1)} · ${data.totalReviewCount.toLocaleString("en-HK")} ${zh ? "則 Google 評論" : "Google reviews"}</span></a>`
    : "";
}

export function applyHomepageReviews(html: string, data: HomepageReviews | null, language: ReviewLanguage) {
  const badge = reviewBadge(data, language);
  return html.replace(/(<section class="home-hero [^"]+">[\s\S]*?<\/h1>)/, hero => hero + badge)
    .replace(/<!--recent-google-reviews-->\s*(<div class="review-grid">([\s\S]*?)<\/div>)(?=\s*<\/section>)/,
      (_, grid: string, cards: string) => data?.reviews.length
        ? googleReviewsHtml(data, language, undefined, false, cards.replaceAll("<blockquote>", '<blockquote data-featured>'))
        : googleReviewScore(null, language) + grid);
}

async function speedyMoveLocation(token: string) {
  const headers = { Authorization: `Bearer ${token}` };
  const accountsResponse = await fetch("https://mybusinessaccountmanagement.googleapis.com/v1/accounts", {
    headers,
    cache: "no-store", signal: AbortSignal.timeout(5000),
  });
  if (!accountsResponse.ok) return null;
  const accounts = (await accountsResponse.json()) as { accounts?: { name: string }[] };

  for (const account of accounts.accounts || []) {
    const url = new URL(`https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations`);
    url.searchParams.set("readMask", "name,title");
    url.searchParams.set("pageSize", "20");
    const locationsResponse = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!locationsResponse.ok) continue;
    const locations = (await locationsResponse.json()) as { locations?: { name: string; title?: string }[] };
    const location = (locations.locations || []).find((item) => item.title?.includes("Speedy Move"));
    if (!location) continue;
    return {
      accountId: account.name.split("/")[1],
      locationId: location.name.split("/").pop() || "",
    };
  }
  return null;
}

async function fetchGoogleSummary(): Promise<HomepageReviews> {
  const token = await accessToken();
  if (!token) throw new Error("Missing Google token");
  const listing = await speedyMoveLocation(token);
  if (!listing?.accountId || !listing.locationId) throw new Error("Missing Google listing");

  const url = new URL(
    `https://mybusiness.googleapis.com/v4/accounts/${listing.accountId}/locations/${listing.locationId}/reviews`,
  );
  url.searchParams.set("pageSize", "50");
  url.searchParams.set("orderBy", "updateTime desc");
  const headers = { Authorization: `Bearer ${token}` };
  const picked: HomepageReviews["reviews"] = [];
  let averageRating = 0;
  let totalReviewCount = 0;
  let pageToken = "";

  for (let page = 0; page < 3 && picked.length < 6; page += 1) {
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Google reviews request failed");
    const payload = (await response.json()) as ReviewsPayload;
    averageRating = payload.averageRating ?? averageRating;
    totalReviewCount = payload.totalReviewCount ?? totalReviewCount;
    for (const review of payload.reviews || []) {
      const text = originalComment(review.comment || "");
      const stars = STAR_VALUE[review.starRating || ""] || 0;
      const name = review.reviewer?.displayName?.trim() || "Google user";
      if (!text || !stars || skipReviewer(name)) continue;
      picked.push({
        name,
        stars,
        text,
        photo: review.reviewer?.profilePhotoUrl || "",
        when: review.createTime || review.updateTime || "",
      });
      if (picked.length === 6) break;
    }
    pageToken = payload.nextPageToken || "";
    if (!pageToken) break;
  }

  if (!totalReviewCount || !averageRating || !picked.length) throw new Error("Google reviews missing");
  return { averageRating, totalReviewCount, reviews: picked };
}

export type ReviewSnapshot = { saved: number; data: HomepageReviews };
type Snapshot = ReviewSnapshot;

export function usableSnapshot(snapshot: Snapshot | null | undefined, now = Date.now()): snapshot is Snapshot {
  if (!snapshot || !Number.isFinite(snapshot.saved) || snapshot.saved > now ||
      now - snapshot.saved >= RETENTION * 1000) return false;
  const data = snapshot.data;
  return !!data && Number.isFinite(data.averageRating) && data.averageRating >= 1 &&
    data.averageRating <= 5 && Number.isSafeInteger(data.totalReviewCount) &&
    Array.isArray(data.reviews) && data.reviews.length >= 3 && data.totalReviewCount >= data.reviews.length &&
    data.reviews.every(item => item && typeof item.name === "string" && item.name.trim() &&
      typeof item.text === "string" && item.text.trim() && Number.isInteger(item.stars) &&
      item.stars >= 1 && item.stars <= 5 && typeof item.photo === "string" &&
      typeof item.when === "string" && Number.isFinite(Date.parse(item.when)));
}
let lastGood: Snapshot | undefined;
let retryAfter = 0;
let pending: Promise<Snapshot | null> | undefined;

async function refreshReviews(): Promise<Snapshot | null> {
  const now = Date.now();
  if (lastGood && now - lastGood.saved >= RETENTION * 1000) lastGood = undefined;
  if (!lastGood || now - lastGood.saved >= DAY * 1000) {
    try {
      const stored = await getCache().get(REVIEW_KEY) as Snapshot | null;
      if (usableSnapshot(stored, now) && stored.saved > (lastGood?.saved ?? 0)) lastGood = stored;
    } catch {
      console.warn("[reviews] Backup read failed");
    }
  }
  if (now < retryAfter || (lastGood && now - lastGood.saved < DAY * 1000)) {
    return lastGood ?? null;
  }
  try {
    const data = await fetchGoogleSummary();
    const snapshot = { saved: now, data };
    if (!usableSnapshot(snapshot)) throw new Error("Google reviews missing");
    lastGood = snapshot;
    retryAfter = 0;
    try {
      await getCache().set(REVIEW_KEY, lastGood, { ttl: RETENTION });
    } catch {
      console.warn("[reviews] Backup write failed");
    }
    return snapshot;
  } catch (error) {
    // Never renew the backup's lifetime on a failed refresh or log raw provider responses.
    retryAfter = now + 15 * 60 * 1000;
    const reason = error instanceof Error && /^(Missing Google (token|listing)|Google reviews (request failed|missing))$/.test(error.message)
      ? error.message : "Google request failed";
    console.error("[reviews]", reason, lastGood ? "using backup" : "no backup");
    return usableSnapshot(lastGood) ? lastGood : null;
  }
}

export function loadReviewSnapshot() {
  return pending ??= refreshReviews().finally(() => { pending = undefined; });
}

