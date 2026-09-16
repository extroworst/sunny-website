/* Focused admin-portal QA: overflow + drawer + dialogs + filters at mobile widths.
 * Runs against the OpenNext preview worker (http://127.0.0.1:8787) with local D1.
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:8787";
const WIDTHS = [320, 375, 390, 430];
const ADMIN_EMAIL = "admin@sunnyfootwear.demo";
const ADMIN_PASS = "SunnyAdmin123!";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const PATHS = [
  "/admin/login",
  "/admin",
  "/admin/products",
  "/admin/products/new",
  "/admin/inventory",
  "/admin/orders",
  "/admin/customers",
  "/admin/discounts",
  "/admin/categories",
  "/admin/settings",
  "/admin/security",
  "/admin/api-keys",
  "/admin/audit",
  "/admin/analytics",
  "/admin/merch/new-arrivals",
  "/admin/merch/bestsellers",
  "/admin/merch/priority",
];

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

// Login via API inside page context so the session cookie is stored.
await page.goto(`${BASE}/admin/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
const loginRes = await page.evaluate(async ({ email, password }) => {
  const res = await fetch("/api/admin/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return { status: res.status, body: await res.text() };
}, { email: ADMIN_EMAIL, password: ADMIN_PASS });
check("admin login", loginRes.status === 200, `status=${loginRes.status}`);

// Resolve one real product id + order id for detail-page QA.
const ids = await page.evaluate(async () => {
  const p = await (await fetch("/api/admin/products", { headers: { "x-admin-request": "1" } })).json().catch(() => ({}));
  const o = await (await fetch("/api/admin/orders", { headers: { "x-admin-request": "1" } })).json().catch(() => ({}));
  return {
    productId: p.products?.[0]?.id ?? null,
    orderId: o.orders?.[0]?.order_id ?? null,
    productCount: p.products?.length ?? 0,
  };
});
console.log(`INFO | local catalog: ${ids.productCount} products, order sample: ${ids.orderId ?? "none"}`);
const detailPaths = [
  ...(ids.productId ? [`/admin/products/${ids.productId}`] : []),
  ...(ids.orderId ? [`/admin/orders/${ids.orderId}`] : []),
];

// 1) Overflow sweep.
for (const w of WIDTHS) {
  await page.setViewport({ width: w, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  for (const path of [...PATHS, ...detailPaths]) {
    const errors = [];
    page.removeAllListeners("pageerror");
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await wait(1800);
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      return {
        clientWidth: de.clientWidth,
        scrollWidth: Math.max(de.scrollWidth, document.body.scrollWidth),
        loginRedirect: document.body.textContent.includes("Admin email") && !location.pathname.includes("login") ? false : null,
      };
    });
    const delta = m.scrollWidth - m.clientWidth;
    check(`overflow ${w}px ${path}`, delta <= 1, `delta=${delta}`);
    if (errors.length) check(`no page errors ${w}px ${path}`, false, errors[0]);
  }
}

// 2) Interactions at 390px.
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });

// Drawer: open via hamburger, nav visible, sign-out visible, close via X.
await page.goto(`${BASE}/admin`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1500);
const menuBtn = await page.$('button[aria-label="Open menu"]');
check("drawer hamburger present (mobile)", Boolean(menuBtn));
if (menuBtn) {
  await menuBtn.click();
  await wait(600);
  const drawer = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"][aria-label="Admin menu"]');
    if (!d) return null;
    const txt = d.textContent || "";
    return {
      groups: ["Catalog", "Merchandising", "Inventory", "Sales", "System"].filter((g) => txt.includes(g)),
      hasSignOut: txt.includes("Sign out"),
      hasOrders: txt.includes("Orders"),
    };
  });
  check("drawer opens with grouped nav", Boolean(drawer), drawer ? `groups=${drawer.groups.join(",")}` : "no dialog");
  check("drawer has sign-out + orders link", Boolean(drawer?.hasSignOut && drawer?.hasOrders));
  // Body scroll lock?
  const locked = await page.evaluate(() => document.body.style.overflow === "hidden");
  check("drawer locks background scroll", locked);
  const closeBtn = await page.$('[role="dialog"][aria-label="Admin menu"] button[aria-label="Close menu"]');
  if (closeBtn) { await closeBtn.click(); await wait(500); }
  const closed = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"][aria-label="Admin menu"]');
    if (!d) return true;
    const r = d.getBoundingClientRect();
    return r.x + r.width <= 0; // translated off-screen
  });
  check("drawer closes", closed);
}

// Products: filters panel toggles, result count present, mobile cards rendered.
await page.goto(`${BASE}/admin/products`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1800);
const prodUi = await page.evaluate(() => {
  const txt = document.body.textContent || "";
  const filtersBtn = [...document.querySelectorAll("button")].find((b) => (b.textContent || "").includes("Filters"));
  return { hasFiltersBtn: Boolean(filtersBtn), hasCount: /of \d+ shown/.test(txt), hasAdd: txt.includes("Add Product") };
});
check("products filters/count/add-product", prodUi.hasFiltersBtn && prodUi.hasCount && prodUi.hasAdd, JSON.stringify(prodUi));
if (prodUi.hasFiltersBtn) {
  await page.evaluate(() => {
    [...document.querySelectorAll("button")].find((b) => (b.textContent || "").includes("Filters")).click();
  });
  await wait(500);
  const panel = await page.evaluate(() => {
    const txt = document.body.textContent || "";
    return txt.includes("All genders") && txt.includes("All stock levels") && txt.includes("Clear filters");
  });
  check("products filter panel (gender/stock/clear)", panel);
}

// Inventory: adjust dialog opens with viewport-fit sheet.
await page.goto(`${BASE}/admin/inventory`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1800);
const invBtn = await page.$('button[title="Adjust stock"]');
check("inventory adjust button present", Boolean(invBtn));
if (invBtn) {
  await invBtn.click();
  await wait(600);
  const dlg = await page.evaluate(() => {
    const d = document.querySelector('[role="dialog"][aria-label="Adjust stock"]');
    if (!d) return null;
    const r = d.getBoundingClientRect();
    return { fits: r.width <= window.innerWidth + 1, hasReason: (d.textContent || "").includes("Reason") };
  });
  check("inventory adjust dialog fits viewport", Boolean(dlg?.fits && dlg?.hasReason), JSON.stringify(dlg));
  await page.keyboard.press("Escape");
  await wait(400);
}

// Discounts: modal opens, single-column on mobile.
await page.goto(`${BASE}/admin/discounts`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1500);
const newDisc = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").includes("New discount"));
  if (b) b.click();
  return Boolean(b);
});
await wait(500);
const discDlg = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"][aria-label="New discount"]')));
check("discounts modal opens", newDisc && discDlg);
await page.keyboard.press("Escape");
await wait(300);

// Product editor: sections + sticky save bar on mobile.
const editPath = ids.productId ? `/admin/products/${ids.productId}` : "/admin/products/new";
await page.goto(`${BASE}${editPath}`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1800);
const editor = await page.evaluate(() => {
  const txt = document.body.textContent || "";
  const sections = ["Basic info", "Pricing", "Media", "Variants", "Inventory", "SEO", "Publish"].filter((s) => txt.includes(s));
  const sticky = [...document.querySelectorAll("div")].some((d) => d.className.includes("sticky") && d.textContent.includes("Save"));
  return { sections, sticky };
});
check("editor sections (7 expected)", editor.sections.length === 7, editor.sections.join(","));
check("editor sticky mobile save bar", editor.sticky);

// Touch targets: buttons/inputs/selects must be >=40px. Checkbox inputs are
// measured by their wrapping label hit-area; inline text links are exempt
// (WCAG 2.5.8 inline exception).
await page.goto(`${BASE}/admin/products`, { waitUntil: "domcontentloaded", timeout: 60000 });
await wait(1500);
const targets = await page.evaluate(() => {
  const els = [...document.querySelectorAll("main button, main input, main select")].filter((el) => el.offsetParent !== null);
  const small = [];
  for (const el of els) {
    const mine = el.getBoundingClientRect();
    let h = mine.height;
    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      const label = el.closest("label");
      if (label) h = Math.max(h, label.getBoundingClientRect().height);
    }
    if (h < 40) small.push(`${el.tagName}[${(el.getAttribute("aria-label") || el.getAttribute("title") || (el.textContent || "").trim().slice(0, 20))}]@${Math.round(h)}px`);
  }
  return { total: els.length, small };
});
check("touch targets >=40px", targets.small.length === 0, `${targets.small.length}/${targets.total} under 40px${targets.small.length ? " " + targets.small.slice(0, 5).join("; ") : ""}`);

await browser.close();
console.log(failures === 0 ? "ALL ADMIN QA CHECKS PASSED" : `${failures} CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
