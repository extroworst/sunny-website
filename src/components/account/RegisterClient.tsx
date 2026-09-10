"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAuth,
  AuthError,
  validatePassword,
  validatePasswordConfirm,
  validateFirstName,
  validateLastName,
} from "@/lib/auth";
import { validateEmail, validatePhone } from "@/lib/checkout";
import { AccountScreen, DevNote, Field, PasswordField, PrimaryButton, SmallLink } from "./ui";

type Errors = Partial<Record<string, string>>;

export function RegisterClient() {
  const router = useRouter();
  const { register, busy } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);

  function set(field: keyof typeof form) {
    return (v: string) => setForm((f) => ({ ...f, [field]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    const firstName = validateFirstName(form.firstName);
    if (firstName) next.firstName = firstName;
    const lastName = validateLastName(form.lastName);
    if (lastName) next.lastName = lastName;
    const email = validateEmail(form.email);
    if (email) next.email = email;
    if (form.phone) {
      const phone = validatePhone(form.phone);
      if (phone) next.phone = phone;
    }
    const password = validatePassword(form.password);
    if (password) next.password = password;
    const confirm = validatePasswordConfirm(form.password, form.confirm);
    if (confirm) next.confirm = confirm;

    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length > 0) return;

    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      router.push("/account");
    } catch (err) {
      if (err instanceof AuthError && err.code === "emailInUse") {
        setFormError("An account with this email already exists. Try signing in.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <AccountScreen
      eyebrow="Account"
      title="Create account."
      sub="Register to keep your orders, saved addresses and wishlist connected to your account. Guest checkout still works without an account."
    >
      <div className="max-w-xl">
        <form className="grid gap-5 border border-line bg-white p-7 lg:p-10" onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="First name" value={form.firstName} onChange={set("firstName")} placeholder="Aarav" autoComplete="given-name" error={errors.firstName} required />
            <Field label="Last name" value={form.lastName} onChange={set("lastName")} placeholder="Sharma" autoComplete="family-name" error={errors.lastName} required />
          </div>
          <Field label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" inputMode="email" error={errors.email} required />
          <Field label="Phone number" value={form.phone} onChange={set("phone")} placeholder="+91 98………" autoComplete="tel" inputMode="tel" error={errors.phone} />
          <PasswordField label="Password" value={form.password} onChange={set("password")} placeholder="At least 8 characters" autoComplete="new-password" error={errors.password} required />
          <PasswordField label="Confirm password" value={form.confirm} onChange={set("confirm")} placeholder="Repeat your password" autoComplete="new-password" error={errors.confirm} required />

          {formError ? (
            <p role="alert" className="text-[12px] font-medium text-sun">
              {formError}
            </p>
          ) : null}

          <PrimaryButton busy={busy} busyLabel="Creating account…">
            Create account
          </PrimaryButton>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-soft">
            Already have an account?
            <SmallLink href="/account">Sign in</SmallLink>
          </p>
        </form>
        <DevNote />
      </div>
    </AccountScreen>
  );
}