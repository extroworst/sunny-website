/**
 * Central pricing logic. Every surface that shows money (product page, cart
 * drawer, cart page, checkout, orders) computes prices through these helpers
 * so totals can never drift apart.
 *
 * Phase 3 hooks: shipping, discount and payment-fee calculations can be
 * plugged into `calcTotals` without touching callers.
 */

export type PriceableLine = {
  price: number;
  quantity?: number;
};

export type Totals = {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
};

/** Unit price × quantity for a single line. Supports `quantity` or `qty`. */
export function calcLineTotal(line: PriceableLine): number {
  const qty = line.quantity ?? (line as { qty?: number }).qty ?? 0;
  if (!(line.price > 0) || !(qty >= 0)) return 0;
  return line.price * qty;
}

/** Sum of every line total. */
export function calcSubtotal(lines: PriceableLine[]): number {
  return lines.reduce((sum, l) => sum + calcLineTotal(l), 0);
}

/**
 * Shipping is currently coordinated personally after an order is placed, so
 * there is no published shipping rate — we never charge one at checkout.
 * A real rate (table / Pincode lookup / carrier API) plugs in here later.
 */
export function calcShipping(): number {
  // A real shipping rate (table / Pincode lookup / carrier API) plugs in during Phase 3.
  return 0;
}

/**
 * No coupon/Promotion logic exists yet — discounts stay 0 until a real
 * discount engine ships in a later phase.
 */
export function calcDiscount(): number {
  // Coupon/promotion engine lands in a later phase.
  return 0;
}

/** Final amount a customer pays: subtotal + shipping − discount. */
export function calcTotal(subtotal: number, shipping: number, discount: number): number {
  return Math.max(0, subtotal + shipping - discount);
}

/** One call that computes the full totals block used across the store. */
export function calcTotals(lines: PriceableLine[]): Totals {
  const subtotal = calcSubtotal(lines);
  const shipping = calcShipping();
  const discount = calcDiscount();
  return {
    subtotal,
    shipping,
    discount,
    total: calcTotal(subtotal, shipping, discount),
  };
}

/** Quantities of identical lines are summed when merging cart entries. */
export function isSameVariant(a: { size?: string; color?: string }, b: { size?: string; color?: string }): boolean {
  return (a.size ?? "") === (b.size ?? "") && (a.color ?? "") === (b.color ?? "");
}