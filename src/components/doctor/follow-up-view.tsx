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

function RecordField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.05rem] border border-border bg-white/78 px-4 py-3">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold leading-6 text-ink">{value}</p>
    </div>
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
        description="Revisa el paciente seleccionado o vuelve al dashboard medico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <div className="space-y-6">
        <Panel className="bg-gradient-to-br from-white to-danger-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger">
            Nota de evolucion HCE
          </p>
          <h2 className="mt-3 font-display text-4xl text-ink">{profile.patientName}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Registro de evolucion, conducta y proxima revision.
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
            Cabecera clinica
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <RecordField label="DNI" value={profile.nationalId} />
            <RecordField label="Sexo" value={sexLabels[profile.sex]} />
            <RecordField label="Edad" value={`${profile.age} anos`} />
            <RecordField label="Nacimiento" value={formatDate(profile.birthDate)} />
            <RecordField label="Ultimo control" value={formatDateTime(profile.lastReviewAt)} />
            <RecordField label="Proxima revision" value={formatDateTime(profile.nextReviewAt)} />
          </div>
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
              La ficha HCE ya refleja la evolucion, las tareas y las alertas.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className={buttonStyles({ tone: "primary" })}
              >
                Volver a ficha
              </Link>
              <Link
                href="/caregiver/dashboard"
                className={buttonStyles({ tone: "secondary" })}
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
          title="Motivo y evolucion"
          description="Contacto, sintomas, hallazgos y conducta."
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
            placeholder="Adherencia a tratamiento y recomendaciones"
          />
          <Textarea
            value={form.observations}
            onChange={(event) =>
              setForm((current) => ({ ...current, observations: event.target.value }))
            }
            placeholder="Hallazgos u observaciones"
          />
          <Textarea
            value={form.clinicalDecision}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                clinicalDecision: event.target.value,
              }))
            }
            placeholder="Conducta clinica"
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
          title="Conducta para cuidador"
          description="Indica tarea solo si requiere una accion operativa."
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
                placeholder="Actividad solicitada al cuidador"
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
                placeholder="Indicaciones para el cuidador"
              />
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
                placeholder="Titulo de la alerta"
              />
              <Textarea
                value={form.alertDescription}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    alertDescription: event.target.value,
                  }))
                }
                placeholder="Justificacion y accion esperada"
              />
            </div>
          ) : null}
        </FormSection>

        <div className="sticky bottom-4 z-10 rounded-[1.5rem] border border-border bg-white/90 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted">
              Guarda la nota de evolucion y actualiza la HCE.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                tone="secondary"
                onClick={suggestWithClaude}
                disabled={suggesting}
              >
                {suggesting ? "Redactando..." : "Redactar con Claude"}
              </Button>
              <Button type="submit">Guardar seguimiento</Button>
              <Link
                href={`/doctor/patients/${patientId}`}
                className={buttonStyles({ tone: "secondary" })}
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
