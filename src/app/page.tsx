"use client";

import { Desktop } from "@/system/components/desktop/Desktop";
import { StartMenu } from "@/system/components/desktop/StartMenu";
import { Taskbar } from "@/system/components/desktop/Taskbar";
import { WindowManager } from "@/system/components/desktop/WindowManager";
import { useLocaleSync } from "../system/hooks/useLocaleSync";
import { DevtoolsFAB } from "../system/components/devtools/DevtoolsFAB";
import { DevtoolsOverlay } from "../system/components/devtools/DevtoolsOverlay";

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
