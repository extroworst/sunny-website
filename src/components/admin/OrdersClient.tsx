"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Card, EmptyState, Input, PageHeader, Select, Spinner, StatusPill, Table, Td, Th, useToast } from "./ui";

type OrderRow = {
  id: string;
  order_id: string;
  customer_email: string | null;
  total: number;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
};

export function OrdersClient() {
  const { push } = useToast();
  const [rows, setRows] = useState<OrderRow[] | null>(null);
  const [q, setQ] = useState("");
  const [payment, setPayment] = useState("all");
  const [fulfillment, setFulfillment] = useState("all");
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

  return (
    <div>
      <PageHeader title="Orders" description={`${rows.length} orders. Payments/notifications arrive with the Phase-3 checkout gateway.`} />

      <Card>
        <div className="flex flex-wrap items-end gap-2 border-b border-line p-3">
          <div className="min-w-44 flex-1">
            <Input placeholder="Search order #, email…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="all">All payments</option>
            <option>pending</option>
            <option>paid</option>
            <option>failed</option>
            <option>refunded</option>
          </Select>
          <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)}>
            <option value="all">All fulfilment</option>
            <option>pending</option>
            <option>confirmed</option>
            <option>processing</option>
            <option>shipped</option>
            <option>delivered</option>
            <option>cancelled</option>
          </Select>
        </div>

        {rows.length === 0 ? (
          <EmptyState title="No orders yet" hint="Completed checkouts will appear here." />
        ) : (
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
        )}
      </Card>
    </div>
  );
}