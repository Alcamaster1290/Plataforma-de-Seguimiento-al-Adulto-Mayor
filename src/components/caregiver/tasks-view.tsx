"use client";

import { TaskList } from "@/components/shared/patient-widgets";
import { EmptyState, LoadingPanel, Panel } from "@/components/ui/primitives";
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
      <Panel className="bg-gradient-to-br from-white to-success-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-success">
          Tareas del cuidador
        </p>
        <h2 className="mt-3 font-display text-4xl text-ink">Cola operativa</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Lista accionable de pendientes y completadas para el perfil demo actual.
        </p>
      </Panel>

      <TaskList
        items={tasks}
        actionLabel="Registrar"
        actionHref={(item) => `/caregiver/report/${item.patientId}`}
      />
    </div>
  );
}
