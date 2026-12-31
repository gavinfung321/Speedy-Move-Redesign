import { readFileSync } from "node:fs";
import path from "node:path";
import { layoutChineseContact } from "@/lib/home-layout";

type Section = { heading: string; nodes: string[] };

const sectionsDir = path.join(process.cwd(), "content", "sections");

function expandDemoShared(html: string): string {
  return html.replace(/<div\s+data-shared="demo-process-zh"\s*><\/div>/gi, () =>
    readFileSync(path.join(sectionsDir, "demo-process-zh.html"), "utf8").trim(),
  );
}

const reviewPortraits: Record<string, string> = {
  陳先生: "/demolition/review-chan.webp",
  李太太: "/demolition/review-lee.webp",
  張小姐: "/demolition/review-cheung.webp",
  王經理: "/demolition/review-wong.webp",
  何婆婆: "/demolition/review-ho.webp",
  林先生: "/demolition/review-lam.webp",
  "Mr. Chan": "/demolition/review-chan.webp",
  "Mrs. Lee": "/demolition/review-lee.webp",
  "Miss Cheung": "/demolition/review-cheung.webp",
  "Mr. Wong": "/demolition/review-wong.webp",
  "Grandma Ho": "/demolition/review-ho.webp",
  "Mrs. Ho": "/demolition/review-ho.webp",
  "Mr. Lam": "/demolition/review-lam.webp",
};

const pointIcons = [
  `<svg viewBox="0 0 24 24"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>`,
  `<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
  `<svg viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`,
];

function textOf(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function plain(html: string): string {
  return html.replace(/<\/?strong>/gi, "");
}

function cta(paragraph: string): string {
  return paragraph.replace("<p>", '<p class="cta">');
}

function isCtaParagraph(node: string): boolean {
  return /^<p(?:\s[^>]*)?>\s*<a[\s\S]*?<\/a>\s*<\/p>$/i.test(node);
}

function introParagraph(node: string): string {
  const parts = node
    .replace(/^<p[^>]*>/, "")
    .replace(/<\/p>$/, "")
    .split(/<br\s*\/?>/i)
    .map((part) => part.trim())
    .filter(Boolean);
  let text = "";
  for (const part of parts) {
    if (!text) {
      text = part;
      continue;
    }
    const tail = text.replace(/<[^>]+>/g, "").trim().slice(-1);
    if ("，、：。！？".includes(tail)) text += part;
    else if (part.includes("、")) text += `、${part}`;
    else text += `。${part}`;
  }
  return `<p class="demo-intro">${text}</p>`;
}

function kindOf(heading: string): string {
  const label = textOf(heading);
  if (heading.includes("data-service-tabs")) return "details";
  if (label === "Completed demolition projects" || label === "清拆工程案例") return "cases";
  if (label === "Our clients and partners" || label === "Where we have worked" || label === "曾提供清拆服務的場所") return "partners";
  if (label === "僭建物清拆收費") return "price";
  if (
    label.includes("流程") ||
    label === "How the removal process works" ||
    label === "索取清拆工程報價的步驟" ||
    label === "How to get a demolition quote" ||
    label.includes("過程") ||
    /demolition process/i.test(label) ||
    /restoration process/i.test(label) ||
    /how (our )?service works/i.test(label)
  )
    return "process";
  if (label.includes("服務包括") || /service includes/i.test(label)) return "services";
  if (label.includes("具體說明") || /service details/i.test(label) || /demolition details/i.test(label)) return "details";
  if (/id="tab-/.test(heading)) return "tab";
  if (label.includes("認可") || label.includes("註冊小型工程承建商") || label.includes("Registered Minor Works")) return "approved";
  if (label.includes("優勢") || /^why choose/i.test(label)) return "why";
  if (
    label.includes("客戶案例") ||
    /^case stud/i.test(label) ||
    label === "Customer cases" ||
    /^projects?$/i.test(label)
  )
    return "cases";
  if (label.includes("評價") || /^testimonials?$/i.test(label) || /^customer reviews$|^demolition customer testimonials$/i.test(label)) return "reviews";
  if (label.includes("合作夥伴") || /partners?/i.test(label)) return "partners";
  if (label.includes("常見問題") || /\bFAQs?\b/i.test(label)) return "faq";
  if (label.includes("價目") || label.includes("價錢") || /price list/i.test(label) || /pricing/i.test(label) || /\bprices?\b/i.test(label))
    return "price";
  if (
    label.includes("18區") ||
    label.includes("附近") ||
    label.includes("服務地區") ||
    /service areas?/i.test(label) ||
    /service coverage/i.test(label)
  )
    return "near";
  if (label === "香港島" || label === "九龍" || label === "新界" || label === "Hong Kong Island" || label === "Kowloon" || label === "New Territories")
    return "district";
  if (label.includes("聯繫我們") || /^contact( us| info)?$/i.test(label)) return "contact";
  return "block";
}

function sectionsAfter(lines: string[]): Section[] {
  const sections: Section[] = [];
  let current: Section | null = null;
  const leading: string[] = [];
  for (const line of lines) {
    if (line.includes('data-shared="demo-why-zh"')) {
      continue;
    }
    if (line.startsWith("<h2")) {
      const heading = plain(line);
      const moved: string[] = [];
      if (current) {
        const nextKind = kindOf(heading);
        const currentKind = kindOf(current.heading);
        // Price/tab/why often own the photo just above their heading — but never steal the process section photo.
        if (
          currentKind !== "process" &&
          (nextKind === "tab" || nextKind === "why" || nextKind === "price") &&
          current.nodes.at(-1)?.startsWith("<img")
        ) {
          moved.push(current.nodes.pop()!);
        }
        sections.push(current);
      }
      current = { heading, nodes: [...leading.splice(0), ...moved] };
      continue;
    }
    if (current) current.nodes.push(line);
    else leading.push(line);
  }
  if (current) sections.push(current);
  return sections;
}

function isShortCell(line: string): boolean {
  if (!line.startsWith("<p")) return false;
  if (
    /<a|📊|🔨|🏷️|⚠️|費用全包|注意事項|每平方呎|實用面積|全屋清拆|局部清拆|per square foot|usable area|sq\.?\s*ft charges|<strong>Notes<\/strong>|Often quoted separately/i.test(
      line,
    )
  )
    return false;
  const label = textOf(line);
  return label.length > 0 && label.length < 48;
}

function inner(line: string): string {
  return line.replace(/^<p[^>]*>/, "").replace(/<\/p>$/, "");
}

function tableFrom(cells: string[]): string {
  const count = cells.length;
  let columns = 0;
  if (count >= 6 && count % 3 === 0 && /^(一般工期|Typical duration)$/.test(textOf(cells[2]))) columns = 3;
  else if (count >= 8 && count % 4 === 0 && textOf(cells[3]).length < 6) columns = 4;
  else if (count >= 6 && count % 3 === 0) columns = 3;
  if (!columns) return cells.join("");
  const rows: string[] = [];
  for (let index = 0; index < cells.length; index += columns) {
    const slice = cells.slice(index, index + columns).map(inner);
    const tag = index === 0 ? "th" : "td";
    const head = index === 0 ? `<thead><tr>${slice.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead>` : "";
    if (index === 0) {
      rows.push(head);
      continue;
    }
    rows.push(`<tr>${slice.map((cell, cellIndex) => (cellIndex === 0 ? `<th>${cell}</th>` : `<${tag}>${cell}</${tag}>`)).join("")}</tr>`);
  }
  const body = rows.slice(1).join("");
  const cols =
    columns === 4
      ? `<colgroup><col class="col-item"><col class="col-rate"><col class="col-detail"><col class="col-time"></colgroup>`
      : "";
  return `<div class="price-scroll"><table class="move-prices rate-rows">${cols}${rows[0]}<tbody>${body}</tbody></table></div>`;
}

function notesBlock(paragraph: string): string {
  const lines = paragraph
    .replace(/^<p[^>]*>/, "")
    .replace(/<\/p>$/, "")
    .split(/<br\s*\/?>/i)
    .map((line) => line.trim())
    .filter((line) => textOf(line));
  let html = "";
  let items: string[] = [];
  const flush = () => {
    if (!items.length) return;
    html += `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
    items = [];
  };
  for (const line of lines) {
    const label = textOf(line);
    if (/費用全包|注意事項|價格浮動/.test(label) && label.length < 20) {
      flush();
      html += `<p class="notes">${line}</p>`;
      continue;
    }
    items.push(line);
  }
  flush();
  return html;
}

