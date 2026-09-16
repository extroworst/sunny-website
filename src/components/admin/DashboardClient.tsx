"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, StatCard, Card, Badge, Spinner, EmptyState, PageHeader } from "./ui";

type Dash = {
  ordersToday: number;
  ordersPending: number;
  revenuePaid: number;
  revenueTotal: number;
  productCount: number;
  adminProductCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  customerCount: number;
  products?: {
    total: number;
    men: number;
    women: number;
    kids: number;
    newArrivals: number;
    bestsellers: number;
    priority: number;
    outOfStock: number;
    featured: number;
    draft: number;
  };
  recentOrders: Array<{ id: string; order_id: string; customer_email: string | null; total: number; payment_status: string; fulfillment_status: string; created_at: string }>;
  lowStock: Array<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>;
};

const ftone = (s: string): "green" | "red" | "blue" | "amber" | "neutral" =>
  s === "delivered" ? "green" : s === "cancelled" ? "red" : s === "shipped" ? "blue" : s === "processing" ? "amber" : "neutral";

export function DashboardClient() {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Dash>("/api/admin/dashboard").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!data) return <div className="flex justify-center py-20"><Spinner /></div>;

  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  const totalProducts = data.products?.total ?? data.adminProductCount;

  return (
    <div>
      <PageHeader title="Dashboard" description="What needs attention first — all numbers from real store data." />

      {/* Priority: pending orders → low stock → out of stock → revenue → products */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Pending orders" value={data.ordersPending} href="/admin/orders?fulfillment=pending" accent={data.ordersPending > 0} hint="Needs fulfilment" />
        <StatCard label="Low stock" value={data.lowStockCount} href="/admin/inventory?state=low" accent={data.lowStockCount > 0} hint="Variants near threshold" />
        <StatCard label="Out of stock" value={data.outOfStockCount} href="/admin/inventory?state=out" accent={data.outOfStockCount > 0} hint="Variants at zero" />
        <StatCard label="Revenue (paid)" value={inr(data.revenuePaid)} href="/admin/orders?payment=paid" accent hint="Paid orders only" />
        <StatCard label="Total products" value={totalProducts} href="/admin/products" hint={`${data.adminProductCount} in admin catalog`} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Orders today" value={data.ordersToday} href="/admin/orders" />
        <StatCard label="Active products" value={data.productCount} href="/admin/products?status=active" />
        <StatCard label="Customers" value={data.customerCount} href="/admin/customers" />
        <StatCard label="Draft products" value={data.products?.draft ?? 0} href="/admin/products?status=draft" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Recent orders</h2>
            <Link href="/admin/orders" className="shrink-0 text-xs font-semibold text-sun hover:underline">View all</Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <EmptyState title="No orders yet" hint="Orders captured from checkout appear here." />
          ) : (
            <ul className="divide-y divide-line">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/orders/${o.order_id}`} className="block truncate text-sm font-semibold text-ink hover:underline">
                      #{o.order_id}
                    </Link>
                    <p className="truncate text-xs text-faint">{o.customer_email ?? "guest"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <Badge tone={ftone(o.fulfillment_status)}>{o.fulfillment_status}</Badge>
                    <span className="text-sm font-semibold tabular-nums text-ink">{inr(o.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Low stock products</h2>
            <Link href="/admin/inventory" className="shrink-0 text-xs font-semibold text-sun hover:underline">Manage stock</Link>
          </div>
          {data.lowStock.length === 0 ? (
            <EmptyState title="Nothing low" hint="Every active variant has healthy stock." />
          ) : (
            <ul className="divide-y divide-line">
              {data.lowStock.map((v) => (
                <li key={v.variant_id} className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{v.product_name}</p>
                    <p className="truncate text-xs text-faint">{v.sku} · {v.size}{v.color ? ` / ${v.color}` : ""}</p>
                  </div>
                  <Badge tone={v.stock === 0 ? "red" : "amber"} className="shrink-0">{v.stock === 0 ? "OUT OF STOCK" : `LOW · ${v.stock} left`}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
