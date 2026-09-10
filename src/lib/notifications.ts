/**
 * Notification abstraction.
 *
 * Phase 3 will attach real senders (email provider API, WhatsApp Business
 * API). Today NO provider is configured — nothing is ever actually sent, so we
 * never claim otherwise in the UI. Consumers check `notificationsAvailable()`
 * before offering to send, and use `buildOrderConfirmationCopy()` for copy.
 */
import type { Order } from "./order";
import { formatOrderId } from "./order";

/** Contract any real sender must implement in Phase 3. */
export type NotificationService = {
  readonly name: string;
  sendOrderConfirmation(order: Order): Promise<void>;
  sendShippingUpdate(order: Order): Promise<void>;
};

/** No provider is configured yet. */
export const notificationsService: NotificationService | null = null;

export function notificationsAvailable(): boolean {
  return notificationsService !== null;
}

/**
 * Plain-text summary of an order used as the body of a confirmation message.
 * Pure + deterministic so email/WhatsApp templates can render from it later.
 */
export function buildOrderConfirmationCopy(order: Order): string {
  const lines = order.items
    .map((i) => `  - ${i.productName} (${i.selectedSize}${i.selectedColor ? `, ${i.selectedColor}` : ""}) × ${i.quantity} — ₹${i.lineTotal}`)
    .join("\n");
  return [
    `Your Sunny Footwear order ${formatOrderId(order.orderId)} has been placed.`,
    ``,
    lines,
    ``,
    `Subtotal: ₹${order.subtotal}`,
    order.shipping > 0 ? `Shipping: ₹${order.shipping}` : "Shipping: To be coordinated",
    `Total: ₹${order.total}`,
    ``,
    `We'll confirm dispatch shortly.`,
  ].join("\n");
}