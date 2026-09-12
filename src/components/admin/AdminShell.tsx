"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useToast } from "./ui";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "▦" },
  { href: "/admin/products", label: "Products", icon: "◈" },
  { href: "/admin/inventory", label: "Inventory", icon: "▤" },
  { href: "/admin/orders", label: "Orders", icon: "☰" },
  { href: "/admin/customers", label: "Customers", icon: "◉" },
  { href: "/admin/categories", label: "Categories", icon: "⌗" },
  { href: "/admin/discounts", label: "Discounts", icon: "％" },
  { href: "/admin/analytics", label: "Analytics", icon: "◓" },
  { href: "/admin/settings", label: "Settings", icon: "⚙" },
  { href: "/admin/security", label: "Admins", icon: "◈" },
  { href: "/admin/api-keys", label: "API Keys", icon: "⚿" },
  { href: "/admin/audit", label: "Audit Log", icon: "≡" },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { firstName: string; lastName: string; email: string; role: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { push } = useToast();

  const items = (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const active = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/admin");
        const activeRoot = item.href === "/admin" && (pathname === "/admin" || pathname.startsWith("/admin/dashboard"));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active || activeRoot ? "bg-ink text-white" : "text-ink-soft hover:bg-stage hover:text-ink",
            )}
          >
            <span className={cn("w-4 text-center text-xs", active || activeRoot ? "text-sun" : "text-faint")}>{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-fog">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-line bg-porcelain lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-line px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded bg-sun text-xs font-bold text-white">S</span>
            <span className="font-display text-sm tracking-tight">Sunny Admin</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{items}</div>
        <div className="border-t border-line p-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-xs text-ink-soft hover:bg-stage hover:text-ink"
          >
            <span>↙</span> View storefront
          </a>
          <div className="rounded-md bg-stage p-3">
            <p className="truncate text-xs font-semibold text-ink">
              {admin.firstName} {admin.lastName}
            </p>
            <p className="truncate text-[11px] text-faint">{admin.email}</p>
            <p className="mt-1">
              <span className="inline-block rounded bg-sun px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                {admin.role === "SUPER_ADMIN" ? "SUPER" : "ADMIN"}
              </span>
            </p>
          </div>
          <button
            onClick={async () => {
              await fetch("/api/admin/auth/logout", { method: "POST", headers: { "x-admin-request": "1" } });
              push("Signed out.");
              window.location.href = "/admin/login";
            }}
            className="mt-2 w-full rounded-md px-3 py-2 text-left text-xs text-ink-soft hover:bg-stage hover:text-ink"
          >
            ⏻ Sign out
          </button>
        </div>
      </aside>

      {/* Mobile topbar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-porcelain px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded bg-sun text-xs font-bold text-white">S</span>
          <span className="font-display text-sm tracking-tight">Sunny Admin</span>
        </Link>
        <button
          onClick={() => setOpen(!open)}
          className="flex size-9 items-center justify-center rounded-md border border-line text-ink"
          aria-label="Menu"
        >
          {open ? "✕" : "☰"}
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-night/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 border-r border-line bg-porcelain p-3">
            <div className="mb-4 flex h-12 items-center justify-between border-b border-line px-1">
              <span className="font-display text-sm">Menu</span>
              <button onClick={() => setOpen(false)} className="text-ink-soft">✕</button>
            </div>
            {items}
          </div>
        </div>
      )}

      <main className="lg:pl-56">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}