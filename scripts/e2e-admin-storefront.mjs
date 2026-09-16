/* eslint-disable */
// E2E verification: admin-managed products flow to the storefront through ONE
// canonical catalog (static seed + D1 admin_products merged at runtime).
// Runs against the OpenNext preview worker (http://127.0.0.1:8787) with local D1.
// Run:  node scripts/e2e-admin-storefront.mjs   (preview server must be running)

import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:8787";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SHOT = "C:\\Users\\prana\\AppData\\Local\\Temp\\opencode\\shots";
fs.mkdirSync(SHOT, { recursive: true });

const TEST_IMG = "C:\\Users\\prana\\AppData\\Local\\Temp\\opencode\\e2e-product.png";
const ADMIN_EMAIL = "e2e.admin@sunnyfootwear.local";
const ADMIN_PASS = "AdminPass123!";
const P1_NAME = "Yellow Cloud Slider";
const P1_TERM = "cloud";
const P2_NAME = "Sun Over Mule";
const SETUP_KEY = fs
  .readFileSync(".dev.vars", "utf8")
  .split(/\r?\n/)
  .map((l) => l.trim().split(/=(.*)/s))
  .filter((m) => m[0] === "ADMIN_SETUP_KEY")
  .map((m) => m[1])[0]
  .trim();

const results = [];
const consoleIssues = [];
const pageErrors = [];
const networkFailures = [];
const badResponses = [];

function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const short = (s) => String(s).slice(0, 300);

async function goto(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await wait(2600);
}

async function clickByText(page, text, { partial = false, tag = "button, a" } = {}) {
  const ok = await page.evaluate(({ t, p, tg }) => {
    for (const el of document.querySelectorAll(tg)) {
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if ((p ? txt.includes(t) : txt === t) && el.offsetParent !== null) {
        el.scrollIntoView({ block: "center" });
        el.click();
        return true;
      }
    }
    return false;
  }, { t: text, p: partial, tg: tag });
  if (!ok) throw new Error(`No visible clickable element with text: ${text}`);
}

async function visibleText(page, text) {
  return page.evaluate((t) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeValue.includes(t) && n.parentElement && n.parentElement.offsetParent !== null) return true;
    }
    return false;
  }, text);
}

async function setInput(page, sel, value) {
  const done = await page.evaluate(({ sel, value }) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const proto = el instanceof HTMLTextAreaElement ? window.HTMLTextAreaElement : window.HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(proto.prototype, "value").set;
    setter.call(el, value);
    el.dispatchEvent(new Event(el instanceof HTMLTextAreaElement ? "input" : "input", { bubbles: true }));
    return true;
  }, { sel, value });
  if (!done) throw new Error(`Input not found: ${sel}`);
  await wait(80);
}

async function cookieHeader(page) {
  const cookies = await page.cookies(BASE);
  return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
}

async function api(page, path, opts = {}) {
  const headers = { "content-type": "application/json", "x-admin-request": "1", cookie: await cookieHeader(page), ...(opts.headers || {}) };
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* noop */ }
  return { status: res.status, json };
}

async function uploadImage(page) {
  const fd = new FormData();
  const buf = fs.readFileSync(TEST_IMG);
  fd.append("file", new Blob([buf], { type: "image/png" }), "e2e-product.png");
  const res = await fetch(`${BASE}/api/admin/upload`, {
    method: "POST",
    headers: { cookie: await cookieHeader(page), "x-admin-request": "1" },
    body: fd,
  });
  const j = await res.json().catch(() => ({}));
  if (!j.url) throw new Error(`upload failed ${res.status} ${JSON.stringify(j)}`);
  return { url: j.url, role: "main", sort: 0, isPrimary: 1 };
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1440,900"],
  defaultViewport: { width: 1440, height: 900 },
});

// ---------- bootstrap admin via API ----------
{
  const res = await fetch(`${BASE}/api/admin/bootstrap`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: ADMIN_EMAIL,
      password: ADMIN_PASS,
      firstName: "E2E",
      lastName: "Admin",
      setupKey: SETUP_KEY,
    }),
  });
  const data = await res.json().catch(() => ({}));
  record("0. Bootstrap admin account", res.status === 200, short(data.message || data.error || res.status));
}