function renderRich(nodes: string[]): string {
  let html = "";
  let index = 0;
  while (index < nodes.length) {
    if (isShortCell(nodes[index])) {
      const run: string[] = [];
      while (index < nodes.length && isShortCell(nodes[index])) run.push(nodes[index++]);
      html += tableFrom(run);
      continue;
    }
    // Only bare link paragraphs become orange CTAs — inline “見<a>…</a>” stays body text.
    if (isCtaParagraph(nodes[index])) {
      html += cta(nodes[index++]);
      continue;
    }
    if (
      nodes[index].startsWith("<p") &&
      /費用全包|注意事項|價格浮動|無電梯單位|夜間施工|Walk-up units|Night work|Complex jobs need|<strong>Notes<\/strong>|Often quoted separately/i.test(
        nodes[index],
      )
    ) {
      html += notesBlock(nodes[index++]);
      continue;
    }
    html += nodes[index++];
  }
  return html;
}

/** Intro + tables stay above; 注意事項 / 另計 / links sit under the table in the left column. */
function splitPriceNodes(nodes: string[]): { main: string[]; notes: string[] } {
  const idx = nodes.findIndex((node, index) => {
    // Short price-table cells can mention 夜間施工 etc. — do not treat those as notes.
    if (isShortCell(node)) return false;
    if (
      node.startsWith("<p") &&
      /費用全包|注意事項|價格浮動|無電梯單位|夜間施工|另計項目|Walk-up units|Night work|Complex jobs need|<strong>Notes<\/strong>|Often quoted separately/i.test(
        node,
      )
    )
      return true;
    if (node.startsWith("<ul")) {
      const prev = nodes[index - 1] ?? "";
      return /注意事項|費用全包|價格浮動|<strong>Notes<\/strong>/i.test(prev);
    }
    return false;
  });
  if (idx === -1) return { main: nodes, notes: [] };
  return { main: nodes.slice(0, idx), notes: nodes.slice(idx) };
}

