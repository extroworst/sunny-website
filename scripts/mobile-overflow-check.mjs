import puppeteer from "puppeteer-core";
import fs from "fs";
import { execSync } from "child_process";

const BASE = "http://127.0.0.1:3457";
const WIDTHS = [320, 375, 390, 430];
const PATHS = ["/", "/shop", "/cart", "/checkout", "/wishlist", "/account"];

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return null;
}

const chrome = findChrome();
if (!chrome) {
  console.error("No Chrome/Edge found");
  process.exit(0);
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});

const failures = [];
for (const w of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  for (const path of PATHS) {
    await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await new Promise((r) => setTimeout(r, 600));
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const body = document.body;
      return {
        clientWidth: de.clientWidth,
        scrollWidth: Math.max(de.scrollWidth, body.scrollWidth),
      };
    });
    const delta = m.scrollWidth - m.clientWidth;
    const ok = delta <= 1;
    console.log(`${ok ? "OK  " : "FAIL"} ${String(w).padStart(3)} ${path.padEnd(10)} Δ=${delta}`);
    if (!ok) failures.push({ w, path, ...m, delta });
  }
  await page.close();
}
await browser.close();

if (failures.length) {
  console.error("Overflow failures:", failures);
  process.exit(1);
}
console.log("All mobile widths: no horizontal page overflow");
