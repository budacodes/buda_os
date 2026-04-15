"use client";

import { Desktop } from "@/system/ui/Desktop";
import { StartMenu } from "@/system/ui/StartMenu";
import { Taskbar } from "@/system/ui/Taskbar";
import { WindowManager } from "@/system/ui/WindowManager";
import { useLocaleSync } from "../system/hooks/useLocaleSync";
import { DevtoolsFAB } from "../system/ui/DevtoolsFAB";
import { DevtoolsOverlay } from "../system/ui/DevtoolsOverlay";

export default function Home() {
  useLocaleSync();

  return (
    <main className='w-screen h-screen relative overflow-hidden'>
      <Desktop />
      <WindowManager />
      <Taskbar />
      <StartMenu />

      <DevtoolsOverlay />
      <DevtoolsFAB />

    </main>
  );
}
