"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FormSection } from "@/components/shared/form-section";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  LoadingPanel,
  Panel,
  Select,
  Textarea,
  buttonStyles,
} from "@/components/ui/primitives";
import { contactTypeLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getCaregiversForPatient, getPatientProfileView } from "@/lib/selectors/queries";
import { formatDate, formatDateTime } from "@/lib/utils/format";

const sexLabels = {
  female: "Femenino",
  male: "Masculino",
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
      {children}
    </p>
  );
}

export function DoctorFollowUpView({ patientId }: { patientId: string }) {
  const { state, session, hydrated, createFollowUpEvent } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const caregivers = useMemo(() => getCaregiversForPatient(state, patientId), [patientId, state]);
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const doctorUserId =
    doctorId ? state.doctors.find((item) => item.id === doctorId)?.userId : undefined;

  const [saved, setSaved] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [createTask, setCreateTask] = useState(true);
  const [createAlert, setCreateAlert] = useState(profile?.alerts.length === 0);
  const [form, setForm] = useState({
    contactType: "call" as const,
    changesSinceLast: "",
    newSymptoms: "",
    adherence: "",
    observations: "",
    clinicalDecision: "",
    nextReviewAt: "2026-03-31T09:00",
    taskTitle: "Confirmar tarea de seguimiento domiciliario",
    taskDescription: "Registrar cumplimiento y cualquier cambio clínico relevante en domicilio.",
    taskPriority: "attention" as const,
    taskDueDate: "2026-03-26T18:00",
    taskInstructions: "Dejar comentario breve al finalizar y elevar alerta si hay empeoramiento.",
    caregiverId: caregivers[0]?.id ?? "",
    alertSeverity: "high" as const,
    alertCategory: "clinical" as const,
    alertTitle: "Cambio clínico que requiere seguimiento",
    alertDescription: "Validar síntomas nuevos y definir si necesita contacto anticipado.",
  });

  async function suggestWithClaude() {
    if (!profile) return;
    setSuggesting(true);
    try {
      const response = await fetch("/api/follow-ups/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: {
            changesSinceLast: form.changesSinceLast,
            newSymptoms: form.newSymptoms,
            adherence: form.adherence,
          },
          patientContext: profile,
        }),
      });
      const data = await response.json();
      if (data.observations || data.clinicalDecision) {
        setForm((current) => ({ ...current, ...data }));
      }
    } finally {
      setSuggesting(false);
    }
  }

  if (!hydrated) return <LoadingPanel />;

  if (!profile || !doctorId || !doctorUserId) {
    return (
      <EmptyState
        title="No fue posible abrir el seguimiento"
        description="Revisa el paciente seleccionado o vuelve al dashboard médico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <div className="space-y-6">
        <Panel className="bg-white/84">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Nota de evolución
          </p>
          <h2 className="mt-3 font-display text-4xl text-ink">{profile.patientName}</h2>
          {profile.alerts.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.alerts.map((alert) => (
                <Badge key={alert.id} tone="danger">
                  {alert.title}
                </Badge>
              ))}
            </div>
          ) : null}
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Cabecera clínica
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">DNI</dt>
              <dd className="mt-1 font-semibold text-ink">{profile.nationalId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Sexo</dt>
              <dd className="mt-1 font-semibold text-ink">{sexLabels[profile.sex]}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Edad</dt>
              <dd className="mt-1 font-semibold text-ink">{profile.age} años</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Nacimiento</dt>
              <dd className="mt-1 font-semibold text-ink">{formatDate(profile.birthDate)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Último control</dt>
              <dd className="mt-1 font-semibold text-ink">{formatDateTime(profile.lastReviewAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Próxima revisión</dt>
              <dd className="mt-1 font-semibold text-ink">{formatDateTime(profile.nextReviewAt)}</dd>
            </div>
          </dl>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Resumen previo
          </p>
          <div className="mt-4 space-y-4 text-sm leading-6 text-muted">
            <p>{profile.carePlanSummary}</p>
            <p>
              <span className="font-semibold text-ink">Alarmas vigentes:</span>{" "}
              {profile.alarmSignals.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-ink">Cuidadores:</span>{" "}
              {profile.caregivers.map((item) => item.fullName).join(", ")}
            </p>
          </div>
        </Panel>

        {saved ? (
          <Panel className="bg-success-soft">
            <p className="text-sm font-semibold text-success">Nota guardada.</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              La ficha HCE ya refleja la evolución, las tareas y las alertas.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
              >
                Volver a ficha
              </Link>
              <Link
                href="/caregiver/dashboard"
                className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
              >
                Probar rol cuidador
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>

      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await createFollowUpEvent({
            patientId,
            doctorId,
            createdByUserId: doctorUserId,
            contactType: form.contactType,
            changesSinceLast: form.changesSinceLast,
            newSymptoms: form.newSymptoms,
            adherence: form.adherence,
            observations: form.observations,
            clinicalDecision: form.clinicalDecision,
            nextReviewAt: form.nextReviewAt,
            task:
              createTask && form.caregiverId
                ? {
                    caregiverId: form.caregiverId,
                    title: form.taskTitle,
                    description: form.taskDescription,
                    priority: form.taskPriority,
                    dueDate: form.taskDueDate,
                    instructions: form.taskInstructions,
                  }
                : undefined,
            alert: createAlert
              ? {
                  severity: form.alertSeverity,
                  category: form.alertCategory,
                  title: form.alertTitle,
                  description: form.alertDescription,
                }
              : undefined,
          });
          setSaved(true);
        }}
      >
        <FormSection
          title="Motivo y evolución"
          description="Contacto, síntomas, hallazgos y conducta."
        >
          <div>
            <FieldLabel>Tipo de contacto</FieldLabel>
            <Select
              value={form.contactType}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  contactType: event.target.value as typeof current.contactType,
                }))
              }
            >
              {Object.entries(contactTypeLabels)
                .filter(([value]) => value !== "caregiver_report" && value !== "patient_report")
                .map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
            </Select>
          </div>
          <div>
            <FieldLabel>Cambios desde el último control</FieldLabel>
            <Textarea
              value={form.changesSinceLast}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  changesSinceLast: event.target.value,
                }))
              }
              placeholder="Evolución clínica, cambios en el estado general"
            />
          </div>
          <div>
            <FieldLabel>Síntomas nuevos</FieldLabel>
            <Textarea
              value={form.newSymptoms}
              onChange={(event) =>
                setForm((current) => ({ ...current, newSymptoms: event.target.value }))
              }
              placeholder="Síntomas reportados por el paciente o el cuidador"
            />
          </div>
          <div>
            <FieldLabel>Adherencia al tratamiento</FieldLabel>
            <Textarea
              value={form.adherence}
              onChange={(event) =>
                setForm((current) => ({ ...current, adherence: event.target.value }))
              }
              placeholder="Cumplimiento de medicación y recomendaciones"
            />
          </div>
          <div>
            <FieldLabel>Hallazgos u observaciones</FieldLabel>
            <Textarea
              value={form.observations}
              onChange={(event) =>
                setForm((current) => ({ ...current, observations: event.target.value }))
              }
              placeholder="Notas clínicas del médico durante el contacto"
            />
          </div>
          <div>
            <FieldLabel>Conducta clínica</FieldLabel>
            <Textarea
              value={form.clinicalDecision}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  clinicalDecision: event.target.value,
                }))
              }
              placeholder="Decisión médica, ajustes de tratamiento, derivaciones"
            />
          </div>
          <div>
            <FieldLabel>Próxima revisión</FieldLabel>
            <Input
              type="datetime-local"
              value={form.nextReviewAt}
              onChange={(event) =>
                setForm((current) => ({ ...current, nextReviewAt: event.target.value }))
              }
            />
          </div>
        </FormSection>

        <FormSection
          title="Conducta para cuidador"
          description="Indica tarea solo si requiere una acción operativa."
        >
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={createTask}
              onChange={(event) => setCreateTask(event.target.checked)}
            />
            Crear tarea para cuidador
          </label>
          {createTask ? (
            <div className="space-y-4">
              <div>
                <FieldLabel>Cuidador asignado</FieldLabel>
                <Select
                  value={form.caregiverId}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      caregiverId: event.target.value,
                    }))
                  }
                >
                  {caregivers.map((caregiver) => (
                    <option key={caregiver.id} value={caregiver.id}>
                      {caregiver.fullName}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <FieldLabel>Título de la tarea</FieldLabel>
                <Input
                  value={form.taskTitle}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, taskTitle: event.target.value }))
                  }
                  placeholder="Descripción breve de la tarea"
                />
              </div>
              <div>
                <FieldLabel>Actividad solicitada</FieldLabel>
                <Textarea
                  value={form.taskDescription}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      taskDescription: event.target.value,
                    }))
                  }
                  placeholder="Qué debe hacer el cuidador"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <FieldLabel>Prioridad</FieldLabel>
                  <Select
                    value={form.taskPriority}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        taskPriority: event.target.value as typeof current.taskPriority,
                      }))
                    }
                  >
                    <option value="routine">Rutina</option>
                    <option value="attention">Atención</option>
                    <option value="urgent">Urgente</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Fecha límite</FieldLabel>
                  <Input
                    type="datetime-local"
                    value={form.taskDueDate}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        taskDueDate: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Indicaciones para el cuidador</FieldLabel>
                <Textarea
                  value={form.taskInstructions}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      taskInstructions: event.target.value,
                    }))
                  }
                  placeholder="Instrucciones específicas o condiciones de escalada"
                />
              </div>
            </div>
          ) : null}
        </FormSection>

        <FormSection
          title="Alerta y visibilidad"
          description="Abre alerta solo si el caso necesita seguimiento activo."
        >
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={createAlert}
              onChange={(event) => setCreateAlert(event.target.checked)}
            />
            Generar alerta activa
          </label>
          {createAlert ? (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <FieldLabel>Severidad</FieldLabel>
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
                    <option value="critical">Crítica</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Categoría</FieldLabel>
                  <Select
                    value={form.alertCategory}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        alertCategory: event.target.value as typeof current.alertCategory,
                      }))
                    }
                  >
                    <option value="clinical">Clínica</option>
                    <option value="adherence">Adherencia</option>
                    <option value="social">Social</option>
                    <option value="fall_risk">Caídas</option>
                    <option value="medication">Medicación</option>
                  </Select>
                </div>
              </div>
              <div>
                <FieldLabel>Título de la alerta</FieldLabel>
                <Input
                  value={form.alertTitle}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, alertTitle: event.target.value }))
                  }
                  placeholder="Descripción breve del motivo"
                />
              </div>
              <div>
                <FieldLabel>Justificación y acción esperada</FieldLabel>
                <Textarea
                  value={form.alertDescription}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      alertDescription: event.target.value,
                    }))
                  }
                  placeholder="Contexto clínico y qué se espera resolver"
                />
              </div>
            </div>
          ) : null}
        </FormSection>

        <div className="sticky bottom-20 z-10 rounded-[1.5rem] border border-border bg-white/92 p-4 shadow-lg backdrop-blur lg:bottom-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="submit" className="w-full sm:w-auto">Guardar seguimiento</Button>
            <Button
              type="button"
              tone="ghost"
              onClick={suggestWithClaude}
              disabled={suggesting}
              className="w-full sm:w-auto"
            >
              {suggesting ? "Redactando..." : "Redactar con Claude"}
            </Button>
            <Link
              href={`/doctor/patients/${patientId}`}
              className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
            >
              Cancelar
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
