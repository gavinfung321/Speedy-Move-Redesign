// Run with node scripts/check-collection-notices.mjs [origin]
import { readFileSync } from "node:fs";

const origin = process.argv[2] ?? "http://localhost:3000";
const pages = JSON.parse(readFileSync(new URL("../content/pages.json", import.meta.url), "utf8"));
const services = pages.filter(page => ["item-service", "core-service"].includes(page.template));
if (!services.length) throw new Error("No collection pages found");

async function check({ path, language }) {
  const response = await fetch(new URL(path, origin), { redirect: "error" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error("Missing main content");
  const text = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " ");
  const zh = language === "zh";
  const calls = text.match(/15\s*(?:[–-]|至)\s*30\s*(?:minutes|分鐘)/gi) ?? [];
  if (calls.length !== 1 || !(zh ? /致電通知/ : /call you/i).test(text)) {
    throw new Error("Expected one 15–30 minute arrival call");
  }
  if (!(zh ? /18區/ : /18 districts/i).test(text)) throw new Error("Missing coverage");
  if (!(zh ? /可請師傅簡單清掃/ : /sweep the work area on request/i).test(text)) {
    throw new Error("Missing optional sweeping");
  }
}

for (let i = 0; i < services.length; i += 4) {
  await Promise.all(services.slice(i, i + 4).map(async page => {
    try {
      await check(page);
    } catch (error) {
      console.error(page.path, error.message);
      process.exitCode = 1;
    }
  }));
}
console.log(`Checked ${services.length} collection pages on ${origin}`);
