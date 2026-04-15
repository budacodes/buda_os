// hooks/useLocaleSync.ts
"use client";

import { useEffect } from "react";
import { useSystemStore } from "@/store/useSystemStore";

export function useLocaleSync() {
  const setLocale = useSystemStore((s) => s.setLocale);

  useEffect(() => {
    const saved = localStorage.getItem("locale");

    if (saved === "pt" || saved === "en") {
      setLocale(saved);
    }
  }, [setLocale]);
}
