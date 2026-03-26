"use client";

import Link from "next/link";
import { useState } from "react";
import { FormSection } from "@/components/shared/form-section";
import { Badge, Button, EmptyState, Input, LoadingPanel, Panel, Select, Textarea } from "@/components/ui/primitives";
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";

export function DoctorAssessmentView({ patientId }: { patientId: string }) {
  const { state, session, hydrated, createAssessment } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    type: "reassessment" as const,
    assessmentDate: "2026-03-25T09:30",
    summary: profile?.baselineStatus ?? "",
    antecedents: profile?.conditions.join(", ") ?? "",
    functionalDependency: profile?.functionalStatus ?? "",
    fallRisk: profile?.alarmSignals.join(", ") ?? "",
    cognition: profile?.cognitiveStatus ?? "",
    affectiveState: profile?.affectiveStatus ?? "",
    socialSupport: profile?.socialStatus ?? "",
    nutrition: profile?.nutritionStatus ?? "",
    geriatricSyndromes: profile?.alarmSignals.join(", ") ?? "",
    vitalSigns:
      profile?.measurements
        .map((item) => `${item.label}: ${item.value}${item.unit ? ` ${item.unit}` : ""}`)
        .join(" · ") ?? "",
    followUpPlan: profile?.carePlanSummary ?? "",
    controlFrequency: "Semanal",
    riskLevel: profile?.riskLevel ?? "medium",
    dependencyLevel: profile?.dependencyLevel ?? "partial",
    nextReviewAt: "2026-04-01T09:00",
  });

  if (!hydrated) return <LoadingPanel />;

  if (!profile || !doctorId) {
    return (
      <EmptyState
        title="No fue posible abrir la valoracion"
        description="Revisa el paciente seleccionado o vuelve al dashboard medico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <div className="space-y-6">
        <Panel className="bg-gradient-to-br from-white to-accent-soft">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Valoracion inicial / revaloracion
            </p>
            <h2 className="font-display text-4xl text-ink">{profile.patientName}</h2>
            <p className="text-sm leading-6 text-muted">
              Formulario compacto para actualizar situacion clinica, funcional y plan de seguimiento sin burocracia innecesaria.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Badge tone={profile.riskLevel === "critical" || profile.riskLevel === "high" ? "danger" : "warning"}>
              {riskLabels[profile.riskLevel]}
            </Badge>
            <Badge tone="neutral">{dependencyLabels[profile.dependencyLevel]}</Badge>
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Resumen actual
          </p>
          <div className="mt-4 space-y-4 text-sm leading-6 text-muted">
            <p>{profile.baselineStatus}</p>
            <p>
              <span className="font-semibold text-ink">Plan vigente:</span>{" "}
              {profile.carePlanSummary}
            </p>
            <p>
              <span className="font-semibold text-ink">Alarmas:</span>{" "}
              {profile.alarmSignals.join(", ")}
            </p>
          </div>
        </Panel>

        {saved ? (
          <Panel className="bg-success-soft">
            <p className="text-sm font-semibold text-success">Valoracion guardada en demo local.</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              La ficha del paciente ya refleja los cambios de riesgo, dependencia y plan.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Volver a la ficha
              </Link>
              <Link
                href={`/doctor/follow-up/${patientId}`}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white"
              >
                Registrar seguimiento
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          createAssessment({
            patientId,
            doctorId,
            ...form,
          });
          setSaved(true);
        }}
      >
        <FormSection
          title="Datos generales"
          description="Define tipo de valoracion, fecha y resumen clinico actual."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              value={form.type}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  type: event.target.value as typeof current.type,
                }))
              }
            >
              <option value="initial">Valoracion inicial</option>
              <option value="reassessment">Revaloracion</option>
            </Select>
            <Input
              type="datetime-local"
              value={form.assessmentDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, assessmentDate: event.target.value }))
              }
            />
          </div>
          <Textarea
            value={form.summary}
            onChange={(event) =>
              setForm((current) => ({ ...current, summary: event.target.value }))
            }
            placeholder="Sintesis del estado basal y objetivo clinico actual"
          />
          <Textarea
            value={form.antecedents}
            onChange={(event) =>
              setForm((current) => ({ ...current, antecedents: event.target.value }))
            }
            placeholder="Antecedentes relevantes"
          />
        </FormSection>

        <FormSection
          title="Valoracion geriatrica compacta"
          description="Bloques clinicamente utiles para el MVP sin formularios gigantes."
        >
          <Textarea
            value={form.functionalDependency}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                functionalDependency: event.target.value,
              }))
            }
            placeholder="Dependencia funcional basica"
          />
          <Textarea
            value={form.fallRisk}
            onChange={(event) =>
              setForm((current) => ({ ...current, fallRisk: event.target.value }))
            }
            placeholder="Riesgo de caidas"
          />
          <Textarea
            value={form.cognition}
            onChange={(event) =>
              setForm((current) => ({ ...current, cognition: event.target.value }))
            }
            placeholder="Cognicion basica"
          />
          <Textarea
            value={form.affectiveState}
            onChange={(event) =>
              setForm((current) => ({ ...current, affectiveState: event.target.value }))
            }
            placeholder="Estado afectivo"
          />
          <Textarea
            value={form.socialSupport}
            onChange={(event) =>
              setForm((current) => ({ ...current, socialSupport: event.target.value }))
            }
            placeholder="Soporte sociofamiliar"
          />
          <Textarea
            value={form.nutrition}
            onChange={(event) =>
              setForm((current) => ({ ...current, nutrition: event.target.value }))
            }
            placeholder="Nutricion basica"
          />
          <Textarea
            value={form.geriatricSyndromes}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                geriatricSyndromes: event.target.value,
              }))
            }
            placeholder="Sindromes geriatricos relevantes"
          />
          <Textarea
            value={form.vitalSigns}
            onChange={(event) =>
              setForm((current) => ({ ...current, vitalSigns: event.target.value }))
            }
            placeholder="Signos vitales basicos"
          />
        </FormSection>

        <FormSection
          title="Plan de seguimiento"
          description="Actualiza estratificacion y frecuencia operativa del seguimiento."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              value={form.riskLevel}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  riskLevel: event.target.value as typeof current.riskLevel,
                }))
              }
            >
              {Object.entries(riskLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Select
              value={form.dependencyLevel}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  dependencyLevel: event.target.value as typeof current.dependencyLevel,
                }))
              }
            >
              {Object.entries(dependencyLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Input
              value={form.controlFrequency}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  controlFrequency: event.target.value,
                }))
              }
              placeholder="Frecuencia de control"
            />
            <Input
              type="datetime-local"
              value={form.nextReviewAt}
              onChange={(event) =>
                setForm((current) => ({ ...current, nextReviewAt: event.target.value }))
              }
            />
          </div>
          <Textarea
            value={form.followUpPlan}
            onChange={(event) =>
              setForm((current) => ({ ...current, followUpPlan: event.target.value }))
            }
            placeholder="Plan de seguimiento"
          />
        </FormSection>

        <div className="sticky bottom-4 z-10 rounded-[1.5rem] border border-border bg-white/90 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted">
              El registro actualiza la ficha longitudinal y deja la proxima revision programada.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="submit">Guardar valoracion</Button>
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
