import { create } from "zustand";
import { Locale } from "../i18n/translations";
import { persist } from "zustand/middleware";

type WindowApp = {
  id: string;
  appId: string;
  title: string;
  minimized: boolean;
  x: number;
  y: number;
  z: number;
  width?: number;
  height?: number;

  restoringFrom?: {
    x: number;
    y: number;
  };

  maximized?: boolean;
  prev?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

type OpenWindowInput = {
  appId: string;
  title: string;
};

type Wallpaper = {
  type: "preset" | "custom";
  value: string; // url ou base64
};

type SystemState = {
  windows: WindowApp[];
  openWindow: (window: OpenWindowInput) => void;
  removeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  minimizeWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  restoreWindow: (
    id: string,
    from?: { x: number; y: number },
  ) => void;

  startOpen: boolean;
  toggleStart: () => void;
  closeStart: () => void;

  locale: Locale;
  setLocale: (locale: Locale) => void;

  wallpaper: Wallpaper;
  setWallpaper: (wallpaper: Wallpaper) => void;

  devtoolsOpen: boolean;
  toggleDevtools: () => void;

  hoveredWindowId: string | null;
  setHoveredWindow: (id: string | null) => void;

  selectedWindowId: string | null;
  setSelectedWindow: (id: string | null) => void;
};

let zCounter = 1;

function generateId() {
  return "win_" + Math.random().toString(36).substr(2, 9);
}

const OFFSET = 20;
const BASE_X = 100;
const BASE_Y = 100;
const MAX_X = 500;
const MAX_Y = 400;

export const useSystemStore = create<SystemState>()(
  persist(
    (set) => ({
      windows: [],

      openWindow: (window) =>
        set((state) => {
          const lastWindow =
            state.windows[state.windows.length - 1];

          let x = lastWindow
            ? lastWindow.x + OFFSET
            : BASE_X;
          let y = lastWindow
            ? lastWindow.y + OFFSET
            : BASE_Y;

          if (x > MAX_X) x = BASE_X;
          if (y > MAX_Y) y = BASE_Y;

          return {
            windows: [
              ...state.windows,
              {
                id: generateId(),
                appId: window.appId,
                title: window.title,
                minimized: false,
                x,
                y,
                z: zCounter++,
              },
            ],
          };
        }),

      locale: "pt" as Locale,

      setLocale: (locale) => {
        localStorage.setItem("locale", locale);

        set(() => ({ locale }));
      },

      removeWindow: (id) =>
        set((state) => ({
          windows: state.windows.filter((w) => w.id !== id),
        })),

      focusWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, z: zCounter++ } : w,
          ),
        })),

      moveWindow: (id, x, y) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, x, y } : w,
          ),
        })),

      minimizeWindow: (id) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id ? { ...w, minimized: true } : w,
          ),
        })),

      toggleMaximize: (id) =>
        set((state) => ({
          windows: state.windows.map((w) => {
            if (w.id !== id) return w;

            if (!w.maximized) {
              // 👉 salvar estado atual
              return {
                ...w,
                maximized: true,
                prev: {
                  x: w.x,
                  y: w.y,
                  width: 320,
                  height: 240,
                },
              };
            }

            // 👉 restaurar
            return {
              ...w,
              maximized: false,
              x: w.prev?.x ?? 100,
              y: w.prev?.y ?? 100,
            };
          }),
        })),

      restoreWindow: (
        id,
        from?: { x: number; y: number },
      ) =>
        set((state) => ({
          windows: state.windows.map((w) =>
            w.id === id
              ? {
                  ...w,
                  minimized: false,
                  restoringFrom: from,
                }
              : w,
          ),
        })),

      startOpen: false,

      toggleStart: () =>
        set((state) => ({
          startOpen: !state.startOpen,
        })),

      closeStart: () =>
        set(() => ({
          startOpen: false,
        })),

      wallpaper: {
        type: "preset",
        value: "/wallpapers/1.png",
      },

      setWallpaper: (wallpaper) =>
        set(() => ({
          wallpaper,
        })),

      devtoolsOpen: false,

      toggleDevtools: () =>
        set((state) => ({
          devtoolsOpen: !state.devtoolsOpen,
        })),

      hoveredWindowId: null,

      setHoveredWindow: (id) =>
        set(() => ({
          hoveredWindowId: id,
        })),

      selectedWindowId: null,

      setSelectedWindow: (id) =>
        set(() => ({
          selectedWindowId: id,
        })),
    }),
    { name: "os-storage" },
  ),
);
