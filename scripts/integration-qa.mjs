/* Admin→storefront integration + inventory + keys + audit + auth security.
 * Runs against the OpenNext preview worker (http://127.0.0.1:8787) with local D1.
 * Uses direct API calls with the dev admin session (same server-authorized paths
 * the UI uses). Cleans up by archiving the test product.
 */
const BASE = "http://127.0.0.1:8787";
const ADMIN_EMAIL = "admin@sunnyfootwear.demo";
const ADMIN_PASS = "SunnyAdmin123!";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} | ${name}${detail ? " | " + detail : ""}`);
  if (!ok) failures++;
}

let cookie = "";
async function adminApi(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { "content-type": "application/json", "x-admin-request": "1", cookie, ...(opts.headers || {}) },
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* non-json */ }
  const setC = res.headers.get("set-cookie");
  if (setC) cookie = setC.split(";")[0];
  return { status: res.status, json, text: text.slice(0, 300) };
}
async function pub(path) {
  const res = await fetch(`${BASE}${path}`);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, json, text };
}

// 0) Admin login.
const login = await adminApi("/api/admin/auth/login", {
  method: "POST", body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }),
});
check("admin login", login.status === 200 && login.json?.ok, `status=${login.status}`);
const badLogin = await adminApi("/api/admin/auth/login", {
  method: "POST", body: JSON.stringify({ email: ADMIN_EMAIL, password: "wrong-password-xyz" }),
});
check("admin wrong password rejected", badLogin.status === 401, `status=${badLogin.status}`);

// 1) Create draft product (unique stamp).
const stamp = Date.now().toString(36).slice(-6).toUpperCase();
const PNAME = `Qa Slider ${stamp}`;
const create = await adminApi("/api/admin/products", {
  method: "POST",
  body: JSON.stringify({
    name: PNAME, slug: "", shortDescription: "QA test product", description: "Created by integration QA.",
    type: "Sliders", gender: "Men", price: 799, mrp: 999, colors: ["Black"],
    status: "draft", featured: false, isNew: true, bestseller: false, priority: 0,
    variants: [{ size: "8", color: "Black", sku: `QATEST-${stamp}-8`, price: 799, compareAtPrice: 999, stock: 10, lowStockThreshold: 5, status: "active" }],
    images: [],
  }),
});
check("admin creates draft product", create.status === 201 && Boolean(create.json?.id), `status=${create.status} ${create.text}`);
const PID = create.json?.id;
const SLUG = create.json?.slug;
check("slug generated", Boolean(SLUG), SLUG);

// Draft must NOT appear publicly.
const preSearch = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
check("draft hidden from storefront search", !(preSearch.json?.products ?? []).some((p) => p.slug === SLUG), `${preSearch.json?.products?.length ?? 0} results`);

// Attach an existing public image URL (R2 uploads deferred) so publish validation passes.
const IMG = "/products/163/163_20251209223721_4660_product_img.webp";
const withImg = await adminApi(`/api/admin/products/${PID}`, {
  method: "PATCH",
  body: JSON.stringify({
    name: PNAME, slug: SLUG, shortDescription: "QA test product", description: "Created by integration QA.",
    type: "Sliders", gender: "Men", price: 799, mrp: 999, colors: ["Black"],
    status: "draft", featured: false, isNew: true, bestseller: false, priority: 0,
    variants: [{ size: "8", color: "Black", sku: `QATEST-${stamp}-8`, price: 799, compareAtPrice: 999, stock: 10, lowStockThreshold: 5, status: "active" }],
    images: [{ url: IMG, role: "gallery", sort: 0, isPrimary: true, alt: "QA" }],
  }),
});
check("image reference attachable without R2", withImg.status === 200, `status=${withImg.status} ${withImg.text}`);

// 2) Publish → appears publicly.
if (PID) {
  const pub1 = await adminApi(`/api/admin/products/${PID}/status`, { method: "POST", body: JSON.stringify({ status: "active" }) });
  check("admin publishes product", pub1.status === 200, `status=${pub1.status} ${pub1.text}`);
  const postSearch = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
  const found = (postSearch.json?.products ?? []).find((p) => p.slug === SLUG);
  check("published product in storefront search", Boolean(found), found ? `price=${found.price}` : "missing");
  const page = await pub(`/product/${SLUG}`);
  check("published product page renders", page.status === 200 && page.text.includes(PNAME), `status=${page.status}`);

  // 3) Edit name + price → reflects.
  const edit = await adminApi(`/api/admin/products/${PID}`, {
    method: "PATCH",
    body: JSON.stringify({
      name: `${PNAME} V2`, slug: SLUG, shortDescription: "QA test product", description: "Updated.",
      type: "Sliders", gender: "Men", price: 899, mrp: 1099, colors: ["Black"],
      status: "active", featured: false, isNew: true, bestseller: true, priority: 0,
      variants: [{ size: "8", color: "Black", sku: `QATEST-${stamp}-8`, price: 899, compareAtPrice: 1099, stock: 10, lowStockThreshold: 5, status: "active" }],
      images: [{ url: IMG, role: "gallery", sort: 0, isPrimary: true, alt: "QA" }],
    }),
  });
  check("admin edits product", edit.status === 200, `status=${edit.status} ${edit.text}`);
  const afterEdit = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
  const edited = (afterEdit.json?.products ?? []).find((p) => p.slug === SLUG);
  check("edit reflected publicly", Boolean(edited) && edited.price === 899, edited ? `price=${edited.price} name=${edited.name}` : "missing");

  // Variant id for inventory ops.
  const detail = await adminApi(`/api/admin/products/${PID}`);
  const VID = detail.json?.variants?.[0]?.id;
  check("variant id resolvable", Boolean(VID));

  // 4) Inventory: 10 → 5 → low state; → 0 → out of stock, cannot buy.
  if (VID) {
    const adj1 = await adminApi("/api/admin/inventory", { method: "POST", body: JSON.stringify({ variantId: VID, change: -5, reason: "qa sale" }) });
    check("inventory 10→5", adj1.status === 200, `status=${adj1.status} ${adj1.text}`);
    const inv = await adminApi(`/api/admin/inventory?q=${stamp.toLowerCase()}`);
    const row = (inv.json?.inventory ?? []).find((r) => r.variant_id === VID);
    check("stock reads 5", row?.stock === 5, `stock=${row?.stock} threshold=${row?.low_stock_threshold}`);
    check("low-stock state flagged", row?.stock === 5 && row?.stock <= row?.low_stock_threshold, `5<=${row?.low_stock_threshold}`);
    const noReason = await adminApi("/api/admin/inventory", { method: "POST", body: JSON.stringify({ variantId: VID, change: -1, reason: "" }) });
    check("adjustment without reason rejected", noReason.status !== 200, `status=${noReason.status}`);
    const neg = await adminApi("/api/admin/inventory", { method: "POST", body: JSON.stringify({ variantId: VID, change: -99, reason: "qa overdraw" }) });
    const inv2 = await adminApi(`/api/admin/inventory?q=${stamp.toLowerCase()}`);
    const row2 = (inv2.json?.inventory ?? []).find((r) => r.variant_id === VID);
    check("no negative stock", row2?.stock === 0, `stock=${row2?.stock} status=${neg.status}`);
    const prodPage = await pub(`/product/${SLUG}`);
    check("zero-stock product page shows sold out", prodPage.text.includes("Sold out"), `status=${prodPage.status}`);
    const searchZero = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
    const zrow = (searchZero.json?.products ?? []).find((p) => p.slug === SLUG);
    check("zero-stock gated via stockBySize", Boolean(zrow) && zrow.stockBySize?.["8"] === 0, `stockBySize=${JSON.stringify(zrow?.stockBySize)}`);
    // Movement history recorded.
    const moves = await adminApi("/api/admin/inventory", { method: "PATCH", body: JSON.stringify({ variantId: VID }) });
    check("movement history recorded", (moves.json?.movements ?? []).length >= 2, `${moves.json?.movements?.length ?? 0} entries`);
  }

  // 5) Merch flags → storefront.
  const merch = await adminApi(`/api/admin/products/${PID}/merch`, { method: "PATCH", body: JSON.stringify({ isNew: true, bestseller: true, featured: true }) });
  check("merch flags set", merch.status === 200, `status=${merch.status}`);
  const merchSearch = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
  const mrow = (merchSearch.json?.products ?? []).find((p) => p.slug === SLUG);
  check("merch reflected publicly", Boolean(mrow) && mrow.isNew === true && mrow.bestseller === true, JSON.stringify({ isNew: mrow?.isNew, bestseller: mrow?.bestseller, badge: mrow?.badge }));

  // 6) Archive → disappears from shop/search.
  const arch = await adminApi(`/api/admin/products/${PID}/status`, { method: "POST", body: JSON.stringify({ status: "archived" }) });
  check("admin archives product", arch.status === 200, `status=${arch.status}`);
  const archSearch = await pub(`/api/catalog/search?q=${stamp.toLowerCase()}&limit=10`);
  check("archived hidden from search", !(archSearch.json?.products ?? []).some((p) => p.slug === SLUG), `${archSearch.json?.products?.length ?? 0} results`);
}

// 7) Categories CRUD.
const catCreate = await adminApi("/api/admin/categories", { method: "POST", body: JSON.stringify({ name: `Qa Cat ${stamp}`, gender: "Men" }) });
check("category created", catCreate.status === 200 || catCreate.status === 201, `status=${catCreate.status} ${catCreate.text}`);

// 8) Discounts CRUD.
const discCreate = await adminApi("/api/admin/discounts", {
  method: "POST", body: JSON.stringify({ code: `QA${stamp}`, type: "percent", value: 10, active: true, startsAt: null, endsAt: null, minOrder: null, usageLimit: 5 }),
});
check("discount created", discCreate.status === 200 || discCreate.status === 201, `status=${discCreate.status} ${discCreate.text}`);
const discId = discCreate.json?.discount?.id ?? discCreate.json?.id;
if (discId) {
  const discDel = await adminApi(`/api/admin/discounts/${discId}`, { method: "DELETE" });
  check("discount deleted", discDel.status === 200, `status=${discDel.status}`);
}

// 9) API keys: create → hashed (prefix only listed) → rotate → revoke → rejected.
const keyCreate = await adminApi("/api/admin/api-keys", {
  method: "POST", body: JSON.stringify({ name: `qa-key-${stamp}`, description: "qa", scopes: ["products:read"], expiresAt: null }),
});
const secret = keyCreate.json?.secret;
check("api key created (secret shown once)", (keyCreate.status === 200 || keyCreate.status === 201) && typeof secret === "string" && secret.startsWith("sk_live_"), `status=${keyCreate.status}`);
const keyList = await adminApi("/api/admin/api-keys");
const listed = (keyList.json?.keys ?? []).find((k) => k.name === `qa-key-${stamp}`);
check("stored key is hashed (prefix only)", Boolean(listed) && !JSON.stringify(listed).includes(secret ?? "___"), `prefix=${listed?.key_prefix}`);
const KEYID = listed?.id;
if (KEYID && secret) {
  const scoped = await fetch(`${BASE}/api/admin/products`, { headers: { authorization: `Bearer ${secret}` } });
  // P1 KNOWN ISSUE: verifyApiKey is never called by any route — machine keys
  // cannot authenticate anywhere yet. Record current behavior.
  check("api key authenticates scoped request [P1: currently unwired]", scoped.status === 200, `status=${scoped.status} (expected 401 until wired)`);
  const rotate = await adminApi(`/api/admin/api-keys/${KEYID}`, { method: "PATCH", body: JSON.stringify({ scopes: ["products:read"] }) });
  const newSecret = rotate.json?.secret;
  check("api key rotated (new secret)", rotate.status === 200 && typeof newSecret === "string" && newSecret !== secret, `status=${rotate.status}`);
  const oldTry = await fetch(`${BASE}/api/admin/products`, { headers: { authorization: `Bearer ${secret}` } });
  check("old secret rejected after rotation", oldTry.status === 401, `status=${oldTry.status}`);
  const revoke = await adminApi(`/api/admin/api-keys/${KEYID}`, { method: "DELETE" });
  check("api key revoked", revoke.status === 200, `status=${revoke.status}`);
  const afterRevoke = await fetch(`${BASE}/api/admin/products`, { headers: { authorization: `Bearer ${newSecret}` } });
  check("revoked secret rejected", afterRevoke.status === 401, `status=${afterRevoke.status}`);
}

// 10) Audit log captured admin actions.
const audit = await adminApi("/api/admin/audit-logs?q=qa");
const actions = (audit.json?.logs ?? []).map((l) => l.action);
check("audit log records actions", actions.includes("product.created") && actions.length > 0, actions.slice(0, 6).join(","));

// 11) Auth security: customer cannot touch admin APIs; unauthenticated blocked.
const custEmail = `cust.${Date.now().toString(36)}@example.com`;
const custReg = await fetch(`${BASE}/api/auth/register`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ firstName: "Cust", lastName: "Omer", email: custEmail, password: "CustPass123!" }),
});
const custCookie = (custReg.headers.get("set-cookie") || "").split(";")[0];
const custAdmin = await fetch(`${BASE}/api/admin/products`, { headers: { cookie: custCookie, "x-admin-request": "1" } });
check("customer blocked from admin API", custAdmin.status === 401, `status=${custAdmin.status}`);
const noAuth = await fetch(`${BASE}/api/admin/products`);
check("unauthenticated admin API blocked", noAuth.status === 401, `status=${noAuth.status}`);
const noAuthMut = await fetch(`${BASE}/api/admin/products`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
check("unauthenticated admin mutation blocked", noAuthMut.status === 401, `status=${noAuthMut.status}`);
const custAdminPage = await fetch(`${BASE}/admin`, { headers: { cookie: custCookie }, redirect: "manual" });
check("customer blocked from admin pages", [302, 307, 303].includes(custAdminPage.status), `status=${custAdminPage.status}`);

// 12) Secrets not leaked: login response + admin page HTML must not contain secret material.
const adminPage = await (await fetch(`${BASE}/admin`, { headers: { cookie } })).text();
const loginText = JSON.stringify(login.json);
const envVars = await fetch(`${BASE}/api/admin/session`, { headers: { cookie, "x-admin-request": "1" } }).then((r) => r.text());
check("no password hashes in responses", !/pbkdf2|\\$2[aby]\\$|[0-9a-f]{64}:[0-9a-f]{64}/i.test(loginText + envVars), "scanned login+session");
check("no sk_live_ secrets in page/api output", !adminPage.includes("sk_live_") && !envVars.includes("sk_live_"), "scanned");

console.log(failures === 0 ? "ALL INTEGRATION CHECKS PASSED" : `${failures} CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