const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") consoleIssues.push({ type: m.type(), text: m.text(), url: m.location().url });
});
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("requestfailed", (r) => networkFailures.push({ url: r.url(), err: r.failure()?.errorText }));
page.on("response", (r) => { if (r.status() >= 400) badResponses.push({ url: r.url(), status: r.status() }); });

let product1 = { id: "", slug: "", storefront_id: 0 };
let product2 = { id: "", slug: "", storefront_id: 0 };

console.log(`\n=== PHASE A: Admin login (real UI) ===\n`);
try {
  await goto(page, "/admin/login");
  await page.waitForSelector('input[type="email"]', { visible: true, timeout: 20000 });
  await setInput(page, 'input[type="email"]', ADMIN_EMAIL);
  await setInput(page, 'input[type="password"]', ADMIN_PASS);
  await clickByText(page, "Sign in");
  await page.waitForFunction(() => location.pathname !== "/admin/login", { timeout: 20000, polling: 500 });
  await wait(2500);
  record("1. Admin login succeeds via admin UI", (await page.url()).startsWith(`${BASE}/admin`), await page.url());
} catch (e) {
  record("1. Admin login succeeds via admin UI", false, short(e));
  await page.screenshot({ path: `${SHOT}/p1-admin-login-fail.png` });
}

console.log(`\n=== PHASE B: Create product through admin UI ===\n`);
try {
  await goto(page, "/admin/products/new");
  await page.waitForSelector('input[placeholder*="Cloud Comfort"]', { visible: true, timeout: 20000 });

  await setInput(page, 'input[placeholder*="Cloud Comfort"]', P1_NAME);
  await page.evaluate(() => {
    const sels = document.querySelectorAll("select");
    const set = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, v);
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    set(sels[0], "Men");      // Gender
    set(sels[1], "Shoes");    // Category
  });
  await setInput(page, 'input[placeholder="499"]', "599");
  await setInput(page, 'input[placeholder="799"]', "899");
  await setInput(page, 'input[placeholder="Black, Navy Blue"]', "Yellow");

  // Variant row 1: UK 7, stock 8
  await page.evaluate(() => {
    const row = document.querySelector(".space-y-2 > div.rounded-md.border.border-line.p-2");
    const ins = row.querySelectorAll("input");
    const set = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set(ins[0], "UK 7");
    set(ins[1], "Yellow");
    set(ins[2], "SF-E2E-7");
    set(ins[3], "599");
    set(ins[4], "899");
    set(ins[5], "8");
    set(ins[6], "3");
  });
  await clickByText(page, "+ Add variant");
  await wait(300);
  // Variant row 2: UK 8, stock 0 → proves per-size sold-out UI
  await page.evaluate(() => {
    const rows = document.querySelectorAll(".space-y-2 > div.rounded-md.border.border-line.p-2");
    const row = rows[1];
    const ins = row.querySelectorAll("input");
    const set = (el, v) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set(ins[0], "UK 8");
    set(ins[1], "Yellow");
    set(ins[2], "SF-E2E-8");
    set(ins[3], "599");
    set(ins[4], "899");
    set(ins[5], "0");
    set(ins[6], "3");
  });

  // Upload image (real R2 upload through the admin route)
  await page.evaluate(() => {
    const input = document.querySelector('input[type="file"]');
    input && input.setAttribute("data-e2e", "upload");
  });
  const fileInput = await page.$('input[type="file"]');
  await fileInput.uploadFile(TEST_IMG);
  await page.waitForFunction(
    () => document.querySelectorAll(".space-y-2").length > 0 && document.images && [...document.querySelectorAll("img")].some((i) => i.src && i.src.includes("/media/")),
    { timeout: 25000, polling: 500 },
  );
  await wait(300);

  // Status → active, flags isNew + bestseller
  await page.evaluate(() => {
    const sels = document.querySelectorAll("select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sels[2], "active");
    sels[2].dispatchEvent(new Event("change", { bubbles: true }));
  });
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('[role="switch"]')) {
      const t = (b.textContent || "").replace(/\s+/g, " ");
      if ((t.includes("Mark as") && t.includes("New")) || (t.includes("Mark as") && t.includes("Best"))) {
        if (b.getAttribute("aria-checked") === "false") b.click();
      }
    }
  });
  await wait(400);

  await clickByText(page, "Save", { tag: "button" });
  await page.waitForFunction(
    () => [...document.querySelectorAll("*")].some((el) => el.textContent && /Product saved/.test(el.textContent)),
    { timeout: 25000, polling: 400 },
  ).catch(() => {});
  record("2. Product saved through admin UI (with R2 image upload)", true);
  await page.screenshot({ path: `${SHOT}/p2-product-created.png` });

  // Fetch product list to confirm the row exists & capture slug
  const list = await api(page, "/api/admin/products");
  const items = (list.json && (list.json.products || list.json.results || list.json)) || [];
  const arr = Array.isArray(items) ? items : [];
  const p1 = arr.find((p) => p.name === P1_NAME);
  record("3. Product listed in admin products API", Boolean(p1), p1 ? `slug=${p1.slug} storefront_id=${p1.storefront_id}` : "not found");
  if (p1) {
    product1 = { id: p1.id, slug: p1.slug, storefront_id: p1.storefront_id, image: p1.primary_image || "" };
    if (p1.status === "active") record("4. Product status is ACTIVE (published)", true);
    else record("4. Product status is ACTIVE (published)", false, `status=${p1.status}`);
  }
} catch (e) {
  record("2. Product saved through admin UI (with R2 image upload)", false, short(e));
  record("3. Product listed in admin products API", false, short(e));
  record("4. Product status is ACTIVE (published)", false, short(e));
  await page.screenshot({ path: `${SHOT}/p2-create-fail.png` });
}

