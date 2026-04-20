"use client";

import { useSystemStore } from "@/store/useSystemStore";
import { useState } from "react";
import { appRegistry } from "@/core/registry/appRegistry";

export function Desktop() {
  const openWindow = useSystemStore((s) => s.openWindow);
  const [selected, setSelected] = useState<string | null>(
    null,
  );

  const app = appRegistry["react-app"];
  const Icon = app.icon;

  const wallpaper = useSystemStore((s) => s.wallpaper);

  return (
    <div
      className='w-full h-full bg-cover bg-center transition-all duration-500 ease-out p-4'
      style={{
        backgroundImage: `url(${wallpaper.value})`,
      }}>
      <div className='flex flex-col flex-wrap h-full gap-4'>
        {Object.entries(appRegistry).map(([appId, app]) => {
          const Icon = app.icon;

          return (
            <div
              key={appId}
              className={`cursor-pointer w-24 text-center rounded-md p-2 transition select-none ${
                selected === appId
                  ? "bg-purple-600 border border-purple-500"
                  : "hover:bg-white/10"
              } active:bg-purple-600`}
              style={{
                WebkitTapHighlightColor: "transparent",
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(appId);
              }}
              onDoubleClick={() =>
                openWindow({
                  appId,
                  title: app.name,
                })
              }>
              <div className='text-4xl flex justify-center'>
                <Icon size={32} />
              </div>

              <span>{app.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
