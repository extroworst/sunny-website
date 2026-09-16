"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { api, Badge, Button, Card, EmptyState, Field, Input, PageHeader, SectionTitle, Select, Spinner, StatusPill, useToast } from "./ui";

type Order = {
  orderId: string;
  createdAt: string;
  customer: { firstName?: string; lastName?: string; fullName?: string; email: string; phone?: string };
  shippingAddress: { line1: string; line2?: string; city: string; state?: string; pincode?: string; country?: string };
  items: Array<{ productName?: string; name?: string; slug?: string; quantity: number; price: number; size?: string; color?: string }>;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  trackingId?: string;
  trackingUrl?: string;
  notes?: string;
};

const PAYMENTS = ["pending", "paid", "failed", "refunded"];
const FULFILMENTS = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export function OrderDetailClient() {
  const { id } = useParams<{ id: string }>();
  const { push } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState("");
  const [fulfillment, setFulfillment] = useState("");
  const [courier, setCourier] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await api<{ order: Order }>(`/api/admin/orders/${id}`);
        setOrder(data.order);
        setPayment(data.order.paymentStatus);
        setFulfillment(data.order.fulfillmentStatus);
        setCourier(data.order.trackingId ? "" : "");
        setTrackingId(data.order.trackingId ?? "");
        setTrackingUrl(data.order.trackingUrl ?? "");
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [id]);

  async function saveStatus() {
    setBusy(true);
    try {
      const data = await api<{ order: Order }>(`/api/admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus: payment, fulfillmentStatus: fulfillment }),
      });
      setOrder(data.order);
      push("Order updated");
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  async function saveTracking() {
    setBusy(true);
    try {
      const data = await api<{ order: Order }>(`/api/admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ tracking: { courier, trackingId, trackingUrl } }),
      });
      setOrder(data.order);
      push("Tracking saved");
    } catch (e) {
      push((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!order) return <div className="flex justify-center py-20"><Spinner /></div>;

  const customerName =
    order.customer.fullName ||
    `${order.customer.firstName ?? ""} ${order.customer.lastName ?? ""}`.trim() ||
    "Customer";
  const inr = (n: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;

  return (
    <div>
      <PageHeader
        title={`Order #${order.orderId}`}
        description={new Date(order.createdAt).toLocaleString()}
        actions={<Link href="/admin/orders"><Button variant="ghost"><ArrowLeft className="size-4" aria-hidden /> All orders</Button></Link>}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StatusPill payment={order.paymentStatus} fulfillment={order.fulfillmentStatus} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <Card className="p-4">
            <SectionTitle>Items</SectionTitle>
            {order.items.length === 0 ? (
              <EmptyState title="No items" />
            ) : (
              <ul className="divide-y divide-line">
                {order.items.map((it, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{it.productName ?? it.name}</p>
                      <p className="text-xs text-faint">qty {it.quantity}{it.size ? ` · ${it.size}` : ""}{it.color ? ` · ${it.color}` : ""}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">{inr(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-ink-soft"><span>Subtotal</span><span className="tabular-nums">{inr(order.subtotal)}</span></div>
              <div className="flex justify-between text-ink-soft"><span>Shipping</span><span className="tabular-nums">{order.shipping > 0 ? inr(order.shipping) : "Free"}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-ink-soft"><span>Discount</span><span className="tabular-nums text-sun">−{inr(order.discount)}</span></div>}
              <div className="flex justify-between font-semibold text-ink"><span>Total</span><span className="tabular-nums">{inr(order.total)}</span></div>
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle>Payment</SectionTitle>
            <div className="space-y-1 text-sm">
              <p className="flex items-center justify-between gap-2"><span className="text-ink-soft">Status</span><Badge tone={order.paymentStatus === "paid" ? "green" : order.paymentStatus === "failed" ? "red" : order.paymentStatus === "refunded" ? "amber" : "neutral"}>{order.paymentStatus}</Badge></p>
              <p className="flex items-center justify-between gap-2"><span className="text-ink-soft">Amount</span><span className="font-semibold tabular-nums text-ink">{inr(order.total)}</span></p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Payment status">
                <Select value={payment} onChange={(e) => setPayment(e.target.value)}>
                  {PAYMENTS.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Fulfilment status" hint={order.fulfillmentStatus === "cancelled" ? "Cancelled orders can’t be restored." : undefined}>
                <Select value={fulfillment} onChange={(e) => setFulfillment(e.target.value)}>
                  {FULFILMENTS.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={saveStatus} loading={busy}>Update status</Button>
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle>Fulfilment & tracking</SectionTitle>
            <p className="mb-3 flex items-center justify-between gap-2 text-sm"><span className="text-ink-soft">Status</span><Badge tone={order.fulfillmentStatus === "delivered" ? "green" : order.fulfillmentStatus === "cancelled" ? "red" : "amber"}>{order.fulfillmentStatus}</Badge></p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Courier"><Input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="DTDC / Delhivery…" /></Field>
              <Field label="Tracking ID"><Input value={trackingId} onChange={(e) => setTrackingId(e.target.value)} /></Field>
              <Field label="Tracking URL"><Input value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} placeholder="https://…" /></Field>
            </div>
            <div className="mt-3">
              <Button variant="outline" size="sm" onClick={saveTracking} loading={busy}>Save tracking</Button>
            </div>
            {order.notes && <p className="mt-3 text-xs text-ink-soft"><span className="font-semibold">Notes:</span> {order.notes}</p>}
          </Card>
        </div>

        <div className="min-w-0 space-y-5">
          <Card className="p-4">
            <SectionTitle>Customer</SectionTitle>
            <p className="break-words text-sm font-medium text-ink">{customerName}</p>
            <p className="break-all text-sm text-ink-soft">{order.customer.email}</p>
            {order.customer.phone && <p className="text-xs text-faint">{order.customer.phone}</p>}
          </Card>
          <Card className="p-4">
            <SectionTitle>Shipping address</SectionTitle>
            <p className="text-sm text-ink-soft">
              {order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
              <br />{order.shippingAddress.city}{order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ""} {order.shippingAddress.pincode ?? ""}
              <br />{order.shippingAddress.country ?? "India"}
            </p>
          </Card>
          <Card className="p-4">
            <SectionTitle>Summary</SectionTitle>
            <div className="text-xs text-ink-soft">
              <p className="mt-1 flex justify-between"><span>Payment</span><Badge tone={order.paymentStatus === "paid" ? "green" : "neutral"}>{order.paymentStatus}</Badge></p>
              <p className="mt-1 flex justify-between"><span>Fulfilment</span><Badge tone={order.fulfillmentStatus === "delivered" ? "green" : "amber"}>{order.fulfillmentStatus}</Badge></p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}