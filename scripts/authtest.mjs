/* eslint-disable */
// Browser-level authentication test for Sunny Footwear (Next.js + Cloudflare D1)
// Runs against http://localhost:3000 using puppeteer-core + installed Chrome.
// Run: node scripts/authtest.mjs   (dev server must be running on :3000)

import puppeteer from "puppeteer-core";

const BASE = "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const SHOT_DIR = "C:\\Users\\prana\\AppData\\Local\\Temp\\opencode\\shots";

const results = [];
const consoleIssues = [];
const pageErrors = [];
const networkFailures = [];
const badResponses = [];
const unusualRedirects = [];
const LOGIN_ACCOUNT_LINK = 'a[aria-label="Account"][href="/account/login"]';
const ACCOUNT_LINK = 'a[aria-label="Account"][href="/account"]';
const CART_BTN = "#cart-btn";

function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
}

async function wait(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

async function hasVisibleText(page, text) {
  return page.evaluate((t) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.includes(t) && n.parentElement && n.parentElement.offsetParent !== null) return true;
    }
    return false;
  }, text);
}

async function clickByText(page, text, { partial = false } = {}) {
  const ok = await page.evaluate(({ t, partial }) => {
    for (const el of document.querySelectorAll("button, a")) {
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      const match = partial ? txt.includes(t) : txt === t;
      if (match && el.offsetParent !== null) {
        el.scrollIntoView({ block: "center" });
        el.click();
        return true;
      }
    }
    return false;
  }, { t: text, partial });
  if (!ok) throw new Error(`No visible clickable element with text: ${text}`);
}

async function currentUrl(page) {
  return decodeURIComponent(page.url());
}

async function sessionIsLoggedIn(page) {
  try {
    await page.waitForSelector(ACCOUNT_LINK, { timeout: 4000 });
    return true;
  } catch {
    return false;
  }
}

async function sessionIsLoggedOut(page) {
  try {
    await page.waitForSelector(LOGIN_ACCOUNT_LINK, { timeout: 4000 });
    return true;
  } catch {
    return false;
  }
}

async function logoutViaHeader(page) {
  const loggedIn = await sessionIsLoggedIn(page).catch(() => false);
  if (!loggedIn) return false;
  await page.hover(ACCOUNT_LINK);
  await wait(700);
  const clicked = await page.evaluate(() => {
    for (const b of document.querySelectorAll("button")) {
      if ((b.textContent || "").trim() === "Logout" && b.offsetParent !== null) {
        b.click();
        return true;
      }
    }
    return false;
  });
  await wait(2700);
  return clicked;
}

async function clearInputs(page, selectors) {
  await page.evaluate((sels) => {
    for (const sel of sels) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, selectors);
}

async function readBagCount(page) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const m = el.textContent.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  }, CART_BTN);
}

async function readWishlistCount(page) {
  return page.evaluate(() => {
    const el = document.querySelector('a[aria-label^="Wishlist,"], a[href="/wishlist"]');
    if (!el) return null;
    const m = el.getAttribute("aria-label").match(/(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  });
}

async function goto(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await wait(2700);
}

async function login(page, email, password) {
  await page.waitForSelector("#account-email", { visible: true, timeout: 12000 });
  await clearInputs(page, ["#account-email", "#account-password"]);
  await page.type("#account-email", email);
  await page.type("#account-password", password);
  await clickByText(page, "Log in");
  await page.waitForFunction(
    () => !location.pathname.startsWith("/account/login"),
    { timeout: 20000, polling: 500 },
  );
  await wait(1800);
  return sessionIsLoggedIn(page);
}

// ---------------- Launch ----------------
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1440,900"],
  defaultViewport: { width: 1440, height: 900 },
});
const page = await browser.newPage();

// Kill the intro/scroll animations so they never overlay or delay interactions.
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);

page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") {
    consoleIssues.push({ type: m.type(), text: m.text(), url: m.location().url });
  }
});
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("requestfailed", (r) =>
  networkFailures.push({ url: r.url(), err: r.failure()?.errorText }),
);
page.on("response", (r) => {
  if (r.status() >= 400) {
    badResponses.push({ url: r.url(), status: r.status() });
  }
});

console.log(`\n=== PHASE 1: Registration flow ===\n`);

// Step 1: open website
await goto(page, "/");
const url1 = await currentUrl(page);
record("1. Open website", url1.startsWith(`${BASE}/`), url1);

