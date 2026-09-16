/**
 * Order model + persistence.
 *
 * Orders are created in the browser (localStorage) and mirrored to the
 * server via POST /api/orders (submitOrderToServer) so the admin portal —
 * which reads the D1 `orders` table — sees every purchase. The local copy
 * remains the source of truth for the success page and tracking until the
 * Phase 3 gateway makes the server authoritative.
 */
import { useEffect, useState } from "react";
import type { CartLine } from "./cart";
import { calcSubtotal, calcShipping, calcDiscount, calcTotal, calcLineTotal } from "./pricing";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type FulfillmentStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export type OrderAddress = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  country: string;
};

export type OrderItem = {
  productId: number;
  productName: string;
  slug: string;
  image: string;
  selectedSize: string;
  selectedColor?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  orderId: string;
  createdAt: string; // ISO
  customer: OrderCustomer;
  shippingAddress: OrderAddress;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  trackingId?: string;
  trackingUrl?: string;
  notes?: string;
};

export type NewOrderInput = {
  customer: OrderCustomer;
  shippingAddress: OrderAddress;
  lines: CartLine[];
  notes?: string;
};

const ORDERS_KEY = "sunny-orders-v1";

/** #SUN-XXXXXX */
export function formatOrderId(orderId: string): string {
  return orderId.startsWith("#") ? orderId : `#${orderId}`;
}

export function generateOrderId(seed: number = Date.now()): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const time = seed.toString(36).slice(-4).toUpperCase();
  const chars = `${time}${rand}`.replace(/[^A-Z0-9]/g, "0").padEnd(6, "0").slice(0, 6);
  return `SUN-${chars}`;
}

function toOrderItem(line: CartLine): OrderItem {
  return {
    productId: line.id,
    productName: line.name,
    slug: line.slug,
    image: line.image,
    selectedSize: line.size,
    selectedColor: line.color,
    quantity: line.qty,
    unitPrice: line.price,
    lineTotal: calcLineTotal({ price: line.price, quantity: line.qty }),
  };
}

/** Builds a completed, pending order from a validated cart + contact form. */
export function createOrder(input: NewOrderInput): Order {
  const items = input.lines.map(toOrderItem);
  const subtotal = calcSubtotal(input.lines);
  const shipping = calcShipping();
  const discount = calcDiscount();
  return {
    orderId: generateOrderId(),
    createdAt: new Date().toISOString(),
    customer: input.customer,
    shippingAddress: input.shippingAddress,
    items,
    subtotal,
    shipping,
    discount,
    total: calcTotal(subtotal, shipping, discount),
    paymentStatus: "pending",
    fulfillmentStatus: "pending",
    notes: input.notes?.trim() || undefined,
  };
}

function loadOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function persistOrders(orders: Order[]): void {
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    /* ignore quota errors */
  }
}

// Runs in the browser only — undefined while loading, null when not found.
export function useOrder(orderId: string): Order | null | undefined {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    const id = requestAnimationFrame(() => {
      if (cancelled) return;
      const found = getOrder(orderId);
      setOrder(found);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [orderId]);
  return order;
}

/* Ambient persistence helpers (client only). */
export function saveOrder(order: Order): void {
  const orders = loadOrders();
  const idx = orders.findIndex((o) => o.orderId === order.orderId);
  if (idx >= 0) orders[idx] = order;
  else orders.unshift(order);
  persistOrders(orders);
}

/**
 * Mirror a locally-created order to the server (POST /api/orders) so it
 * appears in the admin portal. Best-effort: resolves false (never throws)
 * when the server is unreachable — the local order remains the source of
 * truth for the success page and tracking until the gateway phase.
 */
export async function submitOrderToServer(order: Order): Promise<boolean> {
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        orderId: order.orderId,
        customer: order.customer,
        shippingAddress: order.shippingAddress,
        items: order.items,
        subtotal: order.subtotal,
        shipping: order.shipping,
        discount: order.discount,
        total: order.total,
        notes: order.notes,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getOrder(orderId: string): Order | null {
  return loadOrders().find((o) => o.orderId === orderId) ?? null;
}

/** Orders placed with a matching customer email (used by the account page). */
export function getOrdersByEmail(email: string): Order[] {
  const cleaned = email.trim().toLowerCase();
  return loadOrders().filter((o) => o.customer.email.trim().toLowerCase() === cleaned);
}

export function getOrdersByMatch(criteria: { orderId: string; email?: string; phone?: string }): Order[] {
  const id = criteria.orderId.trim();
  const email = criteria.email?.trim().toLowerCase();
  const phone = criteria.phone?.trim().replace(/[\s-]/g, "");
  return loadOrders().filter((o) => {
    if (o.orderId.toLowerCase() !== id.toLowerCase()) return false;
    if (email && o.customer.email.trim().toLowerCase() !== email) return false;
    if (phone && o.customer.phone.replace(/[\s-]/g, "") !== phone) return false;
    return true;
  });
}

export function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatOrderTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}