import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full max-w-[1500px] px-6 sm:px-8 lg:px-14", className)} {...props} />
  );
}

export function Eyebrow({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-ink-soft",
        className
      )}
      {...props}
    >
      <span className="h-px w-8 bg-sun" aria-hidden />
      {children}
    </p>
  );
}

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
        "flex flex-wrap items-end justify-between gap-8",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div
        className={cn(
          "max-w-3xl min-w-0",
          align === "center" && "flex w-full flex-col items-center"
        )}
      >
        {eyebrow ? <Eyebrow className={cn("mb-6", dark && "text-fog")}>{eyebrow}</Eyebrow> : null}
        <h2
          className={cn(
            "font-display text-[clamp(2.6rem,7vw,5.5rem)] uppercase leading-[0.92] tracking-[-0.01em]",
            align === "center" && "max-w-full",
            dark ? "text-fog" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-6 max-w-xl text-[15px] leading-relaxed",
              dark ? "text-fog/60" : "text-ink-soft"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div
          className={cn(
            "shrink-0 min-w-0",
            align === "center" && "flex w-full justify-center sm:w-auto"
          )}
        >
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
  "group inline-flex items-center justify-center gap-3 whitespace-nowrap font-sans text-[11px] font-extrabold uppercase tracking-[0.24em] transition-all duration-300";
const btnSizes = {
  md: "px-7 py-[15px]",
  lg: "px-9 py-4",
};
const btnVariants = {
  primary: "bg-sun text-white hover:bg-sun-deep",
  dark: "bg-ink text-fog hover:bg-black",
  outline: "border border-ink/70 text-ink hover:bg-ink hover:text-fog",
  ghost:
    "border-b border-ink/30 px-0 py-1 tracking-[0.3em] text-ink hover:border-sun hover:text-sun",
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
        <span
          className="text-base leading-none transition-transform duration-300 group-hover:translate-x-1.5"
          aria-hidden
        >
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

/** Reusable props for a scroll-driven element */
export function Swatch({
  color,
  className,
  ...rest
}: { color: string } & ComponentProps<"span">) {
  return (
    <span
      title={color}
      aria-hidden
      className={cn("inline-block h-4 w-4 rounded-full border border-black/15", className)}
      style={{ backgroundColor: color }}
      {...rest}
    />
  );
}