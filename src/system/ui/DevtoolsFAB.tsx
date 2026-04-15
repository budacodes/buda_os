// system/ui/DevtoolsFAB.tsx
"use client";

import { useSystemStore } from "@/store/useSystemStore";
import { Wrench } from "lucide-react";

export function DevtoolsFAB() {
  const toggle = useSystemStore((s) => s.toggleDevtools);

  return (
    <button
      onClick={toggle}
      className='
        fixed bottom-20 right-4 z-[9999]
        w-12 h-12 rounded-full
        bg-purple-600 hover:bg-purple-500
        flex items-center justify-center
        shadow-lg transition
      '>
      <Wrench size={20} />
    </button>
  );
}
