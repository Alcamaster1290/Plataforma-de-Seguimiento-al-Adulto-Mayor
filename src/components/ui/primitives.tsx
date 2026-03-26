import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils/cn";

export function Button({
  className,
  tone = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const tones = {
    primary:
      "bg-accent text-white shadow-sm hover:bg-accent-strong focus-visible:outline-accent",
    secondary:
      "bg-surface text-ink ring-1 ring-inset ring-border hover:bg-surface-strong focus-visible:outline-accent",
    ghost:
      "bg-transparent text-ink hover:bg-accent-soft focus-visible:outline-accent",
    danger:
      "bg-danger text-white hover:opacity-90 focus-visible:outline-danger",
  };

  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

export function Panel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "surface-shadow rounded-[1.65rem] border border-border bg-surface p-5 md:p-6",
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
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-surface-strong text-muted",
    accent: "bg-accent-soft text-accent-strong",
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
        "min-h-11 w-full rounded-2xl border border-border bg-white/70 px-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent focus:bg-white",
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
        "min-h-11 w-full rounded-2xl border border-border bg-white/70 px-4 text-sm text-ink outline-none transition focus:border-accent focus:bg-white",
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
        "min-h-28 w-full rounded-3xl border border-border bg-white/70 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent focus:bg-white",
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
}: {
  label: string;
  value: string | number;
  detail: string;
  tone?: "accent" | "warning" | "danger" | "success";
}) {
  const tones = {
    accent: "from-accent-soft to-white",
    warning: "from-warning-soft to-white",
    danger: "from-danger-soft to-white",
    success: "from-success-soft to-white",
  };

  return (
    <Panel className={cn("bg-gradient-to-br", tones[tone])}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-4 font-display text-4xl font-semibold text-ink">{value}</p>
      <p className="mt-2 text-sm text-muted">{detail}</p>
    </Panel>
  );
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
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted">
          Sin actividad relevante
        </p>
        <div className="space-y-2">
          <h3 className="font-display text-2xl text-ink">{title}</h3>
          <p className="max-w-xl text-sm leading-6 text-muted">{description}</p>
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
        <div className="h-28 rounded-[1.25rem] bg-surface-strong" />
      </div>
    </Panel>
  );
}