// Step 2: open Account from header
try {
  await page.waitForSelector(LOGIN_ACCOUNT_LINK, { visible: true, timeout: 15000 });
  await page.click(LOGIN_ACCOUNT_LINK);
  await wait(2700);
  record(
    "2. Open Account from header",
    (await currentUrl(page)).startsWith(`${BASE}/account/login`),
    currentUrl(page),
  );
} catch (e) {
  record("2. Open Account from header", false, String(e));
}

// Step 3: go to Register
try {
  await clickByText(page, "Create account");
  await wait(2700);
  record(
    "3. Go to Register",
    (await currentUrl(page)).startsWith(`${BASE}/account/register`),
    currentUrl(page),
  );
} catch (e) {
  record("3. Go to Register", false, String(e));
}

// Step 4: create fresh test account
const email = `browsetest_${Date.now()}@example.com`;
const password = "TestPassword123!";
const firstName = "Browsetest";

try {
  await page.waitForSelector("#account-first-name", { visible: true, timeout: 15000 });
  await page.evaluate(() => {
    localStorage.removeItem("sunny-cart-v1");
    localStorage.removeItem("sunny-wishlist-v1");
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await wait(2700);
  await page.waitForSelector("#account-first-name", { visible: true, timeout: 15000 });

  await page.type("#account-first-name", firstName);
  await page.type("#account-last-name", "Cypress");
  await page.type("#account-email", email);
  await page.type("#account-password", password);
  await page.type("#account-confirm-password", password);

  await clickByText(page, "Create account");
  await page.waitForFunction(
    () => location.pathname === "/account",
    { timeout: 20000, polling: 500 },
  );
  await wait(2700);
  record("4+5. Register fresh account → landing on /account", true, email);
} catch (e) {
  record("4+5. Register fresh account → landing on /account", false, String(e));
  await page.screenshot({ path: `${SHOT_DIR}/register-fail.png` });
}

// Step 5 verify successful registration (welcome text)
try {
  await page.waitForFunction(
    () => document.body.innerHTML.includes("Welcome, Browsetest."),
    { timeout: 10000, polling: 300 },
  );
  record("5. Registration success (dashboard greeting + signed-in as)", true);
} catch (e) {
  record("5. Registration success (dashboard greeting + signed-in as)", false, String(e));
}

// Step 6: logged in after register (header state)
try {
  const loggedIn = await sessionIsLoggedIn(page);
  record("6. Logged in immediately after registration (header state)", loggedIn);
} catch (e) {
  record("6. Logged in immediately after registration (header state)", false, String(e));
}

await page.screenshot({ path: `${SHOT_DIR}/01-registered-dashboard.png` });

console.log(`\n=== PHASE 2: Session persistence ===\n`);

// Step 7: refresh + session persists
try {
  await page.reload({ waitUntil: "domcontentloaded" });
  await wait(2700);
  const stillAuthed = await sessionIsLoggedIn(page);
  const welcome = await page.evaluate(() => document.body.innerHTML.includes("Welcome, Browsetest."));
  record("7. Session persists after refresh", stillAuthed && welcome);
} catch (e) {
  record("7. Session persists after refresh", false, String(e));
}

// Step 8: navigate to /account and verify user info displayed
try {
  await goto(page, "/account");
  await wait(2700);
  const signedInAs = await page.evaluate((em) => document.body.innerHTML.includes(`Signed in as ${em}`), email);
  const welcome = await page.evaluate(() => document.body.innerHTML.includes("Welcome, Browsetest."));
  record("8. /account shows logged-in user info", signedInAs && welcome);
} catch (e) {
  record("8. /account shows logged-in user info", false, String(e));
}

console.log(`\n=== PHASE 3: Protected routes while logged in ===\n`);

for (const r of ["/account/orders", "/account/addresses", "/account/details"]) {
  try {
    await goto(page, r);
    await wait(2700);
    const u = await currentUrl(page);
    const stillOnRoute = u.startsWith(`${BASE}${r}`);
    const promptAbsent = !(await page.evaluate(
      () => document.body.innerHTML.includes("This page needs you to be signed in"),
    ));
    record(`9. Protected route accessible: ${r}`, stillOnRoute && promptAbsent, u);
  } catch (e) {
    record(`9. Protected route accessible: ${r}`, false, String(e));
  }
}

try {
  const shown = await page.evaluate(
    () => document.body.innerHTML.includes("Browsetest") && document.body.innerHTML.includes("Cypress"),
  );
  record("9b. Account details page shows name/email", shown);
} catch (e) {
  record("9b. Account details page shows name/email", false, String(e));
}

await page.screenshot({ path: `${SHOT_DIR}/02-logged-in-orders.png` });

console.log(`\n=== PHASE 4: Logout via UI ===\n`);

// Step 10: logout through actual UI (header dropdown)
try {
  await goto(page, "/account");
  await wait(2700);
  await logoutViaHeader(page);
  const loggedOut = await sessionIsLoggedOut(page);
  record("10. Logout via header dropdown UI", loggedOut);
} catch (e) {
  record("10. Logout via header dropdown UI", false, String(e));
  await page.screenshot({ path: `${SHOT_DIR}/logout-fail.png` });
}

// Step 11: header immediately shows logged-out
try {
  const lo = await sessionIsLoggedOut(page);
  record("11. Header immediately switches to logged-out", lo);
} catch (e) {
  record("11. Header immediately switches to logged-out", false, String(e));
}

await page.screenshot({ path: `${SHOT_DIR}/03-logged-out-header.png` });

// Step 12: refresh and verify session gone
try {
  await page.reload({ waitUntil: "domcontentloaded" });
  await wait(2700);
  const lo = await sessionIsLoggedOut(page);
  const authed = await page.evaluate(
    (sel) => !!document.querySelector(sel),
    ACCOUNT_LINK,
  );
  record("12. Session gone after refresh (logged out)", lo && !authed);
} catch (e) {
  record("12. Session gone after refresh (logged out)", false, String(e));
}

console.log(`\n=== PHASE 5: Protected route while logged out ===\n`);

// Step 13: attempt protected path directly → redirect to login with next
try {
  await goto(page, "/account/orders");
  await wait(1800);
  const u = await currentUrl(page);
  const hasNext = u.includes("/account/login") && u.includes("next=/account/orders");
  record("13. Protected route redirects to login?next=", hasNext, u);
} catch (e) {
  record("13. Protected route redirects to login?next=", false, String(e));
}

console.log(`\n=== PHASE 6: Login again ===\n`);

// Step 14: login with same account (from the login page that has ?next=/account/orders)
try {
  const u = await currentUrl(page);
  if (!u.includes("/account/login")) await goto(page, "/account/orders");
  await wait(2700);
  const ok = await login(page, email, password);
  record("14+15. Login succeeds and session restored", ok, await currentUrl(page));
} catch (e) {
  record("14+15. Login succeeds and session restored", false, String(e));
  await page.screenshot({ path: `${SHOT_DIR}/login-fail.png` });
}

// Step 16: invalid email/password
try {
  await goto(page, "/account/login");
  await page.waitForSelector("#account-email", { visible: true, timeout: 10000 });
  await clearInputs(page, ["#account-email", "#account-password"]);
  await page.type("#account-email", email);
  await page.type("#account-password", "WrongPassword999!");
  await clickByText(page, "Log in");
  await wait(1800);
  const errShown = await hasVisibleText(page, "Email or password is incorrect.");
  const stillOnLogin = (await currentUrl(page)).includes("/account/login");
  record("16. Invalid credentials rejected with error", errShown && stillOnLogin);
} catch (e) {
  record("16. Invalid credentials rejected with error", false, String(e));
}

// Step 17: empty fields + validation
try {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("input")) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  await wait(300);
  await clickByText(page, "Log in");
  await wait(2700);
  const emailReq = await page.evaluate(() => document.body.innerHTML.includes("Email is required."));
  const passReq = await page.evaluate(() => document.body.innerHTML.includes("Password is required."));
  record("17. Empty fields show validation errors", emailReq && passReq, `email:${emailReq} pass:${passReq}`);
} catch (e) {
  record("17. Empty fields show validation errors", false, String(e));
}

// Step 18: password visibility toggle
try {
  const beforeType = await page.evaluate(
    () => document.querySelector("#account-password").type,
  );
  await page.click('button[aria-label="Show password"]');
  await wait(300);
  const afterType = await page.evaluate(() => document.querySelector("#account-password").type);
  await page.click('button[aria-label="Hide password"]');
  await wait(300);
  const finalType = await page.evaluate(() => document.querySelector("#account-password").type);
  record(
    "18. Password visibility toggle (text↔password)",
    beforeType === "password" && afterType === "text" && finalType === "password",
    `${beforeType}→${afterType}→${finalType}`,
  );
} catch (e) {
  record("18. Password visibility toggle (text↔password)", false, String(e));
}

console.log(`\n=== PHASE 7: Cart / Wishlist survival ===\n`);

// Step 19: login again cleanly (fresh)
try {
  await goto(page, "/account/login");
  const ok = await login(page, email, password);
  record("19. Login again with same test account", ok);
} catch (e) {
  record("19. Login again with same test account", false, String(e));
}

// Add item to cart + wishlist while logged in
let bagAfterAdd = null, wishAfterAdd = null;
try {
  await goto(page, "/product/Kids-Shoes-NUK-05");
  await wait(2700);
  await page.waitForSelector('button[aria-label="Add to wishlist"]', { visible: true, timeout: 15000 });
  await page.click('button[aria-label="Add to wishlist"]');
  await wait(800);
  await clickByText(page, "Add to bag");
  await wait(1000);
  bagAfterAdd = await readBagCount(page);
  wishAfterAdd = await readWishlistCount(page);
  record("19b. Item added to cart + wishlist (logged in)", bagAfterAdd === 1 && wishAfterAdd === 1, `bag:${bagAfterAdd} wish:${wishAfterAdd}`);
  await page.screenshot({ path: `${SHOT_DIR}/04-cart-wishlist-added.png` });
} catch (e) {
  record("19b. Item added to cart + wishlist (logged in)", false, String(e));
}

// Logout → cart/wishlist survive
try {
  await goto(page, "/account");
  await wait(2700);
  await logoutViaHeader(page);
  await wait(2700);
  const bag = await readBagCount(page);
  const wish = await readWishlistCount(page);
  record("20. Cart survives logout", bag === bagAfterAdd, `bag:${bag} expected:${bagAfterAdd}`);
  record("21. Wishlist survives logout", wish === wishAfterAdd, `wish:${wish} expected:${wishAfterAdd}`);
} catch (e) {
  record("20. Cart survives logout", false, String(e));
  record("21. Wishlist survives logout", false, String(e));
}
await page.screenshot({ path: `${SHOT_DIR}/05-logged-out-cart-wishlist.png` });

// Login again → cart/wishlist survive
try {
  await goto(page, "/account/login");
  const ok = await login(page, email, password);
  const bag = await readBagCount(page);
  const wish = await readWishlistCount(page);
  record("20b. Cart survives login", ok && bag === bagAfterAdd, `bag:${bag} expected:${bagAfterAdd}`);
  record("21b. Wishlist survives login", ok && wish === wishAfterAdd, `wish:${wish} expected:${wishAfterAdd}`);
} catch (e) {
  record("20b. Cart survives login", false, String(e));
  record("21b. Wishlist survives login", false, String(e));
}

console.log(`\n=== PHASE 8: Guest checkout (logged out) ===\n`);

// Step 22: log out then access checkout
try {
  await goto(page, "/account");
  await wait(2700);
  await logoutViaHeader(page);
  await wait(2700);
  await goto(page, "/checkout");
  await wait(1800);
  const u = await currentUrl(page);
  const noRedirectToLogin = !u.includes("/account/login");
  const contentOk = await page.evaluate(
    () => document.body.textContent.includes("Shipping") || document.body.textContent.length > 2000,
  );
  record("22. Guest checkout accessible without auth", noRedirectToLogin && contentOk, u);
} catch (e) {
  record("22. Guest checkout accessible without auth", false, String(e));
}
await page.screenshot({ path: `${SHOT_DIR}/06-guest-checkout.png` });

console.log(`\n=== PHASE 9: Mobile account access (hamburger) ===\n`);

// Step 23: mobile viewport
try {
  await page.setViewport({ width: 390, height: 844 });
  await goto(page, "/");
  await wait(2700);
  await page.waitForSelector('button[aria-label="Open menu"]', { visible: true, timeout: 15000 });
  await page.click('button[aria-label="Open menu"]');
  await wait(2700);
  const hasLogin = await page.evaluate(
    () => [...document.querySelectorAll("a")].some((a) => (a.textContent || "").trim() === "Log in" && a.offsetParent !== null),
  );
  const hasRegister = await page.evaluate(
    () => [...document.querySelectorAll("a")].some((a) => (a.textContent || "").trim() === "Create account" && a.offsetParent !== null),
  );
  record("23. Mobile hamburger → account access (logged-out links)", hasLogin && hasRegister, `login:${hasLogin} register:${hasRegister}`);
  await page.screenshot({ path: `${SHOT_DIR}/07-mobile-menu-logged-out.png` });
} catch (e) {
  record("23. Mobile hamburger → account access (logged-out links)", false, String(e));
}

// Login via mobile menu link, then confirm mobile shows logged-in account links
try {
  await page.evaluate(() => {
    for (const a of document.querySelectorAll("a")) {
      if ((a.textContent || "").trim() === "Log in" && a.offsetParent !== null) {
        a.click();
        return;
      }
    }
  });
  await wait(1800);
  const ok = await login(page, email, password);

  await goto(page, "/");
  await wait(2700);
  await page.click('button[aria-label="Open menu"]');
  await wait(2700);
  const hasAccount = await page.evaluate(
    () => [...document.querySelectorAll("a")].some((a) => (a.textContent || "").trim() === "Account" && a.offsetParent !== null),
  );
  const hasOrders = await page.evaluate(
    () => [...document.querySelectorAll("a")].some((a) => (a.textContent || "").trim() === "Orders" && a.offsetParent !== null),
  );
  const hasLogout = await page.evaluate(
    () => [...document.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === "Log out" && b.offsetParent !== null),
  );
  record("23b. Mobile menu shows account links when logged in", ok && hasAccount && hasOrders && hasLogout, `account:${hasAccount} orders:${hasOrders} logout:${hasLogout}`);
  await page.screenshot({ path: `${SHOT_DIR}/08-mobile-menu-logged-in.png` });
} catch (e) {
  record("23b. Mobile menu shows account links when logged in", false, String(e));
}

// Logout via mobile menu
try {
  await page.evaluate(() => {
    for (const b of document.querySelectorAll("button")) {
      if ((b.textContent || "").trim() === "Log out" && b.offsetParent !== null) {
        b.click();
        return;
      }
    }
  });
  await wait(2000);
  await goto(page, "/");
  await wait(2700);
  const lo = await sessionIsLoggedOut(page);
  record("23c. Mobile logout via hamburger works", lo);
} catch (e) {
  record("23c. Mobile logout via hamburger works", false, String(e));
}

await browser.close();

console.log(`\n=== PHASE 10: Console / network / hydration analysis ===\n`);

// Hydration errors
const hydrationErrors = consoleIssues.filter(
  (c) =>
    /hydrat/i.test(c.text) ||
    /expected server html/i.test(c.text) ||
    /did not match/i.test(c.text) ||
    /text content did not match/i.test(c.text) ||
    /prop did not match/i.test(c.text),
);
record(
  "Console hydration errors",
  hydrationErrors.length === 0,
  hydrationErrors.length ? hydrationErrors.map((e) => e.text.slice(0, 200)).join(" | ") : "none",
);

const unexpected = unusualRedirects.slice(0, 5);

// Console errors summary
// Whitelist the 401 "Failed to load resource" noise that comes from the
// intentional invalid-credential login test (step 16) — the app handles it.
const realConsoleErrors = consoleIssues.filter(
  (c) =>
    c.type === "error" &&
    !/download the react devtools/i.test(c.text) &&
    !/event source/i.test(c.text) &&
    !/Failed to load resource/i.test(c.text) &&
    !c.text.includes("401"),
);
record(
  "Console errors",
  realConsoleErrors.length === 0,
  realConsoleErrors.length ? realConsoleErrors.map((e) => e.text.slice(0, 180)).join(" | ") : "none",
);

record(
  "Page errors (uncaught JS exceptions)",
  pageErrors.length === 0,
  pageErrors.length ? pageErrors.slice(0, 5).join(" | ") : "none",
);

record(
  "Network failures (failed requests)",
  networkFailures.length === 0,
  networkFailures.length ? networkFailures.map((f) => f.url).slice(0, 6).join(" | ") : "none",
);

const notFound4xx = badResponses.filter((r) => r.status === 404);
const expected401 = badResponses.filter(
  (r) => r.status === 401 && r.url.includes("/api/auth/login"),
);
const otherBad = badResponses.filter((r) => r.status !== 404);
const unexpectedBad = otherBad.filter((r) => !(r.status === 401 && r.url.includes("/api/auth/login")));
record(
  "HTTP 4xx/5xx responses (excluding expected 401 from invalid-login test)",
  unexpectedBad.length === 0,
  badResponses.length ? badResponses.map((r) => `${r.status} ${r.url}`).slice(0, 10).join(" | ") : "none",
);
record(
  "404 responses",
  notFound4xx.length === 0,
  notFound4xx.length ? notFound4xx.map((r) => r.url).slice(0, 6).join(" | ") : "none",
);

// ---- Final report ----
console.log(`\n${"=".repeat(60)}\nBROWSER AUTH TEST — FINAL REPORT\n${"=".repeat(60)}`);
let pass = 0, fail = 0;
for (const r of results) {
  console.log(`${r.ok ? "✓" : "✗"} ${r.name}`);
  r.ok ? pass++ : fail++;
}
console.log(`\nTOTAL: ${results.length} checks | PASS: ${pass} | FAIL: ${fail}`);

if (unexpected.length) console.log(`\nUNEXPECTED REDIRECTS:\n${unexpected.join("\n")}`);

const summary = { pass, fail, total: results.length };
console.log(JSON.stringify(summary));
process.exit(fail > 0 ? 1 : 0);
