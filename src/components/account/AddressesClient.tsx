"use client";

import { useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { validatePhone, validateShippingAddress, type ShippingAddress } from "@/lib/checkout";
import { CityCombobox, StateSelect } from "@/components/ui/IndiaAddressFields";
import { AccountNav } from "./AccountNav";
import { AccountScreen, CheckingSession, DevNote, Field, PrimaryButton, SignInPrompt } from "./ui";

const ADDRESSES_KEY = "sunny-addresses-v1";

export type SavedAddress = ShippingAddress & { id: string; name: string; phone: string };

function loadAddresses(): SavedAddress[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ADDRESSES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedAddress[]) : [];
  } catch {
    return [];
  }
}

function persistAddresses(list: SavedAddress[]): void {
  try {
    window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota errors */
  }
}

const COUNTRY = "India";

export function AddressesClient() {
  const { status, user } = useAuth();
  const [addresses, setAddresses] = useState<SavedAddress[]>(loadAddresses);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState(() => emptyDraft());
  const [errors, setErrors] = useState<Record<string, string>>({});

  function startNew() {
    setDraft(emptyDraft());
    setErrors({});
    setEditing("new");
  }

  function startEdit(id: string) {
    const found = addresses.find((a) => a.id === id);
    if (!found) return;
    setDraft(found);
    setErrors({});
    setEditing(id);
  }

  function save() {
    const next: Record<string, string> = {};
    const name = draft.name.trim();
    if (!name) next.name = "Name is required.";
    else if (name.length > 60) next.name = "Name must be under 60 characters.";
    const phoneErr = validatePhone(draft.phone);
    if (phoneErr) next.phone = phoneErr;
    const addressErrors = validateShippingAddress({
      line1: draft.line1,
      line2: draft.line2,
      city: draft.city,
      state: draft.state,
      pin: draft.pin,
      country: draft.country,
    });
    for (const [k, v] of Object.entries(addressErrors)) {
      if (v) next[k] = v;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const record: SavedAddress = {
      ...draft,
      id: editing === "new" ? `addr_${Math.random().toString(36).slice(2, 10)}` : (editing as string),
      name,
      country: COUNTRY,
    };
    const nextList =
      editing === "new"
        ? [record, ...addresses]
        : addresses.map((a) => (a.id === record.id ? record : a));
    setAddresses(nextList);
    persistAddresses(nextList);
    setEditing(null);
  }

  function remove(id: string) {
    const nextList = addresses.filter((a) => a.id !== id);
    setAddresses(nextList);
    persistAddresses(nextList);
    if (editing === id) setEditing(null);
  }

  if (status === "loading") return <CheckingSession />;

  if (status === "authenticated" && user) {
    return (
      <AccountScreen
        eyebrow="Account"
        title="Saved addresses."
        sub="Addresses you’ve kept for faster checkout. Stored on this device only — nothing is shared with a server."
      >
        <AccountNav active="addresses" />

        <div className="mt-10">
          {addresses.length === 0 && !editing ? (
            <div className="border border-line bg-white p-8 lg:p-10">
              <MapPin className="h-5 w-5 text-ink-soft" strokeWidth={1.7} />
              <p className="mt-4 font-display text-2xl uppercase tracking-tight text-ink">No saved addresses yet</p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
                Save a delivery address and you can reuse it when checking out.
              </p>
              <button
                type="button"
                onClick={startNew}
                className="mt-6 inline-flex items-center gap-2 bg-ink px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-black"
              >
                <Plus className="h-4 w-4" strokeWidth={2} /> Add new address
              </button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {addresses.map((a) => (
                <div key={a.id} className="border border-line bg-white p-6">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-base uppercase tracking-tight text-ink">{a.name}</p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(a.id)}
                        aria-label={`Edit address ${a.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink-soft transition-colors hover:border-ink hover:text-ink"
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(a.id)}
                        aria-label={`Remove address ${a.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink-soft transition-colors hover:border-sun hover:text-sun"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.7} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {a.phone}
                    <br />
                    {a.line1}
                    {a.line2 ? <>, {a.line2}</> : null}
                    <br />
                    {a.city}, {a.state} — {a.pin}
                    <br />
                    {a.country}
                  </p>
                </div>
              ))}
            </div>
          )}

          {editing ? (
            <div className="mt-10 border border-line bg-white p-7 lg:max-w-2xl lg:p-10">
              <h2 className="font-display text-xl font-bold uppercase tracking-tight">
                {editing === "new" ? "Add new address" : "Edit address"}
              </h2>
              <form
                className="mt-6 grid gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
                noValidate
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} placeholder="Aarav Sharma" autoComplete="name" error={errors.name} required />
                  <Field label="Phone" value={draft.phone} onChange={(v) => setDraft((d) => ({ ...d, phone: v }))} placeholder="+91 98………" autoComplete="tel" inputMode="tel" error={errors.phone} required />
                </div>
                <Field label="Address line 1" value={draft.line1} onChange={(v) => setDraft((d) => ({ ...d, line1: v }))} placeholder="House number, street, area" autoComplete="address-line1" error={errors.line1} required />
                <Field label="Address line 2" value={draft.line2 ?? ""} onChange={(v) => setDraft((d) => ({ ...d, line2: v }))} placeholder="Landmark (optional)" autoComplete="address-line2" error={errors.line2} />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2 sm:max-w-md">
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                      State / UT <span className="text-sun">*</span>
                    </label>
                    <StateSelect
                      value={draft.state}
                      error={Boolean(errors.state)}
                      onChange={(state) =>
                        setDraft((d) => ({
                          ...d,
                          state,
                          city: d.state && d.state !== state ? "" : d.city,
                        }))
                      }
                    />
                    {errors.state ? <p className="mt-1.5 text-[12px] font-medium text-sun">{errors.state}</p> : null}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                      City / town <span className="text-sun">*</span>
                    </label>
                    <CityCombobox
                      value={draft.city}
                      state={draft.state}
                      error={Boolean(errors.city)}
                      onChange={(city) => setDraft((d) => ({ ...d, city }))}
                    />
                    {errors.city ? <p className="mt-1.5 text-[12px] font-medium text-sun">{errors.city}</p> : null}
                  </div>
                  <Field
                    label="PIN code"
                    value={draft.pin}
                    onChange={(v) => setDraft((d) => ({ ...d, pin: v.replace(/[^\d]/g, "").slice(0, 6) }))}
                    autoComplete="postal-code"
                    inputMode="numeric"
                    maxLength={6}
                    error={errors.pin}
                    required
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <PrimaryButton busy={false}>{editing === "new" ? "Save address" : "Save changes"}</PrimaryButton>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </form>
              <p className="mt-5 text-[11px] text-faint">
                Saved addresses live on this device only — they&apos;re not uploaded anywhere.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={startNew}
              className="mt-8 inline-flex items-center gap-2 border border-line-strong px-6 py-3.5 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
            >
              <Plus className="h-4 w-4" strokeWidth={2} /> Add new address
            </button>
          )}
        </div>

        <DevNote />
      </AccountScreen>
    );
  }

  return (
    <AccountScreen eyebrow="Account" title="Saved addresses." sub="Addresses you keep for faster checkout.">
      <SignInPrompt />
    </AccountScreen>
  );
}

function emptyDraft(): SavedAddress {
  return { id: "", name: "", phone: "", line1: "", line2: "", city: "", state: "", pin: "", country: COUNTRY };
}