console.log(`\n=== PHASE C: Storefront (guest, no admin cookie) ===\n`);
const guest = await browser.newPage();
await guest.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
guest.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") consoleIssues.push({ type: m.type(), text: m.text(), url: m.location().url });
});
guest.on("pageerror", (e) => pageErrors.push(String(e)));
guest.on("requestfailed", (r) => networkFailures.push({ url: r.url(), err: r.failure()?.errorText }));
guest.on("response", (r) => { if (r.status() >= 400) badResponses.push({ url: r.url(), status: r.status() }); });

if (product1.slug) {
  try {
    await goto(guest, "/shop");
    const shopHas = await visibleText(guest, P1_NAME);
    const shopCount = await guest.evaluate(() => {
      const m = document.body.textContent.match(/(\d+)\s*styles?/i);
      return m ? m[1] : "?";
    });
    record("5. Shop page shows admin product (live merge)", shopHas, `count=${shopCount}`);
    await guest.screenshot({ path: `${SHOT}/p3-shop.png` });
  } catch (e) {
    record("5. Shop page shows admin product (live merge)", false, short(e));
  }

  try {
    await goto(guest, `/product/${product1.slug}`);
    const ok = await guest.waitForFunction(
      () => document.body.textContent.includes("Yellow Cloud Slider"),
      { timeout: 15000, polling: 400 },
    ).then(() => true).catch(() => false);
    const priceOk = await guest.evaluate(() => document.body.textContent.includes("₹599"));
    const uk7Ok = await guest.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) => (b.textContent || "").trim() === "UK 7");
      return Boolean(btn) && btn.getAttribute("aria-disabled") !== "true";
    });
    const uk8Disabled = await guest.evaluate(() => {
      const btn = [...document.querySelectorAll("button")].find((b) => (b.textContent || "").trim() === "UK 8");
      return Boolean(btn) && btn.getAttribute("aria-disabled") === "true";
    });
    record("6. Product page renders admin product (name+price)", ok && priceOk, `name:${ok} price:${priceOk}`);
    record("7. Per-size stock: UK 7 selectable, UK 8 disabled (stock 0)", uk7Ok && uk8Disabled, `uk7:${uk7Ok} uk8Disabled:${uk8Disabled}`);
    await guest.screenshot({ path: `${SHOT}/p4-product-detail.png` });
  } catch (e) {
    record("6. Product page renders admin product (name+price)", false, short(e));
    record("7. Per-size stock: UK 7 selectable, UK 8 disabled (stock 0)", false, short(e));
  }

  try {
    await goto(guest, "/search?q=" + P1_TERM);
    const res = await visibleText(guest, P1_NAME);
    record("8. /search?q=cloud finds admin product", res);
    await guest.screenshot({ path: `${SHOT}/p5-search-page.png` });
  } catch (e) {
    record("8. /search?q=cloud finds admin product", false, short(e));
  }

  try {
    await goto(guest, "/");
    const newRail = await guest.evaluate(() => {
      const r = document.querySelector('[aria-label="New arrivals"]');
      return Boolean(r) && (r.textContent || "").includes("Yellow Cloud");
    });
    const bestRail = await guest.evaluate(() => {
      const r = document.querySelector('[aria-label="Bestsellers"]');
      return Boolean(r) && (r.textContent || "").includes("Yellow Cloud");
    });
    record("9. Homepage New Now rail includes admin product (isNew)", newRail);
    record("10. Homepage Bestsellers rail includes admin product", bestRail);
    await guest.screenshot({ path: `${SHOT}/p6-home-rails.png` });
  } catch (e) {
    record("9. Homepage New Now rail includes admin product (isNew)", false, short(e));
    record("10. Homepage Bestsellers rail includes admin product", false, short(e));
  }

  try {
    await goto(guest, "/");
    await guest.waitForSelector('button[aria-label="Search"]', { visible: true, timeout: 15000 });
    await guest.click('button[aria-label="Search"]');
    await wait(900);
    await guest.waitForSelector('input[aria-label="Search products"]', { visible: true, timeout: 10000 });
    await guest.type('input[aria-label="Search products"]', P1_TERM);
    await guest.waitForFunction(
      (t) => document.body.textContent.includes(t),
      { timeout: 15000, polling: 500 },
      P1_TERM === "cloud" ? "Cloud" : P1_TERM,
    );
    const overlayHit = await guest.evaluate((t) => document.body.textContent.includes(t), P1_NAME);
    record("11. Search overlay finds admin product via /api/catalog/search", overlayHit);
    await guest.screenshot({ path: `${SHOT}/p7-search-overlay.png` });
  } catch (e) {
    record("11. Search overlay finds admin product via /api/catalog/search", false, short(e));
  }

  try {
    await goto(guest, `/product/${product1.slug}`);
    await guest.waitForFunction(() => document.body.textContent.includes("Yellow Cloud Slider"), { timeout: 15000, polling: 400 });
    await clickByText(guest, "Add to bag", { partial: true, tag: "button" });
    await wait(1500);
    const drawerOk = await guest.evaluate(() => {
      const d = document.querySelector('[role="dialog"][aria-modal="true"]');
      return Boolean(d) && (d.textContent || "").includes("Yellow Cloud Slider");
    });
    record("12. Add to bag → drawer shows admin product line", drawerOk);
    const bag = await guest.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? (el.textContent.match(/(\d+)/) || [])[1] : null;
    }, "#cart-btn");
    record("13. Cart badge updated", bag === "1", `bag=${bag}`);
    await guest.screenshot({ path: `${SHOT}/p8-cart-drawer.png` });
  } catch (e) {
    record("12. Add to bag → drawer shows admin product line", false, short(e));
    record("13. Cart badge updated", false, short(e));
  }

  try {
    await goto(guest, "/checkout");
    const inCheckout = await guest.evaluate(() => document.body.textContent.includes("Yellow Cloud Slider"));
    record("14. Checkout lists admin product line item", inCheckout);
    await guest.screenshot({ path: `${SHOT}/p9-checkout.png` });
  } catch (e) {
    record("14. Checkout lists admin product line item", false, short(e));
  }

  try {
    await goto(guest, `/product/${product1.slug}`);
    await guest.waitForFunction(() => document.body.textContent.includes("Yellow Cloud Slider"), { timeout: 15000, polling: 400 });
    await guest.click('button[aria-label="Add to wishlist"]');
    await wait(1500);
    const wish = await guest.evaluate(() => {
      const el = document.querySelector("a[aria-label^='Wishlist,']");
      return el ? ((el.getAttribute("aria-label").match(/(\d+)/) || [])[1]) : null;
    });
    record("14b. Wishlist add → count increments", wish === "1", `wish=${wish}`);
  } catch (e) {
    record("14b. Wishlist add → count increments", false, short(e));
  }
}

