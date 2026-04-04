import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function FormSection({
  title,
  description,
  defaultOpen = true,
  children,
}: {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-[1.45rem] border border-border bg-white/82 px-4 py-4 md:px-5"
    >
      <summary className="cursor-pointer">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-ink">{title}</h3>
            {description ? (
              <p className="text-sm leading-6 text-muted">{description}</p>
            ) : null}
          </div>
          <span
            className={cn(
              "mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-strong text-lg font-semibold text-muted transition-transform",
              "group-open:rotate-45",
            )}
          >
            +
          </span>
        </div>
      </summary>
      <div className="mt-5 space-y-4">{children}</div>
    </details>
  );
}
