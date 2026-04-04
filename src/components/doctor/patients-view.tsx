"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  LoadingPanel,
  Panel,
  Select,
  buttonStyles,
} from "@/components/ui/primitives";
import { riskLabels } from "@/lib/domain/labels";
import { useDemoData } from "@/lib/demo-state/store";
import {
  getDoctorPatientList,
  getFilterOptions,
  type PatientListFilters,
} from "@/lib/selectors/queries";
import { formatDateTime, relativeLabel } from "@/lib/utils/format";

const initialFilters: PatientListFilters = {
  search: "",
  risk: "all",
  dependency: "all",
  district: "all",
  caregiverId: "all",
  status: "all",
  lastAttention: "all",
};

export function DoctorPatientsView() {
  const { state, session, hydrated } = useDemoData();
  const doctorId = session.doctorId ?? state.doctors[0]?.id;
  const [filters, setFilters] = useState<PatientListFilters>(initialFilters);

  const options = useMemo(() => getFilterOptions(state), [state]);
  const patients = useMemo(
    () => (doctorId ? getDoctorPatientList(state, doctorId, filters) : []),
    [doctorId, filters, state],
  );

  if (!hydrated) {
    return <LoadingPanel />;
  }

  if (!doctorId) {
    return (
      <EmptyState
        title="No se encontro medico activo"
        description="Vuelve al inicio demo para seleccionar el perfil."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-4xl text-ink">Cartera activa</h2>
        <p className="text-sm text-muted">{patients.length} pacientes visibles</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
          placeholder="Buscar paciente, distrito o cuidador"
          className="min-w-56 flex-1"
        />

        <Select
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              status: event.target.value as PatientListFilters["status"],
            }))
          }
          className="w-auto"
        >
          <option value="all">Todos los estados</option>
          <option value="alert">Con alerta</option>
          <option value="overdue">Seguimiento vencido</option>
          <option value="stable">Estables</option>
        </Select>

        <Select
          value={filters.risk}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              risk: event.target.value as PatientListFilters["risk"],
            }))
          }
          className="w-auto"
        >
          <option value="all">Todos los riesgos</option>
          {options.risks.map((risk) => (
            <option key={risk.value} value={risk.value}>
              {risk.label}
            </option>
          ))}
        </Select>

        <Button
          type="button"
          tone="ghost"
          onClick={() => setFilters(initialFilters)}
        >
          Limpiar
        </Button>
      </div>

      {patients.length === 0 ? (
        <EmptyState
          title="No hay pacientes con esos filtros"
          description="Prueba con menos filtros."
        />
      ) : (
        <>
          <Panel className="hidden overflow-x-auto xl:block">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  <th className="pb-3">Paciente</th>
                  <th className="pb-3">Riesgo</th>
                  <th className="pb-3">Cuidadores</th>
                  <th className="pb-3">Ultima atencion</th>
                  <th className="pb-3">Proxima revision</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-right">Accion</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-b border-border/70 align-top last:border-b-0"
                  >
                    <td className="py-4">
                      <p className="font-semibold text-ink">{patient.fullName}</p>
                      <p className="text-sm text-muted">
                        {patient.age} anos · {patient.district}
                      </p>
                    </td>
                    <td className="py-4">
                      <Badge
                        tone={
                          patient.riskLevel === "critical" || patient.riskLevel === "high"
                            ? "danger"
                            : patient.riskLevel === "medium"
                              ? "warning"
                              : "success"
                        }
                      >
                        {riskLabels[patient.riskLevel]}
                      </Badge>
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {patient.caregiverNames.join(", ")}
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {formatDateTime(patient.lastReviewAt)}
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {relativeLabel(patient.nextReviewAt)}
                    </td>
                    <td className="py-4">
                      <Badge
                        tone={
                          patient.statusLabel === "Estable"
                            ? "success"
                            : patient.statusLabel === "Con alerta"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {patient.statusLabel}
                      </Badge>
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/doctor/patients/${patient.id}`}
                        className={buttonStyles({ tone: "primary" })}
                      >
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <div className="grid gap-4 xl:hidden">
            {patients.map((patient) => (
              <Panel key={patient.id}>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        patient.riskLevel === "critical" || patient.riskLevel === "high"
                          ? "danger"
                          : patient.riskLevel === "medium"
                            ? "warning"
                            : "success"
                      }
                    >
                      {riskLabels[patient.riskLevel]}
                    </Badge>
                    {patient.openAlertCount > 0 ? (
                      <Badge tone="danger">{patient.openAlertCount} alertas</Badge>
                    ) : null}
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-ink">{patient.fullName}</h3>
                    <p className="text-sm text-muted">
                      {patient.age} anos · {patient.district}
                    </p>
                  </div>

                  <p className="text-sm text-muted">
                    Proxima revision: {relativeLabel(patient.nextReviewAt)}
                  </p>

                  <Link
                    href={`/doctor/patients/${patient.id}`}
                    className={buttonStyles({ tone: "primary" })}
                  >
                    Abrir ficha
                  </Link>
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
