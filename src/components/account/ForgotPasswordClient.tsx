"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { validateEmail } from "@/lib/checkout";
import { AccountScreen, DevNote, Field, PrimaryButton, SmallLink } from "./ui";

export function ForgotPasswordClient() {
  const { requestPasswordReset, busy } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setError(err);
      return;
    }
    setError(undefined);
    await requestPasswordReset(email);
    setSent(true);
  }

  if (sent) {
    return (
      <AccountScreen
        eyebrow="Account"
        title="Check your inbox."
        sub={`We’ve prepared a reset flow for ${email}.`}
      >
        <div className="max-w-xl border border-line bg-white p-7 lg:p-10">
          <p className="text-[15px] leading-relaxed text-ink-soft">
            This is a demo build, so no email is actually sent. A real shop would email you a secure reset link.
            Until then, reset links aren’t available — please contact us on WhatsApp or email if you’re locked out.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <SmallLink href="/account">Back to sign in</SmallLink>
            <SmallLink href="/contact">Contact support</SmallLink>
          </div>
        </div>
        <DevNote />
      </AccountScreen>
    );
  }

  return (
    <AccountScreen
      eyebrow="Account"
      title="Forgot password?"
      sub="Enter the email you used to sign up and we’ll help you back in."
    >
      <div className="max-w-xl">
        <form className="grid gap-5 border border-line bg-white p-7 lg:p-10" onSubmit={onSubmit} noValidate>
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            error={error}
            required
          />
          <PrimaryButton busy={busy} busyLabel="Sending…">
            Send reset link
          </PrimaryButton>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-soft">
            Remembered it?
            <SmallLink href="/account">Back to sign in</SmallLink>
            <span className="inline-flex items-center gap-1 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
              <ArrowRight className="h-3 w-3" strokeWidth={2} />
            </span>
            <SmallLink href="/account/register">Create account</SmallLink>
          </p>
        </form>
        <DevNote>
          Demo build — no email is really sent and reset links are not available yet. Contact us directly if you get
          locked out.
        </DevNote>
      </div>
    </AccountScreen>
  );
}