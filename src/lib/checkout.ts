/**
 * Client-side checkout validation. Kept as pure functions so the checkout
 * client, order creation and any future server validation share one source of
 * truth. Every rule that matters to a real order (email structure, Indian
 * mobile, 6-digit PIN, official state) lives here.
 */

import { isOfficialState } from "./india";

export type CustomerInfo = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export type ShippingAddress = {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  country: string;
};

export const FIELD_MAX = {
  firstName: 60,
  lastName: 60,
  email: 254,
  phone: 20,
  line1: 120,
  line2: 120,
  city: 60,
  state: 60,
  pin: 6,
  country: 60,
} as const;

export const DEFAULT_COUNTRY = "India";
export const COUNTRY_OPTIONS = [DEFAULT_COUNTRY];

type Errors = Partial<Record<string, string>>;

const required = (value: string, label: string, max: number): string | undefined => {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > max) return `${label} must be under ${max} characters.`;
  return undefined;
};

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return "Email is required.";
  if (trimmed.length > FIELD_MAX.email) return `Email must be under ${FIELD_MAX.email} characters.`;
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  if (!ok) return "Please enter a valid email address.";
  return undefined;
}

/** Indian mobile: optional +91 / 0 prefix, then exactly 10 digits. */
export function validatePhone(phone: string): string | undefined {
  const cleaned = phone.replace(/[\s-]/g, "");
  if (!cleaned) return "Phone number is required.";
  if (cleaned.length > FIELD_MAX.phone) return `Phone must be under ${FIELD_MAX.phone} characters.`;
  const digits = cleaned.replace(/^\+?91|^0/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) return "Enter a valid 10-digit Indian mobile number.";
  return undefined;
}

/** Indian PIN: exactly 6 digits, first digit 1–9. */
export function validatePin(pin: string): string | undefined {
  const trimmed = pin.trim();
  if (!trimmed) return "PIN code is required.";
  if (!/^[1-9][0-9]{5}$/.test(trimmed)) return "Enter a valid 6-digit PIN code.";
  return undefined;
}

export function validateCustomerInfo(customer: CustomerInfo): Errors {
  const errors: Errors = {};
  const firstName = required(customer.firstName, "First name", FIELD_MAX.firstName);
  if (firstName) errors.firstName = firstName;
  const lastName = required(customer.lastName, "Last name", FIELD_MAX.lastName);
  if (lastName) errors.lastName = lastName;
  const email = validateEmail(customer.email);
  if (email) errors.email = email;
  const phone = validatePhone(customer.phone);
  if (phone) errors.phone = phone;
  return errors;
}

export function validateShippingAddress(address: ShippingAddress): Errors {
  const errors: Errors = {};
  const line1 = required(address.line1, "Address line 1", FIELD_MAX.line1);
  if (line1) errors.line1 = line1;
  if (address.line2 && address.line2.trim().length > FIELD_MAX.line2)
    errors.line2 = `Address line 2 must be under ${FIELD_MAX.line2} characters.`;
  const city = required(address.city, "City", FIELD_MAX.city);
  if (city) errors.city = city;
  const state = required(address.state, "State", FIELD_MAX.state);
  if (state) errors.state = state;
  else if (!isOfficialState(address.state.trim()))
    errors.state = "Select a state or union territory from the list.";
  const pin = validatePin(address.pin);
  if (pin) errors.pin = pin;
  const country = required(address.country, "Country", FIELD_MAX.country);
  if (country) errors.country = country;
  if (!COUNTRY_OPTIONS.includes(address.country)) errors.country = "Select a valid country.";
  return errors;
}

export function validateCheckout(
  customer: CustomerInfo,
  address: ShippingAddress
): { customerErrors: Errors; addressErrors: Errors } {
  return { customerErrors: validateCustomerInfo(customer), addressErrors: validateShippingAddress(address) };
}

/** True when any field-level error exists. */
export function hasErrors(...groups: Errors[]): boolean {
  return groups.some((g) => Object.keys(g).length > 0);
}