"use client";

import { useSystemStore } from "@/store/useSystemStore";
import { Globe } from "lucide-react";

export function LocaleToggle() {
  const locale = useSystemStore((s) => s.locale);
  const setLocale = useSystemStore((s) => s.setLocale);

  function toggle() {
    setLocale(locale === "pt" ? "en" : "pt");
  }

  return (
    <button
      onClick={toggle}
      className='px-2 py-1 relative
    before:absolute before:left-0 before:top-0.5 before:bottom-0.5
    before:w-[1px]
    before:bg-zinc-500
    before:opacity-0
    hover:before:opacity-100
    before:transition-opacity text-sm
    flex items-center gap-1'>
      <Globe size={16} />
      {locale.toUpperCase()}
    </button>
  );
}
