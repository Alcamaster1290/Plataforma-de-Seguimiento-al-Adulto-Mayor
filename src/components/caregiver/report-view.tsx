"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FormSection } from "@/components/shared/form-section";
import { Badge, Button, EmptyState, Input, LoadingPanel, Panel, Select, Textarea } from "@/components/ui/primitives";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView, getTasksForCaregiver } from "@/lib/selectors/queries";

export function CaregiverReportView({ patientId }: { patientId: string }) {
  const { state, session, hydrated, reportIncident } = useDemoData();
  const caregiverId = session.caregiverId ?? state.caregivers[0]?.id;
  const profile = getPatientProfileView(state, patientId);
  const tasks = useMemo(
    () =>
      caregiverId
        ? getTasksForCaregiver(state, caregiverId).filter(
            (task) => task.patientId === patientId && task.status === "pending",
          )
        : [],
    [caregiverId, patientId, state],
  );
  const caregiverUserId = caregiverId
    ? state.caregivers.find((item) => item.id === caregiverId)?.userId
    : undefined;

  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    taskId: tasks[0]?.id ?? "",
    markTaskCompleted: Boolean(tasks[0]),
    symptom: "",
    incidentDescription: "",
    measurementType: "blood_pressure" as const,
    measurementValue: "",
    measurementUnit: "mmHg",
    comment: "",
    escalate: false,
    alertSeverity: "high" as const,
  });

  if (!hydrated) return <LoadingPanel />;

  if (!profile || !caregiverId || !caregiverUserId) {
    return (
      <EmptyState
        title="No fue posible abrir el registro rapido"
        description="Selecciona un paciente valido desde el dashboard del cuidador."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <div className="space-y-6">
        <Panel className="bg-gradient-to-br from-white to-warning-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-warning">
            Registro rapido
          </p>
          <h2 className="mt-3 font-display text-4xl text-ink">{profile.patientName}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Confirma tareas, reporta sintomas, registra una medicion simple y deja comentario para el medico.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.alarmSignals.map((signal) => (
              <Badge key={signal} tone="warning">
                {signal}
              </Badge>
            ))}
          </div>
        </Panel>

        {saved ? (
          <Panel className="bg-success-soft">
            <p className="text-sm font-semibold text-success">
              Registro enviado a la demo local.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              La incidencia ya aparece en la timeline del paciente y, si la elevaste, como alerta activa.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/caregiver/patients/${patientId}`}
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Ver paciente
              </Link>
              <Link
                href="/patient/home"
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white"
              >
                Cambiar a rol paciente
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          reportIncident({
            patientId,
            caregiverId,
            createdByUserId: caregiverUserId,
            symptom: form.symptom,
            incidentDescription: form.incidentDescription,
            comment: form.comment,
            taskId: form.taskId || undefined,
            markTaskCompleted: form.markTaskCompleted,
            measurementType: form.measurementValue ? form.measurementType : undefined,
            measurementValue: form.measurementValue || undefined,
            measurementUnit: form.measurementUnit || undefined,
            escalate: form.escalate,
            alertSeverity: form.alertSeverity,
          });
          setSaved(true);
        }}
      >
        <FormSection
          title="Tarea e incidencia"
          description="Marca cumplimiento o registra algo nuevo que el medico deba conocer."
        >
          <Select
            value={form.taskId}
            onChange={(event) =>
              setForm((current) => ({ ...current, taskId: event.target.value }))
            }
          >
            <option value="">Sin tarea asociada</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </Select>
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={form.markTaskCompleted}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  markTaskCompleted: event.target.checked,
                }))
              }
            />
            Confirmar tarea como cumplida
          </label>
          <Input
            value={form.symptom}
            onChange={(event) =>
              setForm((current) => ({ ...current, symptom: event.target.value }))
            }
            placeholder="Sintoma nuevo o hallazgo principal"
          />
          <Textarea
            value={form.incidentDescription}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                incidentDescription: event.target.value,
              }))
            }
            placeholder="Describe la incidencia o el cumplimiento"
          />
          <Textarea
            value={form.comment}
            onChange={(event) =>
              setForm((current) => ({ ...current, comment: event.target.value }))
            }
            placeholder="Comentario adicional"
          />
        </FormSection>

        <FormSection
          title="Medicion basica"
          description="Opcional. Registra un valor rapido si ayuda a contextualizar el reporte."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Select
              value={form.measurementType}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  measurementType: event.target.value as typeof current.measurementType,
                }))
              }
            >
              <option value="blood_pressure">Presion arterial</option>
              <option value="glucose">Glucosa</option>
              <option value="weight">Peso</option>
              <option value="oxygen">Saturacion O2</option>
              <option value="temperature">Temperatura</option>
            </Select>
            <Input
              value={form.measurementValue}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  measurementValue: event.target.value,
                }))
              }
              placeholder="Valor"
            />
            <Input
              value={form.measurementUnit}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  measurementUnit: event.target.value,
                }))
              }
              placeholder="Unidad"
            />
          </div>
        </FormSection>

        <FormSection
          title="Escalamiento"
          description="Activa una alerta si consideras que el medico debe revisar el caso pronto."
        >
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={form.escalate}
              onChange={(event) =>
                setForm((current) => ({ ...current, escalate: event.target.checked }))
              }
            />
            Elevar como alerta al medico
          </label>
          {form.escalate ? (
            <Select
              value={form.alertSeverity}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  alertSeverity: event.target.value as typeof current.alertSeverity,
                }))
              }
            >
              <option value="medium">Moderada</option>
              <option value="high">Alta</option>
              <option value="critical">Critica</option>
            </Select>
          ) : null}
        </FormSection>

        <div className="sticky bottom-4 z-10 rounded-[1.5rem] border border-border bg-white/90 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted">
              El reporte actualiza timeline, tareas y alertas del MVP.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="submit">Guardar registro</Button>
              <Link
                href={`/caregiver/patients/${patientId}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-success hover:bg-success-soft"
              >
                Cancelar
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
