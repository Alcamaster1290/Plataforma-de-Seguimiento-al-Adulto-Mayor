"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Badge,
  EmptyState,
  Input,
  LoadingPanel,
  Panel,
  Select,
  buttonStyles,
} from "@/components/ui/primitives";
import { dependencyLabels, riskLabels } from "@/lib/domain/labels";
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
      <Panel className="bg-gradient-to-br from-white to-sage-soft">
        <div className="grid gap-4 xl:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Cartera de pacientes
            </p>
            <h2 className="font-display text-4xl text-ink">Cartera activa</h2>
            <p className="max-w-3xl text-sm leading-6 text-muted">
              Busca y filtra tu cartera.
            </p>
          </div>

          <div className="rounded-[1.4rem] bg-white/70 px-5 py-4">
            <p className="text-sm font-semibold text-ink">{patients.length} pacientes visibles</p>
            <p className="mt-1 text-sm text-muted">Filtra por riesgo, cuidador o distrito.</p>
          </div>
        </div>
      </Panel>

      <Panel>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Input
            value={filters.search}
            onChange={(event) =>
              setFilters((current) => ({ ...current, search: event.target.value }))
            }
            placeholder="Buscar paciente, distrito o cuidador"
          />

          <Select
            value={filters.risk}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                risk: event.target.value as PatientListFilters["risk"],
              }))
            }
          >
            <option value="all">Todos los riesgos</option>
            {options.risks.map((risk) => (
              <option key={risk.value} value={risk.value}>
                {risk.label}
              </option>
            ))}
          </Select>

          <Select
            value={filters.dependency}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                dependency: event.target.value as PatientListFilters["dependency"],
              }))
            }
          >
            <option value="all">Toda dependencia</option>
            {options.dependencies.map((dependency) => (
              <option key={dependency.value} value={dependency.value}>
                {dependency.label}
              </option>
            ))}
          </Select>

          <Select
            value={filters.district}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                district: event.target.value,
              }))
            }
          >
            <option value="all">Todos los distritos</option>
            {options.districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </Select>

          <Select
            value={filters.caregiverId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                caregiverId: event.target.value,
              }))
            }
          >
            <option value="all">Todos los cuidadores</option>
            {options.caregivers.map((caregiver) => (
              <option key={caregiver.id} value={caregiver.id}>
                {caregiver.label}
              </option>
            ))}
          </Select>

          <Select
            value={filters.status}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                status: event.target.value as PatientListFilters["status"],
              }))
            }
          >
            <option value="all">Todos los estados</option>
            <option value="alert">Con alerta</option>
            <option value="overdue">Seguimiento vencido</option>
            <option value="stable">Estables</option>
          </Select>

          <Select
            value={filters.lastAttention}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                lastAttention: event.target.value as PatientListFilters["lastAttention"],
              }))
            }
          >
            <option value="all">Ultima atencion: todas</option>
            <option value="7d">Ultimos 7 dias</option>
            <option value="30d">Ultimos 30 dias</option>
          </Select>

          <button
            type="button"
            onClick={() => setFilters(initialFilters)}
            className={buttonStyles({ tone: "secondary" })}
          >
            Limpiar filtros
          </button>
        </div>
      </Panel>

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
                  <th className="pb-3">Dependencia</th>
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
                        {patient.age} anos / {patient.district}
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
                      {dependencyLabels[patient.dependencyLevel]}
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {patient.caregiverNames.join(", ")}
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {formatDateTime(patient.lastReviewAt)}
                    </td>
                    <td className="py-4 text-sm text-muted">
                      {formatDateTime(patient.nextReviewAt)}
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
                <div className="space-y-4">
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
                    <Badge tone="neutral">
                      {dependencyLabels[patient.dependencyLevel]}
                    </Badge>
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
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-ink">{patient.fullName}</h3>
                    <p className="text-sm text-muted">
                      {patient.age} anos / {patient.district}
                    </p>
                  </div>

                  <div className="space-y-1 text-sm text-muted">
                    <p>Cuidadores: {patient.caregiverNames.join(", ")}</p>
                    <p>Ultima atencion: {formatDateTime(patient.lastReviewAt)}</p>
                    <p>
                      Proxima revision: {relativeLabel(patient.nextReviewAt)} /{" "}
                      {formatDateTime(patient.nextReviewAt)}
                    </p>
                  </div>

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
