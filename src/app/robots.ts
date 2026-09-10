import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/checkout", "/cart", "/wishlist", "/account", "/search", "/order/", "/orders/"],
      },
    ],
    sitemap: "https://sunnyfootwear.in/sitemap.xml",
  };
}