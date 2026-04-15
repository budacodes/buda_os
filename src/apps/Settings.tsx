"use client";

import { useSystemStore } from "@/store/useSystemStore";
import { useI18n } from "@/system/hooks/useI18n";
import {
  Info,
  LucideIcon,
  Palette,
  Settings,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type SettingsMenu = "general" | "appearance" | "about";

const MENU_ITEMS: {
  key: SettingsMenu;
  icon: LucideIcon;
}[] = [
  { key: "general", icon: Settings },
  { key: "appearance", icon: Palette },
  { key: "about", icon: Info },
];

const WALLPAPERS = [
  "/wallpapers/1.png",
  "/wallpapers/2.png",
  "/wallpapers/3.png",
];

/* ========================= */
/* HOOK: CONTAINER SIZE (🔥 FIX REAL) */

function useContainerSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  const [size, setSize] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (!ref.current) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return { ref, ...size };
}

/* ========================= */
/* SCREENS */

function GeneralSettings() {
  const { t } = useI18n();
  const locale = useSystemStore((s) => s.locale);
  const setLocale = useSystemStore((s) => s.setLocale);

  return (
    <div className='w-full max-w-full'>
      <h1 className='text-lg font-semibold'>
        {t("settings.general")}
      </h1>

      <div className='flex flex-col gap-2 mt-6'>
        <span className='text-zinc-400'>
          {t("settings.language")}
        </span>

        <div className='flex flex-wrap gap-2'>
          <button
            onClick={() => setLocale("pt")}
            className={`px-3 py-1 rounded transition whitespace-nowrap ${
              locale === "pt"
                ? "bg-purple-600"
                : "bg-zinc-700 hover:bg-zinc-600"
            }`}>
            🇧🇷 Português
          </button>

          <button
            onClick={() => setLocale("en")}
            className={`px-3 py-1 rounded transition whitespace-nowrap ${
              locale === "en"
                ? "bg-purple-600"
                : "bg-zinc-700 hover:bg-zinc-600"
            }`}>
            🇺🇸 English
          </button>
        </div>
      </div>
    </div>
  );
}

/* ========================= */

function AppearanceSettings() {
  const { t } = useI18n();
  const setWallpaper = useSystemStore(
    (s) => s.setWallpaper,
  );

  const wallpaper = useSystemStore((s) => s.wallpaper);

  return (
    <div className='w-full max-w-full'>
      <h1 className='text-lg font-semibold'>
        {t("settings.appearance")}
      </h1>

      <div className='flex flex-col gap-2 mt-6'>
        <span className='text-zinc-400'>
          {t("settings.wallpaper")}
        </span>

        <div className='grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4'>
          {WALLPAPERS.map((wp) => (
            <button
              key={wp}
              onClick={() =>
                setWallpaper({
                  type: "preset",
                  value: wp,
                })
              }
              className={`h-20 rounded overflow-hidden border border-zinc-700 hover:scale-105 transition ${
                wallpaper.value === wp
                  ? "ring-2 ring-purple-500"
                  : ""
              }`}>
              <Image
                alt='wallpaper preview'
                src={wp}
                width={128}
                height={80}
                className='w-full h-full object-cover'></Image>
            </button>
          ))}
        </div>

        <label className='mt-4 flex items-center justify-center h-20 border border-dashed border-zinc-600 rounded cursor-pointer hover:bg-zinc-700 transition'>
          <span className='text-sm text-zinc-400'>
            Upload wallpaper
          </span>

          <input
            type='file'
            accept='image/*'
            className='hidden'
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const reader = new FileReader();

              reader.onload = () => {
                setWallpaper({
                  type: "custom",
                  value: reader.result as string,
                });
              };

              reader.readAsDataURL(file);
            }}
          />
        </label>
      </div>
    </div>
  );
}

/* ========================= */

function AboutSettings() {
  return (
    <div className='w-full max-w-full'>
      <h1 className='text-lg font-semibold'>About</h1>
    </div>
  );
}

/* ========================= */

const contentMap: Record<SettingsMenu, React.FC> = {
  general: GeneralSettings,
  appearance: AppearanceSettings,
  about: AboutSettings,
};

/* ========================= */
/* MAIN */

export function SettingsApp() {
  const [selectedMenu, setSelectedMenu] =
    useState<SettingsMenu>("general");

  const SelectedComponent = contentMap[selectedMenu];
  const { t } = useI18n();

  // 🔥 AQUI ESTÁ A MÁGICA
  const { ref, width } = useContainerSize<HTMLDivElement>();

  const isCompact = width < 520;
  const isUltraCompact = width < 420;

  return (
    <div
      ref={ref}
      className='w-full h-full flex flex-col overflow-hidden'>
      {/* 🔥 TOP BAR (ultra compacto) */}
      {isUltraCompact && (
        <div className='flex gap-2 p-2 border-b border-zinc-700'>
          {MENU_ITEMS.map(({ key }) => (
            <button
              key={key}
              onClick={() => setSelectedMenu(key)}
              className={`px-2 py-1 rounded text-xs whitespace-nowrap transition ${
                selectedMenu === key
                  ? "bg-purple-600 text-white"
                  : "bg-zinc-700 hover:bg-zinc-600"
              }`}>
              {t(`settings.${key}` as never)}
            </button>
          ))}
        </div>
      )}

      <div className='flex flex-1 overflow-hidden'>
        {/* 🔥 SIDEBAR */}
        {!isUltraCompact && (
          <div
            className={`
              h-full border-r border-zinc-700 flex-shrink-0
              ${isCompact ? "w-14" : "w-44"}
              transition-all duration-300 ease-in-out
            `}>
            <ul className='flex flex-col gap-1 p-2 text-zinc-400'>
              {MENU_ITEMS.map(({ key, icon }) => {
                const Icon = icon;

                return (
                  <li
                    key={key}
                    onClick={() => setSelectedMenu(key)}
                    className={`group
        flex items-center gap-2 cursor-pointer rounded px-2 py-2
        hover:bg-zinc-700 transition-all
        ${
          selectedMenu === key
            ? "bg-zinc-700 text-white"
            : ""
        }
      `}>
                    <Icon
                      size={18}
                      className={`min-w-[18px] group-hover:text-white transition ${
                        selectedMenu === key
                          ? "text-white"
                          : "text-zinc-400"
                      }`}
                    />

                    {!isCompact && (
                      <span className='truncate'>
                        {t(`settings.${key}` as never)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* 🔥 CONTENT */}
        <div className='flex-1 min-w-0 overflow-auto p-4 text-sm'>
          <SelectedComponent />
        </div>
      </div>
    </div>
  );
}
