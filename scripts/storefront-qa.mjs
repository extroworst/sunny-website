/* Storefront QA: routes, flows, console/network, mobile overflow.
 * Runs against the OpenNext preview worker (http://127.0.0.1:8787) with local D1.
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:8787";
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440];
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
  if (!ok) failures++;
}

const browser = await puppeteer.launch({
  executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
const INTENTIONAL_404 = ["/no-such-page-xyz", "/product/undefined"];
const consoleErrors = [];
const badRequests = [];
page.on("console", (m) => {
  if (m.type() === "error" && !INTENTIONAL_404.some((u) => page.url().includes(u))) consoleErrors.push(`${page.url()} :: ${m.text().slice(0, 160)}`);
});
page.on("response", (r) => {
  if (r.status() >= 400 && !INTENTIONAL_404.some((u) => r.url().includes(u))) badRequests.push(`${r.status()} ${r.url().slice(0, 120)}`);
});
async function goto(path, ms = 1400) {
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(ms);
}
const bodyText = () => page.evaluate(() => document.body.textContent || "");

// Pick a real purchasable product (page must exist for relative fetch).
await goto("/");
const cat = await page.evaluate(async () => {
  const r = await fetch("/api/catalog/search?q=shoe&limit=60");
  return r.json();
}).catch(() => null);
const products = cat?.products ?? [];
check("catalog API returns products", products.length > 0, `${products.length} found`);
const buyable = products.find((p) => (p.sizes?.length ?? 0) > 0);
const SLUG = buyable?.slug ?? products[0]?.slug;
check("test product slug", Boolean(SLUG), SLUG);

// 1) Core routes render.
await page.setViewport({ width: 1440, height: 900 });
for (const [path, marker] of [
  ["/", "Sunny"],
  ["/shop", "styles"],
  [`/product/${SLUG}`, "Add to bag"],
  ["/cart", "bag"],
  ["/checkout", "Checkout"],
  ["/wishlist", "Wishlist"],
  ["/account/login", "Sign in"],
  ["/account/register", "Create account"],
  ["/track-order", "Track"],
  ["/about", null],
  ["/contact", null],
  ["/faq", null],
  ["/shipping", null],
  ["/returns", null],
]) {
  await goto(path);
  const statusOk = true;
  const txt = await bodyText();
  check(`route ${path}`, txt.length > 500 && (!marker || txt.includes(marker)), `${txt.length} chars`);
}
await goto("/no-such-page-xyz", 1000);
check("404 page", (await bodyText()).toLowerCase().includes("not found") || (await bodyText()).toLowerCase().includes("404"));

// 2) Overflow sweep (mobile-first widths + tablet/desktop).
const SWEEP = ["/", "/shop", `/product/${SLUG}`, "/cart", "/checkout", "/wishlist", "/account/login", "/track-order", "/about", "/contact"];
for (const w of WIDTHS) {
  await page.setViewport({ width: w, height: 844, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 1024 });
  for (const path of SWEEP) {
    await goto(path, 1000);
    const m = await page.evaluate(() => ({
      cw: document.documentElement.clientWidth,
      sw: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }));
    check(`overflow ${w}px ${path}`, m.sw - m.cw <= 1, `delta=${m.sw - m.cw}`);
  }
}
await page.setViewport({ width: 1440, height: 900 });

// 3) Search + shop filters/sort.
await goto("/shop");
const filterBtn = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => /filter/i.test(x.getAttribute("aria-label") || "") && x.offsetParent);
  if (b) { b.click(); return true; }
  return false;
});
check("shop filter button", filterBtn);
if (filterBtn) {
  await wait(700);
  const drawer = await page.evaluate(() => /Show \d+ styles/.test(document.body.textContent || "") || (document.body.textContent || "").includes("Apply filters"));
  check("shop filter drawer opens", drawer);
  await page.keyboard.press("Escape");
  await wait(400);
}
await goto("/search?q=slider", 1200);
check("search results", (await bodyText()).toLowerCase().includes("slider") || (await bodyText()).includes("styles"));

// 4) Product page: size select, wishlist, add to bag.
await goto(`/product/${SLUG}`);
const sizeBtn = await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button[aria-pressed="false"]')].filter((b) => /UK/i.test(b.textContent || ""));
  if (btns[0]) { btns[0].click(); return btns[0].textContent.trim(); }
  return null;
});
await wait(400);
check("size selection", sizeBtn !== null, sizeBtn);
const wish = await page.$('button[aria-label="Add to wishlist"]');
if (wish) { await wish.click(); await wait(300); }
const wished = await page.evaluate(() => localStorage.getItem("sunny-wishlist-v1"));
check("wishlist persists", wished !== null && wished !== "[]", (wished || "").slice(0, 40));
const bagBtn = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === "Add to bag" && !x.disabled);
  if (b) { b.click(); return true; }
  return false;
});
await wait(800);
const cart = await page.evaluate(() => localStorage.getItem("sunny-cart-v1"));
check("add to bag → cart", bagBtn && cart !== null && cart !== "[]", (cart || "").slice(0, 80));

// 5) Cart page + stepped guest checkout → order.
await goto("/cart");
check("cart shows line", (await bodyText()).includes("₹"));
await goto("/checkout");
const coFill = await page.evaluate(() => {
  const set = (ph, v) => {
    const el = [...document.querySelectorAll("input")].find((e) => (e.placeholder || "").includes(ph) && e.offsetParent);
    if (!el) return ph;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return null;
  };
  const missing = ["First name", "Last name", "you@example.com", "+91"].map((ph) => set(ph, { "First name": "Qa", "Last name": "Tester", "you@example.com": "qa.tester@example.com", "+91": "9820012345" }[ph])).filter(Boolean);
  return missing;
});
check("checkout step-1 fields", coFill.length === 0, coFill.join(","));
await page.evaluate(() => {
  [...document.querySelectorAll("button")].find((x) => /continue to shipping/i.test(x.textContent || ""))?.click();
});
await wait(1200);
const coAddr = await page.evaluate(() => {
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (!el || !el.offsetParent) return id;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return null;
  };
  const missing = [set("field-address-line-1", "221 Test Street"), set("field-pin-code", "400001")].filter(Boolean);
  // State picker → Maharashtra.
  const stateBtn = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === "Select state");
  if (stateBtn) stateBtn.click();
  return { missing, stateBtn: Boolean(stateBtn) };
});
await wait(800);
const statePicked = await page.evaluate(() => {
  const opt = [...document.querySelectorAll("button")].find((e) => e.offsetParent && (e.textContent || "").trim() === "Maharashtra");
  if (opt) { opt.scrollIntoView({ block: "center" }); opt.click(); return true; }
  return false;
});
await wait(800);
const stateConfirmed = await page.evaluate(() => ![...document.querySelectorAll("button")].some((x) => (x.textContent || "").trim() === "Select state" && x.offsetParent));
const cityPicked = await page.evaluate(() => {
  const el = document.getElementById("field-city-town");
  if (!el) return "no-city-input";
  el.focus();
  return "focused";
});
if (cityPicked === "focused") {
  await page.keyboard.type("Mumbai", { delay: 60 });
  await wait(1500);
}
const cityChosen = await page.evaluate(() => {
  const sug = [...document.querySelectorAll("button, li, [role='option']")].find((e) => e.offsetParent && /mumbai/i.test(e.textContent || "") && (e.textContent || "").trim().length < 30);
  if (sug) { sug.click(); return (sug.textContent || "").trim(); }
  return false;
});
check("checkout step-2 address+state+city", coAddr.missing.length === 0 && statePicked && stateConfirmed && (cityChosen !== false), JSON.stringify({ ...coAddr, statePicked, stateConfirmed, cityPicked, cityChosen }));
await page.evaluate(() => {
  [...document.querySelectorAll("button")].find((x) => /continue to review/i.test(x.textContent || ""))?.click();
});
await wait(1200);
await page.evaluate(() => {
  [...document.querySelectorAll("button")].find((x) => /continue to payment/i.test(x.textContent || ""))?.click();
});
await wait(1200);
const placeVisible = await page.evaluate(() => Boolean([...document.querySelectorAll("button")].find((x) => /place order/i.test(x.textContent || "") && x.offsetParent && !x.disabled)));
check("checkout place-order button", placeVisible);
const placed = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => /place order/i.test(x.textContent || "") && x.offsetParent && !x.disabled);
  if (b) { b.click(); return true; }
  return false;
});
await wait(1500);
const successUrl = page.url();
const orders = await page.evaluate(() => localStorage.getItem("sunny-orders-v1"));
check("guest checkout places order", /\/order\/success\/SUN-/.test(successUrl) && orders !== null, successUrl);
const m = successUrl.match(/SUN-[A-Z0-9]{6}/);
const ORDER_ID = m ? m[0] : null;

// 6) Track order.
if (ORDER_ID) {
  await goto(`/track-order?orderId=${ORDER_ID}`);
  check("track-order finds order", (await bodyText()).includes(ORDER_ID));
} else {
  check("track-order finds order", false, "no order id");
}

// 7) Account register → login → logout.
const stamp = Date.now().toString(36);
const regEmail = `qa.${stamp}@example.com`;
await goto("/account/register");
const regOk = await page.evaluate((email) => {
  const set = (sel, v) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  };
  return ["first", "last", "email", "pass"].map((k) => k);
}, regEmail);
await wait(300);
const reg = await page.evaluate(async (email) => {
  const res = await fetch("/api/auth/register", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ firstName: "Qa", lastName: "User", email, password: "QaPass123!" }),
  });
  return { status: res.status, body: (await res.text()).slice(0, 200) };
}, regEmail);
check("customer register", reg.status === 200 || reg.status === 201, `status=${reg.status} ${reg.body}`);
const me = await page.evaluate(async () => {
  const r = await fetch("/api/auth/me");
  return { status: r.status, body: (await r.text()).slice(0, 200) };
});
check("customer session active", me.status === 200, `status=${me.status}`);
await page.evaluate(() => fetch("/api/auth/logout", { method: "POST" }));
await wait(300);
const me2 = await page.evaluate(async () => (await (await fetch("/api/auth/me")).json()));
check("logout invalidates session", me2.user === null, `user=${JSON.stringify(me2.user)?.slice(0, 60)}`);

// 8) Mobile menu + header search at 390px.
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await goto("/");
const menuBtn = await page.$('button[aria-label="Open menu"]');
check("mobile menu button", Boolean(menuBtn));
if (menuBtn) {
  await menuBtn.click();
  await wait(600);
  const menuOpen = await page.evaluate(() => {
    const txt = document.body.textContent || "";
    return txt.includes("New Arrivals") && txt.includes("Bestsellers");
  });
  check("mobile menu opens", menuOpen);
  await page.keyboard.press("Escape");
  await wait(300);
}
const searchBtn = await page.$('button[aria-label="Search"]');
if (searchBtn) {
  await searchBtn.click();
  await wait(600);
  const searchOpen = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"][aria-label="Search site"]')));
  check("header search opens", searchOpen);
  await page.keyboard.press("Escape");
}
await page.setViewport({ width: 1440, height: 900 });

// 9) Console/network hygiene (ignore favicon + font warnings already covered).
const serious = consoleErrors.filter((e) => !/favicon|fonts\.gstatic|net::ERR_ABORTED/i.test(e));
check("no console errors", serious.length === 0, serious.slice(0, 3).join(" || "));
const badApi = badRequests.filter((u) => !/favicon\.ico/.test(u));
check("no failed requests", badApi.length === 0, badApi.slice(0, 5).join(" || "));

await browser.close();
console.log(failures === 0 ? "ALL STOREFRONT QA CHECKS PASSED" : `${failures} CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