function renderServices(section: Section): string {
  const cards = section.nodes.filter((node) => node.includes("item-card"));
  if (cards.length > 0) {
    const loose = section.nodes.filter((node) => !node.includes("item-card"));
    const extras: string[] = [];
    for (let index = 0; index < loose.length; index += 1) {
      if (!loose[index].startsWith("<img")) continue;
      const heading = loose[index + 1]?.startsWith("<h3") ? loose[index + 1] : "";
      extras.push(`<div class="item-card">${loose[index]}<span>${textOf(heading)}</span></div>`);
      if (heading) index += 1;
    }
    return `<section class="home-items">${section.heading}<div class="item-grid">${cards.join("")}${extras.join("")}</div></section>`;
  }
  const articles: string[] = [];
  for (let index = 0; index < section.nodes.length; index += 1) {
    if (!section.nodes[index].startsWith("<img")) continue;
    const heading = section.nodes[index + 1]?.startsWith("<h3") ? plain(section.nodes[index + 1]) : "";
    let cursor = index + 2;
    let list = "";
    if (section.nodes[cursor]?.startsWith("<ul") || section.nodes[cursor]?.startsWith("<ol")) {
      if (section.nodes[cursor].includes("</ul>") || section.nodes[cursor].includes("</ol>")) {
        list = section.nodes[cursor];
        cursor += 1;
      } else {
        while (cursor < section.nodes.length) {
          list += section.nodes[cursor];
          const done = section.nodes[cursor].includes("</ul>") || section.nodes[cursor].includes("</ol>");
          cursor += 1;
          if (done) break;
        }
      }
    }
    const para = !list && section.nodes[cursor]?.startsWith("<p") ? section.nodes[cursor++] : "";
    // Card "詳細" links stay quiet text links — not primary orange CTAs.
    const more =
      list && section.nodes[cursor]?.startsWith("<p") && section.nodes[cursor].includes("href=")
        ? section.nodes[cursor++]
        : "";
    const copy = list ? `${list}${more}` : para;
    articles.push(`<article>${section.nodes[index]}${heading}${copy}</article>`);
    index = cursor - 1;
  }
  return `<div class="demo-included"><div class="service-detail">${section.heading}<div class="haul-grid">${articles.join("")}</div></div></div>`;
}

function renderExpert(section: Section, scene: string): string {
  const paragraphs = section.nodes.filter((node) => node.startsWith("<p"));
  const button = paragraphs.find((node) => isCtaParagraph(node)) ?? "";
  const copy = paragraphs.filter((node) => node !== button).join("");
  const photo = scene ? ` style="--banner:url('${scene}')"` : "";
  return `<div class="demo-banner"${photo}><div class="demo-banner-copy">${section.heading}${copy}${button ? cta(button) : ""}</div></div>`;
}

function renderProcess(section: Section): string {
  const image = section.nodes.find((node) => node.startsWith("<img")) ?? "";
  const button = section.nodes.find((node) => isCtaParagraph(node) && node.includes("wa.me")) ?? "";
  const hasH3 = section.nodes.some((node) => node.startsWith("<h3"));

  // H3 process guides: steps 1–2, photo break, then 3–5 (avoids one tall side-by-side).
  if (hasH3) {
    const firstH3 = section.nodes.findIndex((node) => node.startsWith("<h3"));
    const preface = section.nodes
      .slice(0, firstH3 === -1 ? section.nodes.length : firstH3)
      .filter((node) => !node.startsWith("<img") && node !== button)
      .map((node) => (isCtaParagraph(node) ? cta(node) : node))
      .join("");
    const articles: string[] = [];
    for (let index = 0; index < section.nodes.length; index += 1) {
      if (!section.nodes[index].startsWith("<h3")) continue;
      let body = "";
      let cursor = index + 1;
      while (section.nodes[cursor] && !section.nodes[cursor].startsWith("<h3")) {
        if (section.nodes[cursor].startsWith("<img")) {
          cursor += 1;
          continue;
        }
        body += isCtaParagraph(section.nodes[cursor]) ? cta(section.nodes[cursor]) : section.nodes[cursor];
        cursor += 1;
      }
      articles.push(`<article><h3>${textOf(section.nodes[index])}</h3>${body}</article>`);
      index = cursor - 1;
    }
    const lead = articles.slice(0, 2);
    const rest = articles.slice(2);
    const leadList = lead.length ? `<div class="workstream-list process-lead">${lead.join("")}</div>` : "";
    const restList = rest.length ? `<div class="workstream-list process-rest">${rest.join("")}</div>` : "";
    const photo = image ? `<div class="process-photo">${image}</div>` : "";
    return `<div class="service-detail demo-workstreams demo-process" data-section="process">${section.heading}${preface}${leadList}${photo}${restList}</div>${button ? `<div class="service-actions">${cta(button)}</div>` : ""}`;
  }

  // Body HTML often splits <ol> across lines — join until </ol> so <li> are not dropped.
  let list = "";
  const olStart = section.nodes.findIndex((node) => node.startsWith("<ol"));
  if (olStart !== -1) {
    if (section.nodes[olStart].includes("</ol>")) list = section.nodes[olStart];
    else {
      const parts: string[] = [];
      for (let cursor = olStart; cursor < section.nodes.length; cursor += 1) {
        parts.push(section.nodes[cursor]);
        if (section.nodes[cursor].includes("</ol>")) break;
      }
      list = parts.join("");
    }
  }
  const intro = section.nodes.find((node) => node.startsWith("<p") && !node.includes("<a")) ?? "";
  const steps = [...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => {
    const raw = match[1];
    const [title, ...rest] = raw.split(/<br\s*\/?>|(?:\s+[—–-]\s+)/i);
    const body = rest.join(" ").trim();
    return `<article><h3>${textOf(title)}</h3>${body ? `<p>${body}</p>` : ""}</article>`;
  });
  return `<div class="service-split" data-section="process"><div class="service-types">${section.heading}${intro}${steps.join("")}</div>${image}</div>${button ? `<div class="service-actions">${cta(button)}</div>` : ""}`;
}

