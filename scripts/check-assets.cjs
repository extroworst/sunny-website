const fs = require("fs");
const path = require("path");
const src = fs.readFileSync("src/lib/data.gen.ts", "utf8");
const re = /"((?:\/products\/|\/product\/)[^"]+\.webp)"/g;
const imgs = [...new Set([...src.matchAll(re)].map((m) => m[1]))];
let missing = 0;
for (const p of imgs) {
  if (!fs.existsSync(path.join("public", p.slice(1)))) {
    console.log("MISSING:", p);
    missing++;
  }
}
console.log("product images referenced:", imgs.length, "missing:", missing);
const extra = [
  "public/brand/logo.webp",
  "public/brand/logo-light.webp",
  "public/brand/favicon.webp",
  "public/campaign/hero-campaign.jpg",
  "public/campaign/campaign-bloom.jpg",
  "public/campaign/shoe-rewind.jpg",
  "public/campaign/shoe-primrose.jpg",
  "public/campaign/shoe-bumblebee.jpg",
  "public/campaign/shoe-madagascar.jpg",
];
for (const f of extra) console.log(fs.existsSync(f) ? "OK   " : "MISSING ", f);