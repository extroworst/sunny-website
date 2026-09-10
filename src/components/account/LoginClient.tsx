"use client";

import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, AuthError, validatePassword } from "@/lib/auth";
import { validateEmail } from "@/lib/checkout";
import { AccountScreen, Field, PasswordField, PrimaryButton, SmallLink } from "./ui";

/**
 * Restrict a `next` destination to safe internal paths only, preventing open
 * redirects. Whitelist any path beginning with "/" as long as it isn't
 * protocol-relative ("//") and isn't absolute (contains ":" or "\\").
 */
function sanitizeNext(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/")) return null;
  if (raw.startsWith("//")) return null;
  if (raw.includes(":") || raw.includes("\\")) return null;
  return raw;
}

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, busy } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  const destination = sanitizeNext(searchParams.get("next"));

  const onSuccess = useCallback(() => {
    router.push(destination ?? "/account");
    router.refresh();
  }, [destination, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    if (next.email || next.password) {
      setErrors(next);
      setFormError(null);
      return;
    }
    setErrors({});
    setFormError(null);
    try {
      await signIn({ email, password });
      onSuccess();
    } catch (err) {
      if (err instanceof AuthError && err.code === "invalidCredentials") {
        setFormError("Email or password is incorrect.");
      } else if (err instanceof AuthError && err.code === "network") {
        setFormError("Network error. Please try again.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <AccountScreen
      eyebrow="Account"
      title="Welcome back."
      sub="Sign in to manage your account, orders and saved addresses. Guest browsing and your bag stay exactly as they are."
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
            error={errors.email}
            required
          />
          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Your password"
            autoComplete="current-password"
            error={errors.password}
            required
          />

          {formError ? (
            <p role="alert" className="text-[12px] font-medium text-sun">
              {formError}
            </p>
          ) : null}

          <PrimaryButton busy={busy} busyLabel="Signing in…">
            Log in
          </PrimaryButton>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-soft">
            <SmallLink href="/account/forgot-password">Forgot password?</SmallLink>
          </p>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-5 text-[13px] text-ink-soft">
            Don&apos;t have an account?
            <SmallLink href="/account/register">Create account</SmallLink>
          </p>
        </form>
      </div>
    </AccountScreen>
  );
}
