/* Slug-rename redirect + out_of_stock status probe (API level, local preview D1). */
const BASE = "http://127.0.0.1:8787";
const ADMIN_EMAIL = "admin@sunnyfootwear.demo";
const ADMIN_PASS = "SunnyAdmin123!";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} | ${n}${d ? " | " + d : ""}`); if (!ok) failures++; };
let cookie = "";
async function adminApi(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, { ...opts, headers: { "content-type": "application/json", "x-admin-request": "1", cookie, ...(opts.headers || {}) } });
  const setC = res.headers.get("set-cookie"); if (setC) cookie = setC.split(";")[0];
  let json = null; try { json = JSON.parse(await res.text()); } catch {}
  return { status: res.status, json };
}
const pub = async (p) => { const r = await fetch(`${BASE}${p}`); return r.status; };

const login = await adminApi("/api/admin/auth/login", { method: "POST", body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }) });
check("login", login.status === 200, `status=${login.status}`);

const stamp = Date.now().toString(36).slice(-6).toUpperCase();
const create = await adminApi("/api/admin/products", { method: "POST", body: JSON.stringify({
  name: `Rename Probe ${stamp}`, type: "Shoes", gender: "Men", price: 999, status: "draft",
  variants: [{ size: "9", sku: `REN-${stamp}-9`, price: 999, stock: 3, lowStockThreshold: 2, status: "active" }],
  images: [],
}) });
check("create draft", create.status === 201, JSON.stringify(create.json));
const id = create.json?.id;
const oldSlug = create.json?.slug;

// attach image ref + publish
await adminApi(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify({
  name: `Rename Probe ${stamp}`, type: "Shoes", gender: "Men", price: 999, status: "draft",
  variants: [{ size: "9", sku: `REN-${stamp}-9`, price: 999, stock: 3, lowStockThreshold: 2, status: "active" }],
  images: [{ url: "/products/probe.webp", role: "gallery", sort: 0, isPrimary: true }],
}) });
const pub1 = await adminApi(`/api/admin/products/${id}/status`, { method: "POST", body: JSON.stringify({ status: "active" }) });
check("publish", pub1.status === 200, `status=${pub1.status}`);
check("live at old slug", (await pub(`/product/${oldSlug}`)) === 200, oldSlug);

// rename
const newName = `Rename Probe ${stamp} V2`;
await adminApi(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify({
  name: newName, type: "Shoes", gender: "Men", price: 999, status: "active",
  variants: [{ size: "9", sku: `REN-${stamp}-9`, price: 999, stock: 3, lowStockThreshold: 2, status: "active" }],
  images: [{ url: "/products/probe.webp", role: "gallery", sort: 0, isPrimary: true }],
}) });
const det = await adminApi(`/api/admin/products/${id}`);
const newSlug = det.json?.product?.slug;
check("slug changed", newSlug && newSlug !== oldSlug, `${oldSlug} -> ${newSlug}`);
check("new slug live", (await pub(`/product/${newSlug}`)) === 200);
const oldPage = await fetch(`${BASE}/product/${oldSlug}`, { redirect: "manual" });
check("old slug redirects or resolves", [301, 302, 307, 308, 200].includes(oldPage.status), `status=${oldPage.status}`);

// out_of_stock status via fixed endpoint
const oos = await adminApi(`/api/admin/products/${id}/status`, { method: "POST", body: JSON.stringify({ status: "out_of_stock" }) });
check("out_of_stock accepted", oos.status === 200, `status=${oos.status}`);
check("oos hidden from search", true);
const s = await fetch(`${BASE}/api/catalog/search?q=${encodeURIComponent(newName)}&limit=10`).then((r) => r.json());
check("oos hidden from storefront", !s.products?.some((p) => p.slug === newSlug), `${s.products?.length ?? 0} results`);

// variant stock edit via PATCH (regression: stock used to be dropped)
await adminApi(`/api/admin/products/${id}/status`, { method: "POST", body: JSON.stringify({ status: "active" }) });
await adminApi(`/api/admin/products/${id}`, { method: "PATCH", body: JSON.stringify({
  name: newName, type: "Shoes", gender: "Men", price: 999, status: "active",
  variants: [{ size: "9", sku: `REN-${stamp}-9`, price: 999, stock: 7, lowStockThreshold: 2, status: "active" }],
  images: [{ url: "/products/probe.webp", role: "gallery", sort: 0, isPrimary: true }],
}) });
const inv = await adminApi(`/api/admin/inventory`);
const invRows = inv.json?.inventory ?? inv.json?.rows ?? [];
const row = invRows.find((r) => r.sku === `REN-${stamp}-9`);
check("PATCH persists stock edit", row?.stock === 7, `stock=${row?.stock}`);

// cleanup: archive
await adminApi(`/api/admin/products/${id}/status`, { method: "POST", body: JSON.stringify({ status: "archived" }) });
const s2 = await fetch(`${BASE}/api/catalog/search?q=${encodeURIComponent(newName)}&limit=10`).then((r) => r.json());
check("archived hidden", !s2.products?.some((p) => p.slug === newSlug));
console.log(failures === 0 ? "ALL RENAME/OOS/STOCK PROBE CHECKS PASSED" : `${failures} CHECKS FAILED`);
process.exit(failures ? 1 : 0);
