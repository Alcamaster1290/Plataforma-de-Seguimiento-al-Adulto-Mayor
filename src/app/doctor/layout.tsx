import type { ReactNode } from "react";
import { RoleShell } from "@/components/layout/role-shell";

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="doctor">{children}</RoleShell>;
}
