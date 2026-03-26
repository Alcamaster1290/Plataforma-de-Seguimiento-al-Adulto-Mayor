import type { ReactNode } from "react";
import { RoleShell } from "@/components/layout/role-shell";

export default function CaregiverLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="caregiver">{children}</RoleShell>;
}
