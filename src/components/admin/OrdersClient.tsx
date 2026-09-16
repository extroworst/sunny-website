"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Button, Card, EmptyState, Input, PageHeader, Select, Spinner, StatusPill, Table, Td, Th } from "./ui";

type OrderRow = {
  id: string;
  order_id: string;
  customer_email: string | null;
  total: number;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
};

function initialParam(key: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(key);
}

export function OrdersClient() {
  const [rows, setRows] = useState<OrderRow[] | null>(null);
  const [q, setQ] = useState("");
  const [payment, setPayment] = useState(() => initialParam("payment") ?? "all");
  const [fulfillment, setFulfillment] = useState(() => initialParam("fulfillment") ?? "all");
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (payment !== "all") params.set("payment", payment);
    if (fulfillment !== "all") params.set("fulfillment", fulfillment);
    const data = await api<{ orders: OrderRow[] }>(`/api/admin/orders?${params}`);
    setRows(data.orders);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);
  useEffect(() => {
    if (rows === null) return;
    const t = setTimeout(() => { load().catch((e) => setError((e as Error).message)); }, 300);
    return () => clearTimeout(t);
  }, [q, payment, fulfillment]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!rows) return <div className="flex justify-center py-20"><Spinner /></div>;

  const filtersActive = q.trim() !== "" || payment !== "all" || fulfillment !== "all";

  function clearAll() {
    setQ("");
    setPayment("all");
    setFulfillment("all");
  }

  return (
    <div>
      <PageHeader title="Orders" description="Search by order ID, email or phone. Filter by payment and fulfilment status." />

      <Card>
        <div className="border-b border-line p-3">
          <Input
            placeholder="Search order ID, email, phone…"
            aria-label="Search orders"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Select value={payment} onChange={(e) => setPayment(e.target.value)} aria-label="Filter by payment status">
              <option value="all">All payments</option>
              <option>pending</option>
              <option>paid</option>
              <option>failed</option>
              <option>refunded</option>
            </Select>
            <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)} aria-label="Filter by fulfilment status">
              <option value="all">All fulfilment</option>
              <option>pending</option>
              <option>confirmed</option>
              <option>processing</option>
              <option>shipped</option>
              <option>delivered</option>
              <option>cancelled</option>
            </Select>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs tabular-nums text-faint" role="status">{rows.length} orders shown</span>
            {filtersActive && (
              <Button variant="ghost" size="sm" onClick={clearAll}>Clear filters</Button>
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No orders yet" hint={filtersActive ? "Adjust the search or clear the filters." : "Completed checkouts will appear here."} />
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {rows.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.order_id}`} className="block p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-ink">#{o.order_id}</span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">₹{(o.total ?? 0).toLocaleString("en-IN")}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-faint">
                      {o.customer_email ?? "guest"} · {new Date(o.created_at).toLocaleString()}
                    </p>
                    <div className="mt-1.5">
                      <StatusPill payment={o.payment_status} fulfillment={o.fulfillment_status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Order</Th>
                    <Th>Date</Th>
                    <Th>Customer</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Total</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((o) => (
                    <tr key={o.id} className="hover:bg-stage/50">
                      <Td>
                        <Link href={`/admin/orders/${o.order_id}`} className="font-semibold text-ink hover:underline">#{o.order_id}</Link>
                      </Td>
                      <Td className="text-xs text-ink-soft">{new Date(o.created_at).toLocaleString()}</Td>
                      <Td className="text-ink-soft">{o.customer_email ?? "guest"}</Td>
                      <Td><StatusPill payment={o.payment_status} fulfillment={o.fulfillment_status} /></Td>
                      <Td className="text-right font-semibold tabular-nums">₹{(o.total ?? 0).toLocaleString("en-IN")}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
