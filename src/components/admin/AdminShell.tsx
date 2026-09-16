"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  BadgePercent,
  Boxes,
  ChartColumn,
  FolderTree,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useToast } from "./ui";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };
type NavGroup = { label: string | null; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/analytics", label: "Analytics", icon: ChartColumn },
    ],
  },
  {
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
    ],
  },
  {
    label: "Merchandising",
    items: [
      { href: "/admin/merch/new-arrivals", label: "New Arrivals", icon: Sparkles },
      { href: "/admin/merch/bestsellers", label: "Bestsellers", icon: Trophy },
      { href: "/admin/merch/priority", label: "Priority", icon: ArrowUpRight },
    ],
  },
  {
    label: "Inventory",
    items: [{ href: "/admin/inventory", label: "Inventory", icon: Boxes }],
  },
  {
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/discounts", label: "Discounts", icon: BadgePercent },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings },
      { href: "/admin/security", label: "Security", icon: ShieldCheck },
      { href: "/admin/api-keys", label: "API Keys", icon: KeyRound },
      { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
    ],
  },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: { firstName: string; lastName: string; email: string; role: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { push } = useToast();

  // Lock background scroll + close on Escape while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open ]);

  async function signOut() {
    await fetch("/api/admin/auth/logout", {
      method: "POST",
      headers: { "x-admin-request": "1" },
    });
    push("Signed out.");
    router.replace("/admin/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const nav = (
    <nav className="flex flex-col gap-4" aria-label="Admin">
      {NAV_GROUPS.map((group) => (
        <div key={group.label ?? "main"}>
          {group.label && (
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-faint">
              {group.label}
            </p>
          )}
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun",
                    active ? "bg-ink font-semibold text-white" : "text-ink-soft hover:bg-stage hover:text-ink",
                  )}
                >
                  <Icon
                    className={cn("size-4 shrink-0", active ? "text-sun" : "text-faint")}
                    aria-hidden
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const account = (
    <>
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="mb-2 flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-xs text-ink-soft hover:bg-stage hover:text-ink"
      >
        <ArrowUpRight className="size-3.5" aria-hidden /> View storefront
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
        type="button"
        onClick={signOut}
        className="mt-2 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-ink-soft hover:bg-stage hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
      >
        <LogOut className="size-3.5" aria-hidden /> Sign out
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-fog">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-porcelain lg:flex">
        <div className="flex h-14 items-center gap-2 border-b border-line px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded bg-sun text-xs font-bold text-white">
              S
            </span>
            <span className="font-display text-sm tracking-tight">Sunny Admin</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{nav}</div>
        <div className="border-t border-line p-3">{account}</div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-porcelain px-3 sm:px-4 lg:hidden">
        <Link href="/admin" className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded bg-sun text-xs font-bold text-white">
            S
          </span>
          <span className="truncate font-display text-sm tracking-tight">Sunny Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </header>

      <div className={cn("fixed inset-0 z-40 overflow-hidden lg:hidden", open ? "" : "pointer-events-none")} aria-hidden={!open}>
        <div
          className={cn(
            "absolute inset-0 bg-night/50 transition-opacity",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
          className={cn(
            "absolute inset-y-0 left-0 flex w-[85vw] max-w-72 flex-col border-r border-line bg-porcelain shadow-xl transition-transform duration-200",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-3">
            <span className="font-display text-sm">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-md text-ink-soft hover:text-ink"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3">{nav}</div>
          <div className="shrink-0 border-t border-line p-3">{account}</div>
        </div>
      </div>

      <main className="min-w-0 lg:pl-60">
        <div className="mx-auto w-full max-w-6xl min-w-0 px-3 py-5 sm:px-4 sm:py-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