function renderPoints(nodes: string[]): string {
  const cards: string[] = [];
  for (let index = 0; index < nodes.length; index += 1) {
    if (!nodes[index].startsWith("<h3")) continue;
    const copy = nodes[index + 1]?.startsWith("<p") ? nodes[index + 1] : "";
    const icon = pointIcons[cards.length] ?? pointIcons[2];
    cards.push(`<div class="feature"><span class="demo-icon" aria-hidden="true">${icon}</span>${plain(nodes[index])}${copy}</div>`);
    if (copy) index += 1;
  }
  return `<div class="feature-row demo-points">${cards.join("")}</div>`;
}

function faqPairs(section: Section): { question: string; answer: string }[] {
  const pairs: { question: string; answer: string }[] = [];
  section = { ...section, nodes: section.nodes.filter(node => !node.startsWith('<p class="ubw-more">')) };
  for (let index = 0; index < section.nodes.length; index += 1) {
    if (!section.nodes[index].startsWith("<h3")) continue;
    let answer = "";
    let cursor = index + 1;
    while (section.nodes[cursor] && !section.nodes[cursor].startsWith("<h3") && !/更多常見問題|more (faqs?|questions)/i.test(section.nodes[cursor])) {
      answer += section.nodes[cursor];
      cursor += 1;
    }
    const question = textOf(section.nodes[index]);
    const text = textOf(answer);
    if (question && text) pairs.push({ question, answer: text });
    index = cursor - 1;
  }
  return pairs;
}

function renderFaq(section: Section): string {
  const firstH3 = section.nodes.findIndex((node) => node.startsWith("<h3"));
  const preface = section.nodes
    .slice(0, firstH3 === -1 ? 0 : firstH3)
    .filter((node) => node.startsWith("<p"))
    .map((node) => (isCtaParagraph(node) ? cta(node) : node))
    .join("");
  const questions: string[] = [];
  for (let index = 0; index < section.nodes.length; index += 1) {
    if (!section.nodes[index].startsWith("<h3")) continue;
    let answer = "";
    let cursor = index + 1;
    while (
      section.nodes[cursor] &&
      !section.nodes[cursor].startsWith("<h3") &&
      !section.nodes[cursor].includes("更多常見問題") &&
      !/more (faqs?|questions)/i.test(section.nodes[cursor])
    ) {
      answer += section.nodes[cursor];
      cursor += 1;
    }
    const topic = section.nodes[index].match(/data-topic="([^"]+)"/)?.[1];
    if (topic) questions.push(`<h3 class="faq-topic">${topic}</h3>`);
    questions.push(`<details name="faq"><summary>${textOf(section.nodes[index])}</summary><div class="faq-a">${answer}</div></details>`);
    index = cursor - 1;
  }
  const more =
    section.nodes.find((node) => node.includes("更多常見問題")) ??
    section.nodes.find((node) => /more (faqs?|questions)/i.test(node));
  return `<section class="service-faq">${section.heading}${preface}${questions.join("")}${more ? cta(more) : ""}</section>`;
}

/** FAQPage entities from visible demolition FAQ copy (must match on-page answers). */
export function demolitionFaqEntities(html: string): { question: string; answer: string }[] {
  if (html.includes('data-removal-faq')) {
    return Array.from(html.matchAll(/<details name="faq"><summary>(.*?)<\/summary><div class="faq-a"><p>(.*?)<\/p><\/div><\/details>/g),
      ([, question, answer]) => ({ question: textOf(question), answer: textOf(answer) }));
  }
  const lines = html
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const heroStart = lines.findIndex((line) => line.startsWith("<section"));
  const heroEnd = lines.findIndex((line, lineIndex) => lineIndex > heroStart && line === "</section>");
  const sections = sectionsAfter(lines.slice(heroEnd + 1));
  return sections.filter((section) => kindOf(section.heading) === "faq").flatMap((section) => faqPairs(section));
}