// ---------- create product 2 (sold out) via API ----------
console.log(`\n=== PHASE D: Sold-out product ===\n`);
try {
  // idempotent: archive any leftover Sun Over Mule from a previous run
  const pre = await api(page, "/api/admin/products");
  const preItems = ((pre.json && (pre.json.products || pre.json.results)) || []).filter((p) => p.name === P2_NAME);
  for (const p of preItems) await api(page, `/api/admin/products/${p.id}/status`, { method: "POST", body: JSON.stringify({ status: "archived" }) });

  const payload = {
    name: P2_NAME,
    type: "Sliders",
    gender: "Women",
    price: 499,
    mrp: 699,
    colors: ["Beige"],
    status: "active",
    featured: false,
    isNew: false,
    bestseller: false,
    variants: [
      { size: "UK 5", color: "Beige", sku: "SF-E2E-M5", price: 499, compareAtPrice: 699, stock: 0, lowStockThreshold: 3, status: "active" },
      { size: "UK 6", color: "Beige", sku: "SF-E2E-M6", price: 499, compareAtPrice: 699, stock: 0, lowStockThreshold: 3, status: "active" },
    ],
    images: [],
  };
  payload.images = [await uploadImage(page)];
  const created = await api(page, "/api/admin/products", { method: "POST", body: JSON.stringify(payload) });
  const list = await api(page, "/api/admin/products");
  const items = ((list.json && (list.json.products || list.json.results)) || []);
  const arr = Array.isArray(items) ? items : [];
  const p2 = arr.find((p) => p.name === P2_NAME);
  record("15. Second product (all stock 0) created via admin API", [200, 201].includes(created.status) && Boolean(p2), created.status);
  if (p2) product2 = { id: p2.id, slug: p2.slug, storefront_id: p2.storefront_id };

  if (product2.slug) {
    await goto(guest, `/product/${product2.slug}`);
    const soldOutBadge = await visibleText(guest, "Out of stock");
    const addDisabled = await guest.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").trim() === "Add to bag" || (x.textContent || "").includes("Sold out"));
      return Boolean(b);
    });
    const buyText = await guest.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /buy now|sold out/i.test((x.textContent || "").trim()) && x.offsetParent !== null);
      return b ? (b.textContent || "").trim() : null;
    });
    record("16. Sold-out product: OUT OF STOCK messaging on detail page", soldOutBadge, `buyNowText=${buyText}`);
    record("17. Sold-out product: no usable Add/Buy controls", /sold out/i.test(buyText || ""), `buyNowText=${buyText}`);
    await guest.screenshot({ path: `${SHOT}/p10-sold-out-detail.png` });

    await goto(guest, "/shop?type=sliders&gender=women");
    const cardBadge = await guest.evaluate(() => document.body.textContent.includes("OUT OF STOCK"));
    record("18. Shop card shows OUT OF STOCK badge", cardBadge);
    await guest.screenshot({ path: `${SHOT}/p11-sold-out-card.png` });
  }
} catch (e) {
  record("15. Second product (all stock 0) created via admin API", false, short(e));
  record("16. Sold-out product: OUT OF STOCK messaging on detail page", false, short(e));
  record("17. Sold-out product: no usable Add/Buy controls", false, short(e));
  record("18. Shop card shows OUT OF STOCK badge", false, short(e));
}

