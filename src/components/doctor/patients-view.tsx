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
import { formatDateTime, formatPhone, relativeLabel } from "@/lib/utils/format";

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
        title="No se encontró médico activo"
        description="Vuelve al inicio demo para seleccionar el perfil."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-strong">
            Cartera médica
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink">Pacientes activos</h2>
        </div>
        <p className="text-sm text-muted">{patients.length} pacientes visibles</p>
      </div>

      <Panel className="bg-white/84">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.25fr)_repeat(5,minmax(0,0.7fr))]">
          <Input
            value={filters.search}
            onChange={(event) =>
              setFilters((current) => ({ ...current, search: event.target.value }))
            }
            placeholder="Buscar paciente, telefono, distrito o cuidador"
            className="min-w-56 xl:col-span-1"
          />

          <Select
            value={filters.status}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                status: event.target.value as PatientListFilters["status"],
              }))
            }
            className="w-full"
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
            className="w-full"
          >
            <option value="all">Todos los riesgos</option>
            {options.risks.map((risk) => (
              <option key={risk.value} value={risk.value}>
                {risk.label}
              </option>
            ))}
          </Select>

          <Select
            value={filters.district}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                district: event.target.value as PatientListFilters["district"],
              }))
            }
            className="w-full"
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
                caregiverId: event.target.value as PatientListFilters["caregiverId"],
              }))
            }
            className="w-full"
          >
            <option value="all">Todos los cuidadores</option>
            {options.caregivers.map((caregiver) => (
              <option key={caregiver.id} value={caregiver.id}>
                {caregiver.label}
              </option>
            ))}
          </Select>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Select
              value={filters.lastAttention}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  lastAttention: event.target.value as PatientListFilters["lastAttention"],
                }))
              }
              className="w-full"
            >
              <option value="all">Última atención</option>
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
            </Select>

            <Button
              type="button"
              tone="ghost"
              onClick={() => setFilters(initialFilters)}
              className="w-full sm:w-auto"
            >
              Limpiar
            </Button>
          </div>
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
                  <th className="pb-3">Cuidadores</th>
                  <th className="pb-3">Última atención</th>
                  <th className="pb-3">Próxima revisión</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-right">Acción</th>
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
                        {patient.age} años · {patient.district} · {formatPhone(patient.phone)}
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
                      {patient.age} años · {patient.district} · {formatPhone(patient.phone)}
                    </p>
                  </div>

                  <div className="space-y-1 text-sm text-muted">
                    <p>Última atención: {formatDateTime(patient.lastReviewAt)}</p>
                    <p>Próxima revisión: {relativeLabel(patient.nextReviewAt)}</p>
                    <p>Cuidadores: {patient.caregiverNames.join(", ")}</p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                      href={`/doctor/patients/${patient.id}`}
                      className={`w-full sm:w-auto ${buttonStyles({ tone: "primary" })}`}
                    >
                      Abrir ficha
                    </Link>
                    <Link
                      href={`/doctor/follow-up/${patient.id}`}
                      className={`w-full sm:w-auto ${buttonStyles({ tone: "secondary" })}`}
                    >
                      Seguimiento
                    </Link>
                  </div>
                </div>
              </Panel>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
