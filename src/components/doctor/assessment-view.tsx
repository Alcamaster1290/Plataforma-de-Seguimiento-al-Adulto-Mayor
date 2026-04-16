"use client";

import Link from "next/link";
import { useState } from "react";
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
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientProfileView } from "@/lib/selectors/queries";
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

export function DoctorAssessmentView({ patientId }: { patientId: string }) {
  const { state, session, hydrated, createAssessment } = useDemoData();
  const profile = getPatientProfileView(state, patientId);
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const [saved, setSaved] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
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
        .join(" / ") ?? "",
    followUpPlan: profile?.carePlanSummary ?? "",
    controlFrequency: "Semanal",
    riskLevel: profile?.riskLevel ?? "medium",
    dependencyLevel: profile?.dependencyLevel ?? "partial",
    nextReviewAt: "2026-04-01T09:00",
  });

  async function suggestWithClaude() {
    if (!profile) return;
    setSuggesting(true);
    try {
      const response = await fetch("/api/assessments/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form, patientContext: profile }),
      });
      const data = await response.json();
      if (data.riskLevel || data.dependencyLevel || data.followUpPlan) {
        setForm((current) => ({ ...current, ...data }));
      }
    } finally {
      setSuggesting(false);
    }
  }

  if (!hydrated) return <LoadingPanel />;

  if (!profile || !doctorId) {
    return (
      <EmptyState
        title="No fue posible abrir la valoración"
        description="Revisa el paciente seleccionado o vuelve al dashboard médico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-6">
        <Panel className="bg-white/84">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Valoración estructurada
            </p>
            <h2 className="font-display text-4xl text-ink">{profile.patientName}</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge
              tone={
                profile.riskLevel === "critical" || profile.riskLevel === "high"
                  ? "danger"
                  : "warning"
              }
            >
              {riskLabels[profile.riskLevel]}
            </Badge>
            <Badge tone="neutral">{dependencyLabels[profile.dependencyLevel]}</Badge>
          </div>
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
            <p className="text-sm font-semibold text-success">Valoración guardada.</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              La ficha HCE ya refleja el nuevo resumen clínico y el plan.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
              >
                Volver a la ficha
              </Link>
              <Link
                href={`/doctor/follow-up/${patientId}`}
                className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
              >
                Nota de evolución
              </Link>
            </div>
          </Panel>
        ) : null}
      </div>

      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          await createAssessment({
            patientId,
            doctorId,
            ...form,
          });
          setSaved(true);
        }}
      >
        <FormSection title="Cabecera del registro" description="Tipo, fecha y resumen clínico.">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Tipo de valoración</FieldLabel>
              <Select
                value={form.type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    type: event.target.value as typeof current.type,
                  }))
                }
              >
                <option value="initial">Valoración inicial</option>
                <option value="reassessment">Revaloración</option>
              </Select>
            </div>
            <div>
              <FieldLabel>Fecha de valoración</FieldLabel>
              <Input
                type="datetime-local"
                value={form.assessmentDate}
                onChange={(event) =>
                  setForm((current) => ({ ...current, assessmentDate: event.target.value }))
                }
              />
            </div>
          </div>
          <div>
            <FieldLabel>Resumen clínico actual</FieldLabel>
            <Textarea
              value={form.summary}
              onChange={(event) =>
                setForm((current) => ({ ...current, summary: event.target.value }))
              }
              placeholder="Estado general del paciente en esta valoración"
            />
          </div>
          <div>
            <FieldLabel>Antecedentes relevantes</FieldLabel>
            <Textarea
              value={form.antecedents}
              onChange={(event) =>
                setForm((current) => ({ ...current, antecedents: event.target.value }))
              }
              placeholder="Condiciones, alergias, cirugías previas"
            />
          </div>
        </FormSection>

        <FormSection
          title="Valoración geriátrica"
          description="Dominios funcional, cognitivo, afectivo, social y nutricional."
        >
          <div>
            <FieldLabel>Dependencia funcional</FieldLabel>
            <Textarea
              value={form.functionalDependency}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  functionalDependency: event.target.value,
                }))
              }
              placeholder="Indice de Barthel, AVD, AIVD"
            />
          </div>
          <div>
              <FieldLabel>Riesgo de caídas</FieldLabel>
            <Textarea
              value={form.fallRisk}
              onChange={(event) =>
                setForm((current) => ({ ...current, fallRisk: event.target.value }))
              }
              placeholder="Antecedentes, escala de riesgo, entorno domiciliario"
            />
          </div>
          <div>
              <FieldLabel>Cognición</FieldLabel>
            <Textarea
              value={form.cognition}
              onChange={(event) =>
                setForm((current) => ({ ...current, cognition: event.target.value }))
              }
              placeholder="Mini-Mental, MMSE, observaciones clínicas"
            />
          </div>
          <div>
            <FieldLabel>Estado afectivo</FieldLabel>
            <Textarea
              value={form.affectiveState}
              onChange={(event) =>
                setForm((current) => ({ ...current, affectiveState: event.target.value }))
              }
              placeholder="Escala Yesavage, ansiedad, afecto observado"
            />
          </div>
          <div>
            <FieldLabel>Soporte social</FieldLabel>
            <Textarea
              value={form.socialSupport}
              onChange={(event) =>
                setForm((current) => ({ ...current, socialSupport: event.target.value }))
              }
              placeholder="Red de apoyo, convivencia, recursos disponibles"
            />
          </div>
          <div>
              <FieldLabel>Nutrición</FieldLabel>
            <Textarea
              value={form.nutrition}
              onChange={(event) =>
                setForm((current) => ({ ...current, nutrition: event.target.value }))
              }
              placeholder="MNA, peso, IMC, hábitos alimentarios"
            />
          </div>
          <div>
            <FieldLabel>Síndromes geriátricos</FieldLabel>
            <Textarea
              value={form.geriatricSyndromes}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  geriatricSyndromes: event.target.value,
                }))
              }
              placeholder="Incontinencia, polifarmacia, úlceras, sarcopenia"
            />
          </div>
          <div>
            <FieldLabel>Signos vitales y mediciones</FieldLabel>
            <Textarea
              value={form.vitalSigns}
              onChange={(event) =>
                setForm((current) => ({ ...current, vitalSigns: event.target.value }))
              }
              placeholder="PA, FC, temperatura, glucemia, peso"
            />
          </div>
        </FormSection>

        <FormSection
          title="Impresión clínica y plan"
          description="Riesgo, dependencia, frecuencia de control y conducta."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>Nivel de riesgo</FieldLabel>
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
            </div>
            <div>
              <FieldLabel>Nivel de dependencia</FieldLabel>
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
            </div>
            <div>
              <FieldLabel>Frecuencia de control</FieldLabel>
              <Input
                value={form.controlFrequency}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    controlFrequency: event.target.value,
                  }))
                }
                placeholder="Ej. Semanal, Quincenal, Mensual"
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
          </div>
          <div>
            <FieldLabel>Plan y conducta</FieldLabel>
            <Textarea
              value={form.followUpPlan}
              onChange={(event) =>
                setForm((current) => ({ ...current, followUpPlan: event.target.value }))
              }
              placeholder="Objetivos terapéuticos, indicaciones, derivaciones"
            />
          </div>
        </FormSection>

        <div className="sticky bottom-20 z-10 rounded-[1.5rem] border border-border bg-white/92 p-4 shadow-lg backdrop-blur lg:bottom-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="submit" className="w-full sm:w-auto">Guardar valoración</Button>
            <Button
              type="button"
              tone="ghost"
              onClick={suggestWithClaude}
              disabled={suggesting}
              className="w-full sm:w-auto"
            >
              {suggesting ? "Analizando..." : "Sugerir con Claude"}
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
