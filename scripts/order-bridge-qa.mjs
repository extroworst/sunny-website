/* Verify public POST /api/orders persists to D1 and shows in admin list. */
const BASE = "http://127.0.0.1:8787";
const ADMIN_EMAIL = "admin@sunnyfootwear.demo";
const ADMIN_PASS = "SunnyAdmin123!";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} | ${n}${d ? " | " + d : ""}`); if (!ok) failures++; };

const cat = await fetch(`${BASE}/api/catalog/search?q=shoe&limit=60`).then((r) => r.json());
const p = cat.products.find((x) => (x.sizes?.length ?? 0) > 0 && x.price > 0);
check("catalog product for order", Boolean(p), p?.slug);
const size = p.sizes[0];
const qty = 2;
const lineTotal = p.price * qty;

const orderId = `SUN-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
const payload = {
  orderId,
  customer: { firstName: "Store", lastName: "Buyer", email: "store.buyer@example.com", phone: "9820012345" },
  shippingAddress: { line1: "14 Hill Road", line2: "", city: "Mumbai", state: "Maharashtra", pin: "400050", country: "India" },
  items: [{ productId: p.id, productName: p.name, slug: p.slug, image: p.images?.[0] ?? "", selectedSize: String(size), quantity: qty, unitPrice: p.price, lineTotal }],
  subtotal: lineTotal, shipping: 0, discount: 0, total: lineTotal,
  notes: "qa bridge test",
};

const r1 = await fetch(`${BASE}/api/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
check("public order accepted", r1.status === 201, `status=${r1.status} ${JSON.stringify(await r1.json())}`);

// negative: bad email
const bad = await fetch(`${BASE}/api/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, orderId: "SUN-AAAAAA", customer: { ...payload.customer, email: "nope" } }) });
check("bad email rejected", bad.status === 422, `status=${bad.status}`);

// negative: totals mismatch
const mis = await fetch(`${BASE}/api/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, orderId: "SUN-BBBBBB", total: lineTotal + 100 }) });
check("totals mismatch rejected", mis.status === 422, `status=${mis.status}`);

// negative: bad qty
const q = await fetch(`${BASE}/api/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, orderId: "SUN-CCCCCC", items: [{ ...payload.items[0], quantity: 99 }] }) });
check("bad qty rejected", q.status === 422, `status=${q.status}`);

// idempotent retry
const r2 = await fetch(`${BASE}/api/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
const j2 = await r2.json();
check("retry deduped", r2.status === 201 && j2.deduped === true, `status=${r2.status} deduped=${j2.deduped}`);

// admin sees it
let cookie = "";
const login = await fetch(`${BASE}/api/admin/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }) });
const setC = login.headers.get("set-cookie"); if (setC) cookie = setC.split(";")[0];
check("admin login", login.status === 200, `status=${login.status}`);
const list = await fetch(`${BASE}/api/admin/orders?q=${orderId}`, { headers: { cookie } }).then((r) => r.json());
const found = (list.orders ?? []).some((o) => o.order_id === orderId);
check("admin list shows storefront order", found, `matches=${(list.orders ?? []).length}`);
const one = await fetch(`${BASE}/api/admin/orders/${orderId}`, { headers: { cookie, "x-admin-request": "1" } });
check("admin order detail", one.status === 200, `status=${one.status}`);
// admin can update its status (fulfillment flow works on storefront orders)
const upd = await fetch(`${BASE}/api/admin/orders/${orderId}`, { method: "PATCH", headers: { "content-type": "application/json", "x-admin-request": "1", cookie }, body: JSON.stringify({ fulfillmentStatus: "confirmed" }) });
check("admin confirms storefront order", upd.status === 200, `status=${upd.status}`);

console.log(failures === 0 ? "ALL ORDER-BRIDGE CHECKS PASSED" : `${failures} CHECKS FAILED`);
process.exit(failures ? 1 : 0);
