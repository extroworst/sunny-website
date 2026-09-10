"use client";

import Link from "next/link";
import { ArrowUpRight, Boxes, Heart, MapPin, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { AccountScreen, CheckingSession, GhostButton } from "./ui";

const SHORTCUTS = [
  {
    href: "/account/orders",
    icon: Boxes,
    title: "Orders",
    body: "Review the orders placed on your account.",
  },
  {
    href: "/wishlist",
    icon: Heart,
    title: "Wishlist",
    body: "The pairs you’ve saved for later.",
  },
  {
    href: "/account/addresses",
    icon: MapPin,
    title: "Saved addresses",
    body: "Addresses you keep for faster checkout.",
  },
  {
    href: "/account/details",
    icon: User,
    title: "Account details",
    body: "Your name, email and contact number.",
  },
];

function AccountHome({ email }: { email: string }) {
  const { signOut, busy } = useAuth();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SHORTCUTS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group border border-line bg-white p-6 transition-colors hover:border-ink"
          >
            <div className="flex items-center justify-between">
              <s.icon className="h-5 w-5 text-ink" strokeWidth={1.7} />
              <ArrowUpRight className="h-4 w-4 text-faint transition-colors group-hover:text-sun" strokeWidth={2} />
            </div>
            <p className="mt-6 font-display text-lg uppercase leading-none tracking-tight text-ink">{s.title}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{s.body}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <GhostButton busy={busy} busyLabel="Signing out…" onClick={() => void signOut()}>
          Log out
        </GhostButton>
        <p className="text-[13px] text-ink-soft">
          Signed in as <span className="font-semibold text-ink">{email}</span>. Your bag and wishlist are untouched.
        </p>
      </div>
    </>
  );
}

export function AccountClient() {
  const { status, user } = useAuth();

  if (status === "loading") return <CheckingSession />;

  if (status === "authenticated" && user) {
    return (
      <AccountScreen eyebrow="Account" title={`Welcome, ${user.firstName}.`} sub={`Signed in as ${user.email}.`}>
        <AccountHome email={user.email} />
      </AccountScreen>
    );
  }

  return (
    <AccountScreen
      eyebrow="Account"
      title="Your account."
      sub="Sign in to manage your account and orders — or keep browsing as a guest. Your bag and wishlist stay put either way."
    >
      <div className="max-w-xl">
        <div className="border border-line bg-white p-7 lg:p-10">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">Sign in</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Sign in to view your orders, saved addresses and account details.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/account/login"
              className="inline-flex items-center justify-center bg-ink px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-black"
            >
              Log in
            </Link>
            <Link
              href="/account/register"
              className="inline-flex items-center justify-center border border-line-strong px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    </AccountScreen>
  );
}
