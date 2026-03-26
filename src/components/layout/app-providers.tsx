"use client";

import type { ReactNode } from "react";
import { DemoDataProvider } from "@/lib/demo-state/store";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return <DemoDataProvider>{children}</DemoDataProvider>;
}
