"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, LoadingPanel, Panel, Textarea } from "@/components/ui/primitives";
import { wellbeingLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import { getPatientHomeData } from "@/lib/selectors/queries";

export function PatientReportView() {
  const { state, session, hydrated, submitPatientStatus } = useDemoData();
  const patientId = session.patientId ?? state.patients[0]?.id;
  const home = patientId ? getPatientHomeData(state, patientId) : undefined;
  const patientUserId = patientId
    ? state.patients.find((item) => item.id === patientId)?.userId
    : undefined;
  const [saved, setSaved] = useState(false);
  const [wellbeing, setWellbeing] = useState<"bien" | "regular" | "mal">("bien");
  const [symptom, setSymptom] = useState("");
  const [comment, setComment] = useState("");

  if (!hydrated) return <LoadingPanel />;

  if (!home || !patientUserId || !patientId) {
    return (
      <EmptyState
        title="No se pudo abrir el reporte"
        description="Vuelve al inicio del paciente y prueba de nuevo."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Panel className="bg-gradient-to-br from-white to-danger-soft">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger">
          Reporte rapido
        </p>
        <h2 className="mt-3 font-display text-4xl text-ink">Como me siento hoy</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Responde en menos de un minuto para que el equipo pueda seguir tu estado.
        </p>
      </Panel>

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          submitPatientStatus({
            patientId,
            patientUserId,
            wellbeing,
            symptom,
            comment,
          });
          setSaved(true);
        }}
      >
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Estado general
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(["bien", "regular", "mal"] as const).map((item) => (
              <label
                key={item}
                className={`cursor-pointer rounded-[1.25rem] border px-4 py-4 text-sm font-semibold transition ${
                  wellbeing === item
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-white/80 text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="wellbeing"
                  className="sr-only"
                  checked={wellbeing === item}
                  onChange={() => setWellbeing(item)}
                />
                {wellbeingLabels[item]}
              </label>
            ))}
          </div>
        </Panel>

        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Sintoma principal
          </p>
          <input
            value={symptom}
            onChange={(event) => setSymptom(event.target.value)}
            placeholder="Por ejemplo: dolor, mareo, falta de aire"
            className="mt-4 min-h-11 w-full rounded-2xl border border-border bg-white/70 px-4 text-sm text-ink outline-none focus:border-danger"
          />
          <Textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Comentario opcional"
            className="mt-4"
          />
        </Panel>

        {saved ? (
          <Panel className="bg-success-soft">
            <p className="text-sm font-semibold text-success">
              Reporte enviado correctamente.
            </p>
            <p className="mt-2 text-sm leading-6 text-muted">
              Si marcaste que te sientes mal, el sistema genera una alerta visible para el medico.
            </p>
            <Link
              href="/patient/home"
              className="mt-4 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Volver al inicio
            </Link>
          </Panel>
        ) : null}

        <Button type="submit" className="w-full">
          Enviar reporte
        </Button>
      </form>
    </div>
  );
}
