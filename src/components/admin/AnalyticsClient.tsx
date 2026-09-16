"use client";

import { useEffect, useState } from "react";
import { api, Card, EmptyState, PageHeader, Spinner, StatCard } from "./ui";

type A = {
  orderCount: number;
  paidRevenue: number;
  pendingRevenue: number;
  productsSold: number;
  avgOrderValue: number;
  byPayment: Record<string, number>;
  topProducts: Array<{ name: string; slug: string; quantity: number }>;
  ordersByDay: Array<{ day: string; count: number }>;
};

const inr = (n: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;

export function AnalyticsClient() {
  const [data, setData] = useState<A | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { api<A>("/api/admin/analytics").then(setData).catch((e) => setError((e as Error).message)); }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!data) return <div className="flex justify-center py-20"><Spinner /></div>;

  const maxDay = Math.max(1, ...data.ordersByDay.map((d) => d.count));
  const maxTop = Math.max(1, ...data.topProducts.map((t) => t.quantity));

  return (
    <div>
      <PageHeader title="Analytics" description="Computed from real order data only (no inventory or pageview numbers)." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Orders" value={data.orderCount} hint={`${data.ordersByDay.length} days of history shown`} />
        <StatCard label="Paid revenue" value={inr(data.paidRevenue)} accent />
        <StatCard label="Pending revenue" value={inr(data.pendingRevenue)} />
        <StatCard label="Avg order value" value={inr(data.avgOrderValue)} />
        <StatCard label="Products sold" value={data.productsSold} />
        <StatCard label="Payment split"
          value={<div className="flex flex-wrap gap-1">{Object.entries(data.byPayment).map(([k, v]) => <span key={k} className="rounded bg-stage px-1.5 py-0.5 text-xs font-medium text-ink-soft">{k}: {v}</span>)}</div>}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-ink">Orders per day (last 30)</h2>
          <div className="flex h-32 items-end gap-1">
            {data.ordersByDay.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.count}`}>
                <div className="w-full rounded-t bg-sun" style={{ height: `${(d.count / maxDay) * 100}%`, minHeight: d.count > 0 ? 4 : 1, opacity: d.count > 0 ? undefined : 0.12 }} />
              </div>
            ))}
          </div>
          {data.ordersByDay.length === 0 && <p className="text-xs text-faint">No order data yet.</p>}
        </Card>

        <Card className="p-4">
          <h2 className="mb-3 text-sm font-semibold text-ink">Top products</h2>
          {data.topProducts.length === 0 ? (
            <EmptyState title="No sales yet" />
          ) : (
            <ul className="space-y-2">
              {data.topProducts.map((p) => (
                <li key={p.name}>
                  <div className="flex justify-between text-sm">
                    <span className="truncate text-ink">{p.name}</span>
                    <span className="tabular-nums text-ink-soft">{p.quantity} sold</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded bg-stage">
                    <div className="h-1.5 rounded bg-sun" style={{ width: `${(p.quantity / maxTop) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}