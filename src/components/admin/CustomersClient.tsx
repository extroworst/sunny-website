"use client";

import { useEffect, useState } from "react";
import { api, Card, EmptyState, IconButton, Input, PageHeader, Spinner, Table, Td, Th, useToast } from "./ui";
import { cn } from "@/lib/cn";

type Customer = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: string;
  created_at: string;
  order_count: number;
  total_spend: number;
  last_order_at: string | null;
};
type OrderRow = { id: string; order_id: string; total: number; payment_status: string; fulfillment_status: string; created_at: string };

export function CustomersClient() {
  const { push } = useToast();
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [q, setQ] = useState("");
  const [detail, setDetail] = useState<{ customer: Customer; orders: OrderRow[] } | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ customers: Customer[] }>(`/api/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    setCustomers(data.customers);
  }

  useEffect(() => { load().catch((e) => setError((e as Error).message)); }, []);
  useEffect(() => {
    if (customers === null) return;
    const t = setTimeout(() => { load().catch((e) => setError((e as Error).message)); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  async function openDetail(email: string) {
    try {
      const data = await api<{ customer: Customer; orders: OrderRow[] }>(`/api/admin/customers?email=${encodeURIComponent(email)}`);
      setDetail(data);
    } catch (e) {
      push((e as Error).message, "err");
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!customers) return <div className="flex justify-center py-20"><Spinner /></div>;

  return (
    <div>
      <PageHeader title="Customers" description={`${customers.length} customer accounts. Order info joins via email.`} />

      <Card>
        <div className="border-b border-line p-3">
          <Input placeholder="Search name, email, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {customers.length === 0 ? (
          <EmptyState title="No customers yet" hint="Customer accounts appear after they sign up on the storefront." />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Customer</Th>
                <Th>Email · phone</Th>
                <Th>Orders</Th>
                <Th>Total spend</Th>
                <Th className="text-right">Last order</Th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-stage/50">
                  <Td className="font-medium text-ink">{c.first_name} {c.last_name}</Td>
                  <Td className="text-ink-soft">{c.email}<span className="block text-xs text-faint">{c.phone ?? "—"}</span></Td>
                  <Td className="tabular-nums text-ink-soft">{c.order_count}</Td>
                  <Td className="font-semibold tabular-nums">₹{(c.total_spend ?? 0).toLocaleString("en-IN")}</Td>
                  <Td className="text-right">
                    <span className="text-xs text-ink-soft">{c.last_order_at ? new Date(c.last_order_at).toLocaleDateString() : "—"}</span>
                    <IconButton title="View" className="ml-2 align-middle" onClick={() => openDetail(c.email)}>›</IconButton>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-night/50" onClick={() => setDetail(null)} />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-auto rounded-lg border border-line bg-porcelain p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg text-ink">{detail.customer.first_name} {detail.customer.last_name}</h3>
                <p className="text-xs text-ink-soft">{detail.customer.email} · joined {new Date(detail.customer.created_at).toLocaleDateString()}</p>
              </div>
              <IconButton onClick={() => setDetail(null)}>✕</IconButton>
            </div>
            <div className="mb-3 flex gap-4 text-sm">
              <span className="text-ink-soft">{detail.customer.order_count} orders</span>
              <span className="font-semibold text-ink">₹{(detail.customer.total_spend ?? 0).toLocaleString("en-IN")}</span>
            </div>
            {detail.orders.length === 0 ? (
              <EmptyState title="No orders" />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {detail.orders.map((o) => (
                  <li key={o.id} className="flex items-center justify-between py-2">
                    <span className={cn("font-semibold text-ink")}>#{o.order_id}</span>
                    <span className="text-xs text-faint">{new Date(o.created_at).toLocaleDateString()}</span>
                    <span className="tabular-nums text-ink-soft">₹{(o.total ?? 0).toLocaleString("en-IN")} · {o.payment_status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}