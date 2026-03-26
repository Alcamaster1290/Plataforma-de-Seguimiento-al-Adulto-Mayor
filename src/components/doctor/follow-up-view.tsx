"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FormSection } from "@/components/shared/form-section";
import { Badge, Button, EmptyState, Input, LoadingPanel, Panel, Select, Textarea } from "@/components/ui/primitives";
import { contactTypeLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getCaregiversForPatient, getPatientProfileView } from "@/lib/selectors/queries";

export function DoctorFollowUpView({ patientId }: { patientId: string }) {
  const { state, session, hydrated, createFollowUpEvent } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const caregivers = useMemo(
    () => getCaregiversForPatient(state, patientId),
    [patientId, state],
  );
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const doctorUserId =
    doctorId ? state.doctors.find((item) => item.id === doctorId)?.userId : undefined;

  const [saved, setSaved] = useState(false);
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
    taskDescription: "Registrar cumplimiento y cualquier cambio clinico relevante en domicilio.",
    taskPriority: "attention" as const,
    taskDueDate: "2026-03-26T18:00",
    taskInstructions: "Dejar comentario breve al finalizar y elevar alerta si hay empeoramiento.",
    caregiverId: caregivers[0]?.id ?? "",
    alertSeverity: "high" as const,
    alertCategory: "clinical" as const,
    alertTitle: "Cambio clinico que requiere seguimiento",
    alertDescription: "Validar sintomas nuevos y definir si necesita contacto anticipado.",
  });

  if (!hydrated) return <LoadingPanel />;

  if (!profile || !doctorId || !doctorUserId) {
    return (
      <EmptyState
        title="No fue posible abrir el seguimiento"
        description="Revisa el paciente seleccionado o vuelve al dashboard medico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-6">
        <Panel className="bg-gradient-to-br from-white to-danger-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger">
            Registro de seguimiento
          </p>
          <h2 className="mt-3 font-display text-4xl text-ink">{profile.patientName}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Contacto rapido para dejar trazabilidad, programar proxima revision, generar alertas y asignar tareas al cuidador.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.alerts.map((alert) => (
              <Badge key={alert.id} tone="danger">
                {alert.title}
              </Badge>
            ))}
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Contexto actual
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
            <p className="text-sm font-semibold text-success">
              Seguimiento guardado y sincronizado en la demo.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Si creaste tarea o alerta, ya deberian aparecer en la vista del cuidador y en la ficha del paciente.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Volver a ficha
              </Link>
              <Link
                href="/caregiver/dashboard"
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white"
              >
                Probar rol cuidador
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          createFollowUpEvent({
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
          title="Contacto y cambios"
          description="Completa el episodio de seguimiento en menos de cuatro minutos."
        >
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
          <Textarea
            value={form.changesSinceLast}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                changesSinceLast: event.target.value,
              }))
            }
            placeholder="Cambios desde el ultimo control"
          />
          <Textarea
            value={form.newSymptoms}
            onChange={(event) =>
              setForm((current) => ({ ...current, newSymptoms: event.target.value }))
            }
            placeholder="Sintomas nuevos"
          />
          <Textarea
            value={form.adherence}
            onChange={(event) =>
              setForm((current) => ({ ...current, adherence: event.target.value }))
            }
            placeholder="Adherencia a medicacion, ejercicios y recomendaciones"
          />
          <Textarea
            value={form.observations}
            onChange={(event) =>
              setForm((current) => ({ ...current, observations: event.target.value }))
            }
            placeholder="Observaciones"
          />
          <Textarea
            value={form.clinicalDecision}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                clinicalDecision: event.target.value,
              }))
            }
            placeholder="Decision clinica"
          />
          <Input
            type="datetime-local"
            value={form.nextReviewAt}
            onChange={(event) =>
              setForm((current) => ({ ...current, nextReviewAt: event.target.value }))
            }
          />
        </FormSection>

        <FormSection
          title="Tarea para cuidador"
          description="Convierte el seguimiento en una accion operativa concreta."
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
              <Input
                value={form.taskTitle}
                onChange={(event) =>
                  setForm((current) => ({ ...current, taskTitle: event.target.value }))
                }
                placeholder="Titulo de la tarea"
              />
              <Textarea
                value={form.taskDescription}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    taskDescription: event.target.value,
                  }))
                }
                placeholder="Que debe hacer el cuidador"
              />
              <div className="grid gap-4 md:grid-cols-2">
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
                  <option value="attention">Atencion</option>
                  <option value="urgent">Urgente</option>
                </Select>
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
              <Textarea
                value={form.taskInstructions}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    taskInstructions: event.target.value,
                  }))
                }
                placeholder="Indicaciones concretas para el cuidador"
              />
            </div>
          ) : null}
        </FormSection>

        <FormSection
          title="Alerta clinica"
          description="Activa alerta cuando el caso requiera visibilidad inmediata."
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
                <Select
                  value={form.alertCategory}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      alertCategory: event.target.value as typeof current.alertCategory,
                    }))
                  }
                >
                  <option value="clinical">Clinica</option>
                  <option value="adherence">Adherencia</option>
                  <option value="social">Social</option>
                  <option value="fall_risk">Caidas</option>
                  <option value="medication">Medicacion</option>
                </Select>
              </div>
              <Input
                value={form.alertTitle}
                onChange={(event) =>
                  setForm((current) => ({ ...current, alertTitle: event.target.value }))
                }
                placeholder="Titulo visible de la alerta"
              />
              <Textarea
                value={form.alertDescription}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    alertDescription: event.target.value,
                  }))
                }
                placeholder="Descripcion clinica y accion esperada"
              />
            </div>
          ) : null}
        </FormSection>

        <div className="sticky bottom-4 z-10 rounded-[1.5rem] border border-border bg-white/90 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted">
              Este episodio puede crear tarea y alerta en un mismo flujo.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="submit">Guardar seguimiento</Button>
              <Link
                href={`/doctor/patients/${patientId}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:bg-accent-soft"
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
