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
        title="No fue posible abrir la valoracion"
        description="Revisa el paciente seleccionado o vuelve al dashboard medico."
      />
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-6">
        <Panel className="bg-gradient-to-br from-white to-accent-soft">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Registro HCE / valoracion
            </p>
            <h2 className="font-display text-4xl text-ink">{profile.patientName}</h2>
            <p className="text-sm leading-6 text-muted">
              Valoracion estructurada del estado clinico y funcional.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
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
            <p className="text-sm font-semibold text-success">Valoracion guardada.</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              La ficha HCE ya refleja el nuevo resumen clinico y el plan.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href={`/doctor/patients/${patientId}`}
                className={buttonStyles({ tone: "primary" })}
              >
                Volver a la ficha
              </Link>
              <Link
                href={`/doctor/follow-up/${patientId}`}
                className={buttonStyles({ tone: "secondary" })}
              >
                Nota de evolucion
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
        <FormSection title="Cabecera del registro" description="Tipo, fecha y resumen clinico.">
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
            placeholder="Resumen clinico actual"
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
          title="Antecedentes y valoracion"
          description="Valoracion geriatrica breve para decision clinica."
        >
          <Textarea
            value={form.functionalDependency}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                functionalDependency: event.target.value,
              }))
            }
            placeholder="Dependencia funcional"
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
            placeholder="Cognicion"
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
            placeholder="Soporte social"
          />
          <Textarea
            value={form.nutrition}
            onChange={(event) =>
              setForm((current) => ({ ...current, nutrition: event.target.value }))
            }
            placeholder="Nutricion"
          />
          <Textarea
            value={form.geriatricSyndromes}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                geriatricSyndromes: event.target.value,
              }))
            }
            placeholder="Sindromes geriatricos"
          />
          <Textarea
            value={form.vitalSigns}
            onChange={(event) =>
              setForm((current) => ({ ...current, vitalSigns: event.target.value }))
            }
            placeholder="Signos vitales y mediciones"
          />
        </FormSection>

        <FormSection
          title="Impresion clinica y plan"
          description="Riesgo, frecuencia y conducta posterior."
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
            placeholder="Plan y conducta"
          />
        </FormSection>

        <div className="sticky bottom-4 z-10 rounded-[1.5rem] border border-border bg-white/90 p-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-muted">Guarda la valoracion y actualiza la HCE.</p>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                tone="secondary"
                onClick={suggestWithClaude}
                disabled={suggesting}
              >
                {suggesting ? "Analizando..." : "Sugerir con Claude"}
              </Button>
              <Button type="submit">Guardar valoracion</Button>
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
