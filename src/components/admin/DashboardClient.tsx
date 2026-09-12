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
  recentOrders: Array<{ id: string; order_id: string; customer_email: string | null; total: number; payment_status: string; fulfillment_status: string; created_at: string }>;
  lowStock: Array<{ variant_id: string; product_id: string; product_name: string; size: string; color: string | null; sku: string; stock: number; low_stock_threshold: number }>;
};

const ftone = (s: string) =>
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

  return (
    <div>
      <PageHeader title="Dashboard" description="Store overview for today" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Orders today" value={data.ordersToday} />
        <StatCard label="Pending fulfilment" value={data.ordersPending} />
        <StatCard label="Revenue (paid)" value={inr(data.revenuePaid)} accent />
        <StatCard label="Total revenue" value={inr(data.revenueTotal)} />
        <StatCard label="Active products" value={data.productCount} hint={`${data.adminProductCount} in admin catalog`} />
        <StatCard label="Low stock" value={data.lowStockCount} accent={data.lowStockCount > 0} />
        <StatCard label="Out of stock" value={data.outOfStockCount} accent={data.outOfStockCount > 0} />
        <StatCard label="Customers" value={data.customerCount} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-sun hover:underline">View all →</Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <EmptyState title="No orders yet" hint="Orders captured from Phase-3 checkout appear here." />
          ) : (
            <ul className="divide-y divide-line">
              {data.recentOrders.map((o) => (
                <li key={o.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <Link href={`/admin/orders/${o.order_id}`} className="text-sm font-semibold text-ink hover:underline">
                      #{o.order_id}
                    </Link>
                    <p className="text-xs text-faint">{o.customer_email ?? "guest"}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={ftone(o.fulfillment_status)}>{o.fulfillment_status}</Badge>
                    <span className="text-sm font-semibold tabular-nums text-ink">{inr(o.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Low stock alerts</h2>
            <Link href="/admin/inventory" className="text-xs font-semibold text-sun hover:underline">Manage stock →</Link>
          </div>
          {data.lowStock.length === 0 ? (
            <EmptyState title="Nothing low" hint="Every active variant has healthy stock." />
          ) : (
            <ul className="divide-y divide-line">
              {data.lowStock.map((v) => (
                <li key={v.variant_id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{v.product_name}</p>
                    <p className="text-xs text-faint">{v.sku} · {v.size}{v.color ? ` / ${v.color}` : ""}</p>
                  </div>
                  <Badge tone={v.stock === 0 ? "red" : "amber"}>{v.stock} left</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}