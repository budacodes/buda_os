"use client";

// TODO: verificar pq tooltip fica abaixo da janela e implementar tooltip no dharmadraw

import { appRegistry } from "@/core/registry/appRegistry";
import { useSystemStore } from "@/store/useSystemStore";
import { LocaleToggle } from "@/system/components/controls/LocaleToggle";
import Image from "next/image";

export function Taskbar() {
  const windows = useSystemStore((s) => s.windows);
  const focusWindow = useSystemStore((s) => s.focusWindow);
  const restoreWindow = useSystemStore(
    (s) => s.restoreWindow,
  );
  const toggleStart = useSystemStore((s) => s.toggleStart);

  return (
    <div className='absolute bottom-0 left-0 w-full h-12 bg-zinc-900/90 backdrop-blur flex items-center px-2 gap-2 border-t border-zinc-700'>
      <div className='relative group'>
        <Image
          src='/logo.png'
          alt='Logo'
          width={48}
          height={48}
          className='px-2 py-1 rounded transition hover:bg-zinc-700'
          onClick={(e) => {
            e.stopPropagation();
            toggleStart();
          }}
        />

        <span
          className='absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
    px-2 py-1 text-md rounded bg-black text-white 
    opacity-0 group-hover:opacity-100 
    pointer-events-none transition whitespace-nowrap z-999'>
          Iniciar
          <span
            className='absolute top-full left-1/2 -translate-x-1/2 
    w-2 h-2 bg-black rotate-45 z-999'
          />
        </span>
      </div>

      {windows.map((w) => {
        const activeZ = Math.max(
          ...windows.map((w) => w.z),
          0,
        );

        const app = appRegistry[w.appId];
        const Icon = app?.icon;

        return (
          <div key={w.id} className='relative group'>
            <button
              data-window-id={w.id}
              onClick={() => {
                if (w.minimized) {
                  const buttonEl = document.querySelector(
                    `[data-window-id="${w.id}"]`,
                  ) as HTMLElement | null;

                  if (!buttonEl) {
                    restoreWindow(w.id);
                    return;
                  }

                  const rect =
                    buttonEl.getBoundingClientRect();

                  restoreWindow(w.id, {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  });
                } else {
                  focusWindow(w.id);
                }
              }}
              className={`px-2 py-1 rounded transition text-3xl ${
                w.minimized
                  ? "bg-zinc-600 opacity-80"
                  : w.z === activeZ
                    ? "bg-purple-600"
                    : "bg-zinc-800 hover:bg-zinc-700"
              }`}>
              {Icon && <Icon size={24} />}
            </button>

            <span
              className='absolute bottom-full left-1/2 -translate-x-1/2 mb-2 
    px-2 py-1 text-md rounded bg-black text-white 
    opacity-0 group-hover:opacity-100 
    pointer-events-none transition whitespace-nowrap'>
              {app?.name}

              <span
                className='absolute top-full left-1/2 -translate-x-1/2 
    w-2 h-2 bg-black rotate-45'
              />
            </span>
          </div>
        );
      })}

      <div className='ml-auto flex items-center gap-2 pr-2'>
        <LocaleToggle />
      </div>
    </div>
  );
}
