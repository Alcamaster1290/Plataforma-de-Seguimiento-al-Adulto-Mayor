import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export type ButtonTone =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "cta"
  | "whatsapp";
export type ButtonSize = "sm" | "md" | "lg";

export function buttonStyles({
  tone = "primary",
  size = "md",
  fullWidth = false,
}: {
  tone?: ButtonTone;
  size?: ButtonSize;
  fullWidth?: boolean;
} = {}) {
  const tones: Record<ButtonTone, string> = {
    primary:
      "rounded-2xl bg-primary text-white shadow-[0_22px_38px_-26px_rgba(8,145,178,0.7)] ring-1 ring-[rgba(8,145,178,0.2)] hover:-translate-y-[1px] hover:bg-primary-strong active:translate-y-0 focus-visible:outline-primary",
    secondary:
      "rounded-2xl bg-white/92 text-ink shadow-[0_16px_28px_-28px_rgba(20,34,62,0.45)] ring-1 ring-border hover:bg-white hover:text-primary-strong focus-visible:outline-primary",
    ghost:
      "rounded-2xl bg-transparent text-muted ring-1 ring-transparent hover:bg-white/88 hover:text-ink focus-visible:outline-primary",
    danger:
      "rounded-2xl bg-danger text-white shadow-[0_22px_38px_-26px_rgba(126,55,39,0.7)] ring-1 ring-[rgba(126,55,39,0.14)] hover:-translate-y-[1px] hover:brightness-[1.04] active:translate-y-0 focus-visible:outline-danger",
    cta:
      "rounded-2xl bg-accent-cta text-white shadow-[0_22px_38px_-26px_rgba(5,150,105,0.65)] ring-1 ring-[rgba(5,150,105,0.22)] hover:-translate-y-[1px] hover:bg-accent-cta-strong active:translate-y-0 focus-visible:outline-accent-cta",
    whatsapp:
      "rounded-2xl bg-[#25D366] text-white shadow-[0_22px_38px_-26px_rgba(37,211,102,0.7)] ring-1 ring-[rgba(37,211,102,0.24)] hover:-translate-y-[1px] hover:bg-[#1ebe5a] active:translate-y-0 focus-visible:outline-[#25D366]",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-11 px-4 text-sm",
    md: "min-h-12 px-5 text-sm",
    lg: "min-h-14 px-6 text-[0.95rem]",
  };

  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 text-center font-semibold leading-none tracking-[0.01em] no-underline whitespace-nowrap transition duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
    tones[tone],
    sizes[size],
    fullWidth && "w-full",
  );
}

export function Button({
  className,
  tone = "primary",
  size = "md",
  fullWidth = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: ButtonTone;
  size?: ButtonSize;
  fullWidth?: boolean;
}) {
  return (
    <button
      className={cn(
        buttonStyles({ tone, size, fullWidth }),
        className,
      )}
      {...props}
    />
  );
}

export function Panel({
  className,
  children,
  id,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "surface-shadow rounded-[1.65rem] border border-border/90 bg-white/82 p-5 backdrop-blur md:p-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "primary" | "success" | "warning" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-strong text-muted",
    accent: "bg-primary-soft text-primary-strong",
    primary: "bg-primary-soft text-primary-strong",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-[0.02em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function FieldLabel({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <label className="space-y-1">
      <span className="block text-sm font-semibold text-ink">{title}</span>
      {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "min-h-11 w-full rounded-lg border border-border bg-white/70 px-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent focus:bg-white",
        "min-h-12 rounded-2xl bg-white/88",
        props.className,
      )}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "min-h-11 w-full rounded-lg border border-border bg-white/70 px-4 text-sm text-ink outline-none transition focus:border-accent focus:bg-white",
        "min-h-12 rounded-2xl bg-white/88",
        props.className,
      )}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-28 w-full rounded-xl border border-border bg-white/70 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent focus:bg-white",
        "rounded-[1.35rem] bg-white/88",
        props.className,
      )}
    />
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "accent",
  href,
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: "accent" | "warning" | "danger" | "success";
  href?: string;
}) {
  const tones = {
    accent: "from-accent-soft via-white to-white",
    warning: "from-warning-soft via-white to-white",
    danger: "from-danger-soft via-white to-white",
    success: "from-success-soft via-white to-white",
  };

  const className = cn(
    "surface-shadow rounded-[1.65rem] border border-border/90 bg-white/82 p-5 backdrop-blur md:p-6",
    "overflow-hidden bg-gradient-to-br",
    tones[tone],
    href && "transition hover:-translate-y-px hover:border-accent hover:shadow-md cursor-pointer",
  );

  const inner = (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-4 text-3xl font-semibold text-ink md:text-4xl">{value}</p>
      {detail ? <p className="mt-2 text-sm leading-6 text-muted">{detail}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }

  return <section className={className}>{inner}</section>;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Panel className="border-dashed bg-transparent">
      <div className="flex flex-col gap-3">
        <div className="space-y-2">
          <h3 className="font-display text-2xl text-ink">{title}</h3>
          <p className="max-w-md text-sm leading-6 text-muted">{description}</p>
        </div>
        {action}
      </div>
    </Panel>
  );
}

export function LoadingPanel() {
  return (
    <Panel>
      <div className="space-y-4 animate-pulse">
        <div className="h-4 w-32 rounded-full bg-surface-strong" />
        <div className="h-10 w-2/3 rounded-full bg-surface-strong" />
        <div className="h-28 rounded-xl bg-surface-strong" />
      </div>
    </Panel>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-strong">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-3xl font-semibold leading-tight text-ink md:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-7 text-muted">{description}</p>
      ) : null}
    </div>
  );
}

export function ServiceCard({
  icon,
  title,
  description,
  href,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  href?: string;
  className?: string;
}) {
  const content = (
    <div
      className={cn(
        "surface-shadow group flex h-full flex-col gap-4 rounded-[1.65rem] border border-border/80 bg-white/92 p-6 transition",
        href && "hover:-translate-y-0.5 hover:border-primary/60 hover:bg-white cursor-pointer",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong transition group-hover:bg-primary group-hover:text-white"
      >
        {icon}
      </div>
      <div className="space-y-2">
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
      {href ? (
        <p className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-primary-strong">
          Conocer más
          <span aria-hidden="true">→</span>
        </p>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="h-full">
        {content}
      </Link>
    );
  }

  return content;
}
