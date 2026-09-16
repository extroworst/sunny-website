import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12", className)}
      {...props}
    />
  );
}

export function Eyebrow({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-[10px] font-bold uppercase tracking-[0.28em] text-ink-soft",
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

/** Compact section header — hierarchy without giant empty gaps. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  dark = false,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-6",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div className={cn("min-w-0 max-w-2xl", align === "center" && "flex w-full flex-col items-center")}>
        {eyebrow ? (
          <Eyebrow className={cn("mb-3", dark && "text-fog/55")}>{eyebrow}</Eyebrow>
        ) : null}
        <h2
          className={cn(
            "font-sans text-[clamp(1.75rem,4.2vw,3rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em]",
            dark ? "text-fog" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-3 max-w-md text-[14px] leading-relaxed",
              dark ? "text-fog/55" : "text-ink-soft"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className={cn("shrink-0", align === "center" && "flex w-full justify-center")}>
          {action}
        </div>
      ) : null}
    </div>
  );
}

type BtnProps = {
  variant?: "primary" | "dark" | "outline" | "ghost";
  size?: "md" | "lg";
  arrow?: boolean;
} & (
  | ({ href: string } & Omit<ComponentProps<typeof Link>, "href">)
  | ({ type?: "button" | "submit" } & Omit<ComponentProps<"button">, "children">)
) & { children: ReactNode; className?: string };

const btnBase =
  "group inline-flex items-center justify-center gap-2.5 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.22em] transition-colors duration-300";
const btnSizes = {
  md: "px-7 py-3.5",
  lg: "px-9 py-4",
};
const btnVariants = {
  primary: "bg-sun text-white hover:bg-sun-deep",
  dark: "bg-ink text-fog hover:bg-black",
  outline: "border border-ink/70 text-ink hover:bg-ink hover:text-fog",
  ghost: "border-b border-ink/25 px-0 py-1 tracking-[0.28em] text-ink hover:border-sun hover:text-sun",
};

export function Btn({
  variant = "dark",
  size = "md",
  arrow = false,
  className,
  children,
  ...rest
}: BtnProps) {
  const classes = cn(btnBase, btnSizes[size], btnVariants[variant], className);
  const inner = (
    <>
      {children}
      {arrow ? (
        <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
          →
        </span>
      ) : null}
    </>
  );

  if ("href" in rest) {
    const { href, ...linkRest } = rest;
    return (
      <Link href={href} className={classes} {...linkRest}>
        {inner}
      </Link>
    );
  }
  return (
    <button className={classes} {...(rest as ComponentProps<"button">)}>
      {inner}
    </button>
  );
}

export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:text-sun",
        className
      )}
    >
      {children}
      <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  );
}

export function Marquee({
  items,
  className,
  itemClassName,
}: {
  items: ReactNode[];
  className?: string;
  itemClassName?: string;
}) {
  const cell = (key: string, ariaHidden?: boolean) => (
    <span
      key={key}
      aria-hidden={ariaHidden}
      className={cn("flex shrink-0 items-center", itemClassName)}
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          {i > 0 ? (
            <span className="mx-6 select-none text-[0.6em] leading-none text-sun sm:mx-10" aria-hidden>
              ★
            </span>
          ) : null}
          <span className="whitespace-nowrap">{item}</span>
        </span>
      ))}
    </span>
  );

  return (
    <div className={cn("flex overflow-hidden", className)}>
      <div className="flex min-w-max animate-marquee">
        {cell("a")}
        {cell("b", true)}
      </div>
    </div>
  );
}
