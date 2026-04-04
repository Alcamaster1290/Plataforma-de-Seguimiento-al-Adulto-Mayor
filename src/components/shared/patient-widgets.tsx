import Link from "next/link";
import { buttonStyles } from "@/components/ui/primitives";
import { alertSeverityLabels, taskPriorityLabels } from "@/lib/domain/labels";
import type {
  AlertSummary,
  TaskSummary,
  TimelineEntry,
} from "@/lib/selectors/queries";
import { formatDate, formatDateTime } from "@/lib/utils/format";
import { Badge, EmptyState, Panel } from "@/components/ui/primitives";

export function TimelineList({
  items,
  emptyTitle = "Aún no hay eventos",
  emptyDescription = "Últimos registros aquí.",
}: {
  items: TimelineEntry[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="grid gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0 md:grid-cols-[160px_1fr]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {item.label}
              </p>
              <p className="mt-1 text-sm text-muted">{formatDateTime(item.timestamp)}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="text-sm leading-6 text-muted">{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </Panel>
  );
}

export function MedicationList({
  items,
  compact = false,
}: {
  items: Array<{
    id: string;
    name: string;
    dosage: string;
    schedule: string;
    instructions?: string;
  }>;
  compact?: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sin medicación activa"
        description="Todavía no hay medicamentos activos."
      />
    );
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="border-b border-border pb-4 last:border-b-0 last:pb-0"
          >
            <h3 className="text-base font-semibold text-ink">{item.name}</h3>
            <p className="mt-1 text-sm text-muted">
              {item.dosage} · {item.schedule}
            </p>
            {!compact && item.instructions ? (
              <p className="mt-2 text-sm leading-6 text-muted">{item.instructions}</p>
            ) : null}
          </article>
        ))}
      </div>
    </Panel>
  );
}

export function MeasurementGrid({
  items,
}: {
  items: Array<{
    id: string;
    label: string;
    value: string;
    unit?: string | null;
    measuredAt: string;
  }>;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sin mediciones recientes"
        description="Nuevos valores aquí."
      />
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-xl border border-border bg-white/70 px-4 py-3"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {item.label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-ink">
            {item.value}
            {item.unit ? (
              <span className="ml-1 text-sm font-normal text-muted">
                {item.unit}
              </span>
            ) : null}
          </p>
          <p className="mt-1 text-xs text-muted">{formatDate(item.measuredAt)}</p>
        </div>
      ))}
    </div>
  );
}

export function AlertList({
  items,
  showPatientName = true,
}: {
  items: AlertSummary[];
  showPatientName?: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sin alertas abiertas"
        description="No hay alertas activas."
      />
    );
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article key={item.id} className="space-y-2 border-b border-border pb-4 last:border-b-0 last:pb-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={item.severity === "critical" || item.severity === "high" ? "danger" : "warning"}>
                {alertSeverityLabels[item.severity]}
              </Badge>
              {showPatientName ? (
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  {item.patientName}
                </span>
              ) : null}
            </div>
            <h3 className="text-base font-semibold text-ink">{item.title}</h3>
            <p className="text-sm leading-6 text-muted">{item.description}</p>
            <p className="text-xs text-muted">{formatDateTime(item.createdAt)}</p>
          </article>
        ))}
      </div>
    </Panel>
  );
}

export function TaskList({
  items,
  actionLabel,
  actionHref,
}: {
  items: TaskSummary[];
  actionLabel?: string;
  actionHref?: (item: TaskSummary) => string;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No hay tareas pendientes"
        description="Las nuevas tareas aparecerán aquí."
      />
    );
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-[1.35rem] border border-border bg-white/82 p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={item.priority === "urgent" ? "danger" : item.priority === "attention" ? "warning" : "neutral"}>
                {taskPriorityLabels[item.priority]}
              </Badge>
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {item.patientName}
              </span>
            </div>
            <h3 className="mt-3 text-base font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
            <p className="mt-3 text-sm text-muted">Vence {formatDateTime(item.dueDate)}</p>
            {actionLabel && actionHref ? (
              <Link
                href={actionHref(item)}
                className={`mt-4 w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
              >
                {actionLabel}
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </Panel>
  );
}