function renderWorkstreams(section: Section): string {
  const image = section.nodes.find((node) => node.startsWith("<img")) ?? "";
  const firstH3 = section.nodes.findIndex((node) => node.startsWith("<h3"));
  const preface = section.nodes
    .slice(0, firstH3 === -1 ? section.nodes.length : firstH3)
    .filter((node) => !node.startsWith("<img"))
    .map((node) => (isCtaParagraph(node) ? cta(node) : node))
    .join("");
  const articles: string[] = [];
  for (let index = 0; index < section.nodes.length; index += 1) {
    if (!section.nodes[index].startsWith("<h3")) continue;
    let body = "";
    let cursor = index + 1;
    while (section.nodes[cursor] && !section.nodes[cursor].startsWith("<h3")) {
      body += isCtaParagraph(section.nodes[cursor]) ? cta(section.nodes[cursor]) : section.nodes[cursor];
      cursor += 1;
    }
    articles.push(`<article><h3>${textOf(section.nodes[index])}</h3>${body}</article>`);
    index = cursor - 1;
  }
  const list =
    articles.length === 0
      ? ""
      : `<div class="workstream-list">${articles.join("")}</div>`;
  const detail = `<div class="service-detail demo-workstreams">${section.heading}${preface}${list}</div>`;
  if (image && section.heading.includes('id="rooftop"')) {
    return `<div class="service-split">${image}${detail}</div>`;
  }
  // Lead photo above H3 workstreams (not beside) — long 細項 lists leave a dead column in service-split.
  if (image) return `<div class="demo-workstreams-stack">${image}${detail}</div>`;
  return detail;
}

function renderBlock(section: Section): string {
  const photos = section.nodes.filter((node) => node.startsWith("<img")).length;
  if (photos >= 2 && section.nodes.some((node) => node.startsWith("<h3"))) return renderServices(section);
  // Educational H3 blocks (細項 / 為甚麼) — open prose, never FAQ accordion.
  if (section.nodes.some((node) => node.startsWith("<h3"))) {
    return renderWorkstreams(section);
  }
  const image = section.nodes.find((node) => node.startsWith("<img")) ?? "";
  const rest = section.nodes
    .filter((node) => node !== image)
    .map((node) => (isCtaParagraph(node) ? cta(node) : node))
    .join("");
  if (image) return `<div class="service-split">${image}<div>${section.heading}${rest}</div></div>`;
  return `<div class="service-detail">${section.heading}${rest}</div>`;
}

function demolitionFacts(locale: "zh" | "en") {
  const facts = locale === "zh"
    ? [["1981年", "家族開始從事清拆"], ["逾500項", "兩家公司累計清拆工程"], ["1,000萬港元", "第三者責任保險"]]
    : [["Since 1981", "Family experience in demolition"], ["500+ projects", "Across both companies"], ["HK$10 million", "Third-party liability cover"]];
  return `<div class="residential-facts">${facts.map(([value, label]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join("")}</div>`;
}

