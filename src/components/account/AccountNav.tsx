"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/cn";

export type AccountNavActive = "account" | "orders" | "wishlist" | "addresses" | "details";

const ITEMS: { key: AccountNavActive; label: string; href: string }[] = [
  { key: "account", label: "Account", href: "/account" },
  { key: "orders", label: "Orders", href: "/account/orders" },
  { key: "wishlist", label: "Wishlist", href: "/wishlist" },
  { key: "addresses", label: "Saved addresses", href: "/account/addresses" },
  { key: "details", label: "Account details", href: "/account/details" },
];

export function AccountNav({ active }: { active?: AccountNavActive }) {
  const { signOut, busy } = useAuth();

  return (
    <nav aria-label="Your account" className="border-y border-line py-3">
      <ul className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
        {ITEMS.map((item) => {
          const isActive = item.key === active;
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "block px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] transition-colors",
                  isActive
                    ? "bg-ink text-fog"
                    : "text-ink-soft hover:bg-paper hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={busy}
            aria-busy={busy}
            className="block px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-soft transition-colors hover:bg-paper hover:text-sun disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-1.5">
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
              {busy ? "Signing out…" : "Log out"}
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}