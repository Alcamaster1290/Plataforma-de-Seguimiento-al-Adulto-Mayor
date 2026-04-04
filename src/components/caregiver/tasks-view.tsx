"use client";

import Link from "next/link";
import { TaskList } from "@/components/shared/patient-widgets";
import { EmptyState, LoadingPanel, Panel, buttonStyles } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getTasksForCaregiver } from "@/lib/selectors/queries";

export function CaregiverTasksView() {
  const { state, session, hydrated } = useDemoData();
  const caregiverId = session.caregiverId ?? state.caregivers[0]?.id;
  const tasks = caregiverId ? getTasksForCaregiver(state, caregiverId) : [];

  if (!hydrated) return <LoadingPanel />;

  if (!caregiverId) {
    return (
      <EmptyState
        title="No se encontro cuidador activo"
        description="Selecciona un perfil demo y vuelve a intentar."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-white/84">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-success">
              Tareas del cuidador
            </p>
            <h2 className="mt-3 font-display text-4xl text-ink">Tareas del día</h2>
            <p className="mt-3 text-sm leading-6 text-muted">Pendientes primero. Registros recientes debajo.</p>
          </div>
          <Link href="/caregiver/dashboard" className={buttonStyles({ tone: "secondary" })}>
            Volver al panel
          </Link>
        </div>
      </Panel>

      <TaskList
        items={tasks}
        actionLabel="Registrar"
        actionHref={(item) => `/caregiver/report/${item.patientId}`}
      />
    </div>
  );
}