export function layoutChineseDemolition(html: string, options?: { locale?: "zh" | "en" }): string {
  const locale = options?.locale ?? "zh";
  const lines = expandDemoShared(html)
    .replaceAll("\u00a0", " ")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const heroStart = lines.findIndex((line) => line.startsWith("<section"));
  const heroEnd = lines.findIndex((line, lineIndex) => lineIndex > heroStart && line === "</section>");
  const hero = lines
    .slice(heroStart, heroEnd + 1)
    .join("")
    .replace('class="page-hero"', 'class="page-hero hero-copy-left"');
  const afterHero = lines.slice(heroEnd + 1);
  const priceIndex = /<h1>[^<]*(?:清拆價錢|清拆工程價目表|[Pp]rice)/.test(hero);
  const scene = afterHero.find((line) => line.startsWith("<img"))?.match(/src="([^"]+)"/)?.[1] ?? "";
  const sections = sectionsAfter(afterHero);
  const out: string[] = [hero];
  const housing = sections.some(({ heading }) => heading.includes('id="housing-charges"'));
  const isParent = sections.some(({ heading }) => heading.includes('id="parent-services"'));
  const isHome = sections.some(({ heading }) => heading.includes('id="residential-scope"'));
  const restaurant = sections.some(({ heading }) => heading.includes('id="restaurant-scope"'));
  const office = sections.some(({ heading }) => heading.includes('id="office-scope"'));
  const shop = sections.some(({ heading }) => heading.includes('id="shop-scope"'));
  const ubw = sections.some(({ heading }) => heading.includes('id="ubw-scope"'));
  if (ubw || restaurant || office || shop || housing || isParent || isHome) {
    const zh = locale === "zh";
    const label = zh ? "頁面導覽" : "On this page";
    const commercial = restaurant ? "restaurant" : office ? "office" : "shop";
    const links = ubw ? [
      ["ubw-scope", zh ? "清拆項目" : "Scope"],
      ["removal-order", zh ? "清拆令" : "Removal orders"],
      ["demolition-pricing", zh ? "收費及工期" : "Pricing"],
      ["rooftop", zh ? "天台清拆" : "Rooftop removal"],
      ["ubw-examples", zh ? "清拆示例" : "Examples"],
      ["ubw-process", zh ? "清拆流程" : "Process"],
      ["ubw-contractor", zh ? "承建商" : "Contractor"],
      ["ubw-faq", zh ? "常見問題" : "FAQs"],
    ] : restaurant || office || shop ? [
      [commercial + "-scope", zh ? "清拆項目" : "Scope"],
      ["demolition-pricing", zh ? "收費及工期" : "Pricing"],
      [commercial + "-reinstatement", zh ? "還原要求" : "Reinstatement"],
      [commercial + "-projects", zh ? "工程案例" : "Projects"],
      [commercial + "-process", zh ? "清拆流程" : "Process"],
      [commercial + "-handover", zh ? "驗收交吉" : "Handover"],
      [commercial + "-contractor", zh ? "承建商" : "Contractor"],
      [commercial + "-faq", zh ? "常見問題" : "FAQs"],
    ] : housing ? [
      ["housing-services", zh ? "服務項目" : "Services"],
      ["housing-requirements", zh ? "還原要求" : "Requirements"],
      ["demolition-pricing", zh ? "還原收費" : "Pricing"],
      ["housing-charges", zh ? "房署收費" : "Official charges"],
      ["housing-examples", zh ? "還原示例" : "Examples"],
      ["housing-process", zh ? "清拆流程" : "Process"],
      ["housing-handover", zh ? "驗樓交吉" : "Handover"],
      ["housing-contractor", zh ? "承建商" : "Contractor"],
      ["housing-faq", zh ? "常見問題" : "FAQs"],
    ] : isParent ? [
      ["parent-services", zh ? "清拆服務" : "Services"],
      ["demolition-pricing", zh ? "收費及工期" : "Pricing"],
      ["parent-process", zh ? "清拆流程" : "Process"],
      ["work-comparison-heading", zh ? "還原工程" : "Reinstatement"],
      ["parent-projects", zh ? "工程案例" : "Projects"],
      ["parent-contractor", zh ? "承建商及保險" : "Contractor"],
      ["parent-faq", zh ? "常見問題" : "FAQs"],
    ] : [
      ["residential-scope", zh ? "清拆項目" : "Scope"],
      ["demolition-pricing", zh ? "收費及工期" : "Pricing"],
      ["residential-projects", zh ? "清拆案例" : "Projects"],
      ["residential-process", zh ? "清拆流程" : "Process"],
      ["residential-contractor", zh ? "承建商及保險" : "Contractor and insurance"],
      ["residential-faq", zh ? "常見問題" : "FAQs"],
    ];
    out.push(`<nav class="residential-jumps" aria-label="${label}"><div id="residential-menu">${links.map(([id, text]) => `<a href="#${id}">${text}</a>`).join("")}</div></nav>`);
    out.push(demolitionFacts(locale));
  }

  for (let index = 0; index < sections.length; index += 1) {
    const section = sections[index];
    const kind = kindOf(section.heading);
    if (section.heading.includes('class="estate-heading"')) {
      out.push(`<section class="estate-block">${section.heading}${section.nodes.join("")}</section>`);
      continue;
    }
    const cardStart = section.nodes.indexOf('<ul class="quote-cards">');
    if (cardStart >= 0) {
      const icons = section.heading.includes('id="removal-order"') ? [
        "M5 3h14v18H5zM8 8h8M8 12h8M8 16h4",
        "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
        "M3 20h18M5 17v-4a7 7 0 0 1 5-6M14 7a7 7 0 0 1 5 6v4M10 12V4h4v8M3 17h18",
        "M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6",
      ] : [
        "M3 20h18M5 17v-4a7 7 0 0 1 5-6M14 7a7 7 0 0 1 5 6v4M10 12V4h4v8M3 17h18",
        "M2 5h12v11H8m-4 0H2V5m12 4h4l4 5v2h-2m-4 0h-2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
        "M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M6 14h12v-2a2 2 0 0 1 4 0v6H2v-6a2 2 0 0 1 4 0v2M5 18v2m14-2v2",
        "M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6",
      ];
      let index = 0;
      const cards = section.nodes.join("").replace(/<li>/g, () =>
        `<li><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[index++]}"/></svg>`);
      out.push(`<div class="service-detail quote-inclusions">${section.heading}${cards}</div>`);
      continue;
    }
    if (priceIndex && section.nodes[0] === '<div class="cost-factors">') {
      out.push(`<div class="service-detail quote-factors">${section.heading}${section.nodes.join("")}</div>`);
      continue;
    }
    if (section.heading === "demo-why-zh" || kind === "why") continue;
    if (kind === "district") continue;
    if (kind === "contact") continue;
    if (kind === "services") {
      if (section.nodes.some((node) => node.includes("item-card"))) continue;
      out.push(renderServices(section));
      continue;
    }
    if (kind === "details") {
      const tabs: Section[] = [];
      let cursor = index + 1;
      while (cursor < sections.length && kindOf(sections[cursor].heading) === "tab") tabs.push(sections[cursor++]);
      index = cursor - 1;
      const links = section.nodes.find((node) => node.startsWith("<ul")) ?? "";
      const anchors = [...links.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)]
        .map((match) => `<a href="${match[1]}">${textOf(match[2])}</a>`)
        .join("");
      const intro = section.nodes
        .filter((node) => node.startsWith("<p"))
        .map(introParagraph)
        .join("");
      const articles = tabs
        .map((tab) => {
          const id = tab.heading.match(/id="([^"]+)"/)?.[1] ?? "";
          const image = tab.nodes.find((node) => node.startsWith("<img")) ?? "";
          const more =
            tab.nodes.find((node) => node.includes('class="cta"')) ?? tab.nodes.find((node) => node.includes("詳細")) ??
            tab.nodes.find((node) => isCtaParagraph(node) && (node.includes("wa.me") || /details|quote/i.test(node)));
          const copy = tab.nodes.filter((node) => node.startsWith("<p") && node !== more).join("");
          return `<article class="demo-service" id="${id}">${image}<div>${plain(tab.heading.replace(/ id="[^"]+"/, "")).replaceAll("h2>", "h3>")}${copy}${more ? cta(more) : ""}</div></article>`;
        })
        .join("");
      out.push(
        `<div class="demo-flow"><div class="service-detail">${section.heading}${intro}<div class="demo-services">${anchors}</div><div class="demo-service-stack">${articles}</div></div></div>`,
      );
      continue;
    }
    if (kind === "process") {
      out.push(renderProcess(section));
      continue;
    }
    if (kind === "approved") {
      const copy = section.nodes.find((node) => node.startsWith("<p")) ?? "";
      const headingParts = section.heading
        .replace(/^<h2[^>]*>|<\/h2>$/gi, "")
        .replace(/<\/?strong>/gi, "")
        .split(/<br\s*\/?>/i)
        .map((part) => part.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
      const headingMain = headingParts[0] ?? textOf(section.heading);
      const headingSub = headingParts[1] ?? "";
      if (section.heading.includes('class="paired-credentials"')) {
        out.push(`<div class="demo-approved" style="--banner:url('/demolition/approved.webp')"><div class="paired-credentials"><h2><strong>${headingSub}</strong><br>${headingMain}</h2>${copy}</div></div>`);
        continue;
      }
      const check = `<svg class="demo-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6.5 9.5 17 4 11.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const heading = headingSub
        ? `<span class="demo-approved-heading">${check}${headingMain}</span><span class="demo-approved-code">${headingSub}</span>`
        : `${check}${headingMain}`;
      out.push(`<div class="demo-approved" style="--banner:url('/demolition/approved.webp')"><h2>${heading}</h2>${copy}</div>${renderPoints(section.nodes)}`);
      continue;
    }
    if (kind === "cases") {
      const cases: Section[] = [];
      let cursor = index + 1;
      while (cursor < sections.length && !sections[cursor].heading.includes("estate-heading") && kindOf(sections[cursor].heading) === "block" && sections[cursor].nodes.some((node) => node.startsWith("<img"))) {
        cases.push(sections[cursor++]);
      }
      index = cursor - 1;
      const articles = cases
        .map((item) => {
          const image = item.nodes.find((node) => node.startsWith("<img")) ?? "";
          const copy = item.nodes.filter((node) => node !== image && !node.includes("工程案例") && !node.includes("/demolition-projects/")).join("");
          return `<article class="demo-case"><div><h3>${textOf(item.heading)}</h3>${copy}</div>${image}</article>`;
        })
        .join("");
      const more = cases
        .flatMap((item) => item.nodes)
        .find((node) => node.includes("工程案例") || node.includes("/demolition-projects/"));
      const deck = isParent
        ? `<div class="project-deck"><div class="project-track" id="project-track" role="group" aria-labelledby="parent-projects">${articles}</div><div class="project-controls"><button type="button" aria-controls="project-track" aria-label="${locale === "zh" ? "上一個案例" : "Previous project"}"></button><span role="status"></span><button type="button" aria-controls="project-track" aria-label="${locale === "zh" ? "下一個案例" : "Next project"}"></button></div></div>`
        : articles;
      out.push(`<div class="service-detail">${section.heading}${deck}${more ? cta(more) : ""}</div>`);
      continue;
    }
    if (kind === "reviews") {
      const parent = html.includes("data-service-tabs");
      const ratingLabel = parent && locale === "zh" ? "5 星（滿分 5 星）" : "5 out of 5 stars";
      const stars = `<p class="review-stars" role="img" aria-label="${ratingLabel}"><span></span><span></span><span></span><span></span><span></span></p>`;
      const quotes = section.nodes
        .filter((node) => node.startsWith("<blockquote"))
        .map((node) => {
          const match = node.match(/<blockquote>([\s\S]*?)<strong>([\s\S]*?)<\/strong>(?:\s*<span>([\s\S]*?)<\/span>)?/i);
          if (!match) return "";
          const name = textOf(match[2]);
          const title = match[3] ? textOf(match[3]) : "";
          const portrait = Object.entries(reviewPortraits).find(([key]) => name.startsWith(key))?.[1] ?? "";
          const photo = portrait ? `<img src="${portrait}" alt="">` : "";
          const titleHtml = title ? `<span>${title}</span>` : "";
          return `<blockquote>${stars}<p>${match[1].trim()}</p><div class="move-person">${photo}<span><strong>${name}</strong>${titleHtml}</span></div></blockquote>`;
        })
        .join("");
      out.push(`<div class="service-detail">${section.heading}<div class="move-reviews demo-reviews"${parent && locale === "zh" ? ' data-previous="上一則評價" data-next="下一則評價"' : ""}>${quotes}</div></div>`);
      continue;
    }
    if (kind === "partners") {
      const intro = section.nodes.find((node) => node.startsWith("<p") && !node.includes("href=")) ?? "";
      const grid = section.nodes.find((node) => node.includes("partner-grid")) ?? "";
      const more =
        section.nodes.find(
          (node) =>
            node.includes("href=") && (node.includes("工程案例") || node.includes("/demolition-projects/")),
        ) ?? "";
      out.push(
        `<div class="service-detail">${section.heading}${intro ? `<p>${textOf(intro)}</p>` : ""}${grid}${more ? cta(more) : ""}</div>`,
      );
      continue;
    }
    if (kind === "price") {
      const next = sections[index + 1];
      const onlyImages = section.nodes.length > 0 && section.nodes.every((node) => node.startsWith("<img"));
      if (onlyImages && next && kindOf(next.heading) === "price") {
        next.nodes.unshift(...section.nodes);
        continue;
      }
      const images = section.nodes.filter((node) => node.startsWith("<img"));
      const contentNodes = section.nodes.filter((node) => !node.startsWith("<img"));
      const { main, notes } = splitPriceNodes(contentNodes);
      const body = renderRich(main);
      const notesHtml = notes.length ? `<div class="price-notes">${renderRich(notes)}</div>` : "";
      const left = `${body}${notesHtml}`;
      if (priceIndex) {
        if (!left) {
          out.push(`<div class="service-detail price-label" data-section="pricing">${section.heading}</div>`);
          continue;
        }
        const photo = images[0] ? `<div class="split-photo">${images[0]}</div>` : "";
        out.push(
          `<div class="price-layout move-offer price-block" data-section="pricing"><div class="move-intro">${section.heading}</div><div class="move-pair">${photo}<div>${left}</div></div></div>`,
        );
        continue;
      }
      const image = images[0] ?? "";
      if (image && left) {
        out.push(
          `<div class="price-layout move-offer" data-section="pricing"><div class="move-intro">${section.heading}</div><div class="move-pair"><div>${left}</div><div class="split-photo">${image}</div></div></div>`,
        );
      } else if (image) out.push(`<div class="service-detail" data-section="pricing">${section.heading}<div class="split-photo">${image}</div></div>`);
      else out.push(`<div class="service-detail" data-section="pricing">${section.heading}${left}</div>`);
      continue;
    }
    if (kind === "faq") {
      const moreLink = section.nodes.find(node => node.startsWith('<p class="ubw-more">'));
      const faq = renderFaq(moreLink ? { ...section, nodes: section.nodes.filter(node => node !== moreLink) } : section);
      out.push(moreLink ? faq.replace(/<\/section>$/, moreLink + "</section>") : faq);
      continue;
    }
    if (kind === "near") {
      const districts: Section[] = [];
      let cursor = index + 1;
      while (cursor < sections.length && kindOf(sections[cursor].heading) === "district") districts.push(sections[cursor++]);
      index = cursor - 1;
      const places = districts
        .map((place) => `<div><h3>${textOf(place.heading)}</h3>${place.nodes.find((node) => node.startsWith("<ul")) ?? ""}</div>`)
        .join("");
      const paragraphs = section.nodes.filter((node) => node.startsWith("<p"));
      const intro = paragraphs.some((node) => node.includes('href="/locations/"') || node.includes('href="/zh/服務地區/"'))
        ? paragraphs.join("")
        : paragraphs[0] ?? "";
      const localList = section.nodes.find((node) => node.startsWith("<ul")) ?? "";
      const grid = places
        ? `<div class="district-grid">${places}</div>`
        : localList
          ? `<div class="district-grid"><div>${localList}</div></div>`
          : "";
      out.push(`<div class="near-band" id="service-areas"><div class="near-layout">${section.heading}${intro}</div></div>${grid}`);
      continue;
    }
    if (
      kind === "block" &&
      (textOf(section.heading).includes("專家") ||
        textOf(section.heading).includes("邊類") ||
        textOf(section.heading).includes("哪類") ||
        /which .*demolition/i.test(textOf(section.heading)) ||
        /which .*restoration/i.test(textOf(section.heading)) ||
        /who (is|are) .*demolition/i.test(textOf(section.heading)))
    ) {
      out.push(renderExpert(section, scene));
      continue;
    }
    if (
      kind === "block" &&
      (textOf(section.heading).includes("案例") ||
        /case stud/i.test(textOf(section.heading)) ||
        /\bcases\b/i.test(textOf(section.heading)) ||
        /\bprojects\b/i.test(textOf(section.heading))) &&
      !section.nodes.some((node) => node.startsWith("<img"))
    ) {
      const studies: Section[] = [];
      let cursor = index + 1;
      const isCaseCategory = (heading: string) => {
        const label = textOf(heading);
        return (
          label.includes("案例") ||
          /case stud/i.test(label) ||
          /\bcases\b/i.test(label) ||
          /\bprojects\b/i.test(label)
        );
      };
      while (
        cursor < sections.length &&
        kindOf(sections[cursor].heading) === "block" &&
        sections[cursor].nodes.some((node) => node.startsWith("<img")) &&
        !isCaseCategory(sections[cursor].heading)
      ) {
        studies.push(sections[cursor++]);
      }
      if (studies.length > 0) {
        index = cursor - 1;
        const articles = studies
          .map((item) => {
            const image = item.nodes.find((node) => node.startsWith("<img")) ?? "";
            const copy = item.nodes.filter((node) => node !== image).join("");
            return `<article class="demo-case"><div><h3>${textOf(item.heading)}</h3>${copy}</div>${image}</article>`;
          })
          .join("");
        const preface = section.nodes
          .filter((node) => node.startsWith("<p"))
          .map((node) => (isCtaParagraph(node) ? cta(node) : node))
          .join("");
        out.push(`<div class="service-detail">${plain(section.heading)}${preface}${articles}</div>`);
        continue;
      }
    }
    out.push(renderBlock(section));
  }

  out.push(locale === "en" ? `<div data-shared="contact-info"></div>` : layoutChineseContact());
  return out.filter(Boolean).join("\n");
}
