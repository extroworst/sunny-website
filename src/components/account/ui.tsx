"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

export const fieldCls =
  "w-full border border-line-strong bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-ink";
export const fieldErrCls = `${fieldCls} border-sun focus:border-sun`;

export function AccountScreen({
  eyebrow = "Account",
  title,
  sub,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14">
      <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        <span className="h-px w-8 bg-sun" aria-hidden />
        {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-[clamp(2.4rem,7vw,5.5rem)] uppercase leading-[0.85] tracking-[-0.02em] text-ink">
        {title}
      </h1>
      {sub ? <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">{sub}</p> : null}
      <div className="mt-10">{children}</div>
    </div>
  );
}

export function DevNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-5 text-[11px] leading-relaxed text-faint">
      {children ??
        "Your account is secured and verified server-side. Saved addresses and order history currently stay on this device."}
    </p>
  );
}

export function Field({
  label,
  error,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  inputMode,
  maxLength,
  required,
}: {
  label: string;
  error?: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "numeric";
  maxLength?: number;
  required?: boolean;
}) {
  const id = `account-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={error ? fieldErrCls : fieldCls}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12px] font-medium text-sun">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({
  label,
  error,
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
}: {
  label: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = `account-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          maxLength={128}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(error ? fieldErrCls : fieldCls, "pr-12")}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex items-center justify-center px-3.5 text-ink-soft transition-colors hover:text-ink"
        >
          {visible ? <EyeOff className="h-5 w-5" strokeWidth={1.7} /> : <Eye className="h-5 w-5" strokeWidth={1.7} />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12px] font-medium text-sun">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  busyLabel,
  busy,
  type = "submit",
  onClick,
  className,
}: {
  children: ReactNode;
  busyLabel?: string;
  busy: boolean;
  type?: "submit" | "button";
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy}
      aria-busy={busy}
      className={cn(
        "inline-flex items-center justify-center bg-ink px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {busy ? (busyLabel ?? children) : children}
    </button>
  );
}

export function GhostButton({
  children,
  busyLabel,
  busy,
  onClick,
  className,
}: {
  children: ReactNode;
  busyLabel?: string;
  busy: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-busy={busy}
      className={cn(
        "inline-flex items-center justify-center border border-line-strong px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {busy ? (busyLabel ?? children) : children}
    </button>
  );
}

export function SmallLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-[12px] font-extrabold uppercase tracking-[0.16em] text-ink-soft underline-offset-4 transition-colors hover:text-sun hover:underline"
    >
      {children}
    </Link>
  );
}

export function CheckingSession() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="animate-pulse text-[11px] font-extrabold uppercase tracking-[0.3em] text-ink-soft">
        Checking session…
      </p>
    </div>
  );
}

export function SignInPrompt() {
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="text-[13px] leading-relaxed text-ink-soft">
          This page needs you to be signed in. Guest browsing, your bag and wishlist stay exactly where they are.
        </p>
        <DevNote />
      </div>
      <div className="lg:col-span-7">
        <div className="border border-line bg-white p-7 lg:p-10">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight">Please sign in</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Sign in to view this page. Don&apos;t have an account yet? Creating one takes under a minute.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/account"
              className="inline-flex items-center justify-center bg-ink px-7 py-4 font-display text-[12px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:bg-black"
            >
              Sign in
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
    </div>
  );
}