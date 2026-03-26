import Link from "next/link";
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
  emptyTitle = "Aun no hay eventos",
  emptyDescription = "Cuando se registren seguimientos, tareas o alertas apareceran en esta linea de tiempo.",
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
        title="Sin medicacion activa"
        description="El plan actual aun no incluye medicamentos activos registrados."
      />
    );
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="grid gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0 md:grid-cols-[1fr_auto]"
          >
            <div>
              <h3 className="text-base font-semibold text-ink">{item.name}</h3>
              <p className="text-sm text-muted">
                {item.dosage} · {item.schedule}
              </p>
              {!compact && item.instructions ? (
                <p className="mt-2 text-sm leading-6 text-muted">{item.instructions}</p>
              ) : null}
            </div>
            <Badge tone="accent">Activa</Badge>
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
        description="Cuando cuidador o paciente registren valores apareceran aqui."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Panel key={item.id}>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            {item.label}
          </p>
          <p className="mt-4 font-display text-3xl text-ink">
            {item.value}
            {item.unit ? (
              <span className="ml-2 font-sans text-sm font-semibold text-muted">
                {item.unit}
              </span>
            ) : null}
          </p>
          <p className="mt-2 text-sm text-muted">{formatDate(item.measuredAt)}</p>
        </Panel>
      ))}
    </div>
  );
}

export function AlertList({ items }: { items: AlertSummary[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sin alertas abiertas"
        description="La red operativa no tiene alertas activas para este segmento."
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
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                {item.patientName}
              </span>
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
        description="Las tareas creadas por el medico o por la coordinacion apareceran aqui."
      />
    );
  }

  return (
    <Panel>
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-[1.25rem] border border-border bg-white/75 p-4"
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
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
              <span>Vence {formatDateTime(item.dueDate)}</span>
              <span>Estado: {item.status}</span>
            </div>
            {actionLabel && actionHref ? (
              <Link
                href={actionHref(item)}
                className="mt-4 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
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
