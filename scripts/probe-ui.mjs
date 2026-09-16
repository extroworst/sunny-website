import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://127.0.0.1:8787/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.evaluate(async () => {
  const r = await fetch("/api/catalog/search?q=shoe&limit=5");
  const j = await r.json();
  const p = j.products[0];
  localStorage.setItem("sunny-cart-v1", JSON.stringify([{ key: `${p.id}__${p.sizes[0]}__`, id: p.id, slug: p.slug, name: p.name, price: p.price, size: p.sizes[0], qty: 1, image: p.images?.[0] }]));
});
await page.goto("http://127.0.0.1:8787/checkout", { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1500);
await page.evaluate(() => {
  const set = (ph, v) => {
    const el = [...document.querySelectorAll("input")].find((e) => (e.placeholder || "").includes(ph) && e.offsetParent);
    if (!el) return;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  set("First name", "Qa"); set("Last name", "Tester");
  set("you@example.com", "qa.tester@example.com"); set("+91", "9820012345");
  [...document.querySelectorAll("button")].find((x) => /continue to shipping/i.test(x.textContent || ""))?.click();
});
await wait(1200);
await page.evaluate(() => {
  [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === "Select state")?.click();
});
await wait(800);
const afterOpen = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.offsetParent).map((b) => b.textContent.trim().slice(0, 24)));
console.log("BTNS-OPEN:", JSON.stringify(afterOpen));
await page.evaluate(() => {
  const all = [...document.querySelectorAll("li, [role='option']")].filter((e) => e.offsetParent);
  console.log("no");
  const opt = all.find((e) => (e.textContent || "").trim() === "Maharashtra");
  if (opt) { opt.scrollIntoView({ block: "center" }); opt.click(); }
});
await wait(1000);
const afterPick = await page.evaluate(() => ({
  btns: [...document.querySelectorAll("button")].filter((b) => b.offsetParent).map((b) => b.textContent.trim().slice(0, 24)),
  openLists: [...document.querySelectorAll("ul, [role='listbox']")].filter((e) => e.offsetParent).length,
}));
console.log("AFTER-PICK:", JSON.stringify(afterPick));
await page.evaluate(() => {
  [...document.querySelectorAll("li, [role='option']")].find((e) => e.offsetParent && (e.textContent || "").trim() === "Maharashtra")?.click();
});
await wait(800);
// Type city slowly like a user.
const city = await page.$("#field-city-town");
await city.click();
await city.type("Mumbai", { delay: 80 });
await wait(1500);
const sug = await page.evaluate(() => ({
  opts: [...document.querySelectorAll('[role="option"], [role="listbox"] li, ul li')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()).slice(0, 10),
  val: document.getElementById("field-city-town")?.value,
  labelled: document.getElementById("field-city-town")?.getAttribute("aria-label"),
}));
console.log("CITY:", JSON.stringify(sug, null, 1));
await browser.close();
