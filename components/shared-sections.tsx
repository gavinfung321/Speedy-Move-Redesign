import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const directory = path.join(process.cwd(), "content", "sections");

const FALLBACKS: Record<string, string> = {
  "how-it-works-furniture-zh": "how-it-works-zh",
};

function sectionHtml(name: string): string {
  const primary = path.join(directory, `${name}.html`);
  const fallbackName = FALLBACKS[name];
  const fallback = fallbackName ? path.join(directory, `${fallbackName}.html`) : "";
  const file = existsSync(primary) ? primary : fallback && existsSync(fallback) ? fallback : "";
  if (!file) {
    console.error(`[shared-sections] Missing content/sections/${name}.html`);
    return "";
  }
  return readFileSync(file, "utf8").replaceAll("\u00a0", " ");
}

export function SharedSection({ name, className }: { name: string; className: string }) {
  const furnitureItems = name === "furniture-related-items";
  const html = furnitureItems
    ? sectionHtml("all-kinds").replace("<h2>We Take All Kinds of Junk</h2>", "<h2>What else can we collect with your furniture?</h2>")
    : sectionHtml(name);
  if (!html) return null;
  return (
    <section
      className={className}
      id={furnitureItems ? "furniture-items" : undefined}
      data-shared={furnitureItems ? "all-kinds" : name}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
