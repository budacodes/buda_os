// components/SystemProvider.tsx
"use client";

import { useLocaleSync } from "@/system/hooks/useLocaleSync";

export function SystemProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useLocaleSync();

  return <>{children}</>;
}