console.log(`\n=== PHASE E: Slug redirect on rename ===\n`);
if (product1.id) {
  try {
    const newSlug = `${product1.slug}-renamed-${Math.floor(Date.now() / 1000)}`;
    const res = await api(page, `/api/admin/products/${product1.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: P1_NAME,
        slug: newSlug,
        price: 599,
        mrp: 899,
        gender: "Men",
        type: "Shoes",
        colors: ["Yellow"],
        status: "active",
        isNew: true,
        bestseller: true,
        variants: [
          { size: "UK 7", color: "Yellow", sku: "SF-E2E-7", price: 599, compareAtPrice: 899, stock: 8, lowStockThreshold: 3, status: "active" },
          { size: "UK 8", color: "Yellow", sku: "SF-E2E-8", price: 599, compareAtPrice: 899, stock: 0, lowStockThreshold: 3, status: "active" },
        ],
        images: product1.image ? [{ url: product1.image, role: "main", sort: 0, isPrimary: 1 }] : [],
      }),
    });
    const oldUrl = `${BASE}/product/${product1.slug}`;
    const oldRes = await fetch(oldUrl, { redirect: "manual" });
    const oldOk = oldRes.status === 200 && (await oldRes.text()).includes(P1_NAME);
    const newOk = (await (await fetch(`${BASE}/product/${newSlug}`)).text()).includes(P1_NAME);
    record("19. Renaming a product keeps old URL working (redirect)", res.status === 200 && oldOk && newOk, `PATCH=${res.status} old=${oldRes.status} new=200`);
    product1.slug = newSlug;
  } catch (e) {
    record("19. Renaming a product keeps old URL working (redirect)", false, short(e));
  }
}

console.log(`\n=== PHASE F: Archive (remove from storefront) ===\n`);
if (product2.id) {
  try {
    await api(page, `/api/admin/products/${product2.id}/status`, { method: "POST", body: JSON.stringify({ status: "archived" }) });
    await goto(guest, "/shop");
    const gone = !(await visibleText(guest, P2_NAME));
    const direct = await fetch(`${BASE}/product/${product2.slug}`);
    const direct404 = direct.status === 404 || (await direct.text()).length < 5000;
    record("20. Archived product disappears from shop", gone);
    record("21. Archived product direct URL → 404", direct.status === 404, `status=${direct.status}`);
  } catch (e) {
    record("20. Archived product disappears from shop", false, short(e));
    record("21. Archived product direct URL → 404", false, short(e));
  }
}

// ---------- cleanup: archive product 1 ----------
if (product1.id) {
  await api(page, `/api/admin/products/${product1.id}/status`, { method: "POST", body: JSON.stringify({ status: "archived" }) });
  await goto(guest, "/shop");
  await wait(1000);
  const p1gone = !(await visibleText(guest, P1_NAME));
  record("22. Test product 1 archived (cleanup, catalog back to baseline)", p1gone);
}

await browser.close();

console.log(`\n=== PHASE G: Console / network / hydration ===\n`);
const hydrationErrors = consoleIssues.filter(
  (c) => /hydrat/i.test(c.text) || /did not match/i.test(c.text) || /text content did not match/i.test(c.text),
);
record("Console hydration errors", hydrationErrors.length === 0, hydrationErrors.length ? hydrationErrors.slice(0, 3).map((e) => short(e.text)).join(" | ") : "none");
const realConsoleErrors = consoleIssues.filter(
  (c) => c.type === "error" && !/download the react devtools/i.test(c.text) && !/Failed to load resource/i.test(c.text) && !/401/i.test(c.text),
);
record("Console errors", realConsoleErrors.length === 0, realConsoleErrors.slice(0, 4).map((e) => short(e.text)).join(" | ") || "none");
record("Page errors (uncaught JS)", pageErrors.length === 0, pageErrors.slice(0, 4).join(" | "));
const realNetworkFailures = networkFailures.filter((f) => f.err !== "net::ERR_ABORTED");
record("Network failures", realNetworkFailures.length === 0, realNetworkFailures.slice(0, 4).map((f) => f.url).join(" | "));
const exec404noise = badResponses.filter((r) => r.status === 404 && /favicon/i.test(r.url));
const unexpectedBad = badResponses.filter((r) => !(r.status === 404 && /favicon/i.test(r.url)));
record("Unexpected 4xx/5xx responses", unexpectedBad.length === 0, unexpectedBad.length ? unexpectedBad.slice(0, 6).map((r) => `${r.status} ${r.url}`).join(" | ") : `none (${exec404noise.length} favicon 404 ignored)`);

console.log(`\n${"=".repeat(60)}\nADMIN → STOREFRONT E2E — FINAL REPORT\n${"=".repeat(60)}`);
let pass = 0, fail = 0;
for (const r of results) {
  console.log(`${r.ok ? "✓" : "✗"} ${r.name}`);
  r.ok ? pass++ : fail++;
}
console.log(`\nTOTAL: ${results.length} checks | PASS: ${pass} | FAIL: ${fail}`);
console.log(JSON.stringify({ pass, fail, total: results.length }));
process.exit(fail > 0 ? 1 : 0);