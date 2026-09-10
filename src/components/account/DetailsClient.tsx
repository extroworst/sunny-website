"use client";

import { useAuth } from "@/lib/auth";
import { AccountNav } from "./AccountNav";
import { AccountScreen, CheckingSession, DevNote, SignInPrompt } from "./ui";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-faint">{label}</p>
      <p className="text-sm text-ink">{value}</p>
    </div>
  );
}

export function DetailsClient() {
  const { status, user } = useAuth();

  if (status === "loading") return <CheckingSession />;

  if (status === "authenticated" && user) {
    return (
      <AccountScreen eyebrow="Account" title="Account details." sub="The details we work with for your orders.">
        <AccountNav active="details" />
        <div className="mt-10 max-w-2xl border-y border-line">
          <DetailRow label="First name" value={user.firstName} />
          <DetailRow label="Last name" value={user.lastName} />
          <DetailRow label="Email" value={user.email} />
          <DetailRow label="Phone" value={user.phone ?? "Not provided"} />
          <DetailRow label="Member since" value={new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
        </div>
        <DevNote>
          Account details are read-only here. Updating the name, email or password on the account is not yet wired to a
          backend; contact us to change any details.
        </DevNote>
      </AccountScreen>
    );
  }

  return (
    <AccountScreen eyebrow="Account" title="Account details." sub="Your name, email and contact number on record.">
      <SignInPrompt />
    </AccountScreen>
  );
}