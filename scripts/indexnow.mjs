#!/usr/bin/env node
/**
 * Submit URLs to IndexNow (Bing and partners).
 *
 * Usage:
 *   node scripts/indexnow.mjs
 *   node scripts/indexnow.mjs --demolition
 *   node scripts/indexnow.mjs https://speedy-move.com/home-demolition/ /zh/住宅清拆/
 *   npm run indexnow
 *   npm run indexnow:demolition
 *   npm run deploy:prod
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const KEY = "6uct4kw7h37cgpza98e8cytjfs5a8unp";
const HOST = "speedy-move.com";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH = 100;

const DEMOLITION_PATHS = [
  "/demolition-and-restoration/",
  "/home-demolition/",
  "/shop-demolition/",
  "/restaurant-demolition/",
  "/office-demolition/",
  "/unauthorized-structure-demolition/",
  "/demolition-prices/",
  "/demolition-faq/",
  "/public-housing-demolition/",
  "/demolition-projects/",
  "/zh/清拆服務/",
  "/zh/住宅清拆/",
  "/zh/商舖清拆/",
  "/zh/餐廳清拆/",
  "/zh/辦公室清拆/",
  "/zh/清拆僭建物/",
  "/zh/清拆價錢/",
  "/zh/清拆常見問題/",
  "/zh/公屋清拆/",
  "/zh/工程案例/",
];

function absolute(input) {
  if (input.startsWith("http://") || input.startsWith("https://")) return input;
  const pathPart = input.startsWith("/") ? input : `/${input}`;
  return `https://${HOST}${pathPart}`;
}

function allPagePaths() {
  const pages = JSON.parse(fs.readFileSync(path.join(root, "content", "pages.json"), "utf8"));
  return pages.map((page) => page.path);
}

function resolveUrlList(argv) {
  if (argv.includes("--demolition")) return DEMOLITION_PATHS.map(absolute);
  const positional = argv.filter((arg) => !arg.startsWith("-"));
  if (positional.length) return positional.map(absolute);
  return allPagePaths().map(absolute);
}

async function postBatch(urlList) {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const text = await response.text();
  return { status: response.status, text };
}

async function main() {
  const keyFile = path.join(root, "public", `${KEY}.txt`);
  if (!fs.existsSync(keyFile)) {
    console.error(`Missing IndexNow key file: public/${KEY}.txt`);
    process.exit(1);
  }

  const urls = [...new Set(resolveUrlList(process.argv.slice(2)))];
  if (!urls.length) {
    console.error("No URLs to submit.");
    process.exit(1);
  }

  console.log(`IndexNow: submitting ${urls.length} URL(s)…`);
  for (let i = 0; i < urls.length; i += BATCH) {
    const batch = urls.slice(i, i + BATCH);
    const { status, text } = await postBatch(batch);
    console.log(`batch ${Math.floor(i / BATCH) + 1}: HTTP ${status}${text ? ` ${text}` : ""} (${batch.length} urls)`);
    if (status !== 200 && status !== 202) process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
