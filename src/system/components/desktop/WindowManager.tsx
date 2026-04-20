"use client";

import { appRegistry } from "@/core/registry/appRegistry";
import { useSystemStore } from "@/store/useSystemStore";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Minus, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function WindowManager() {
  const windows = useSystemStore((s) => s.windows);
  const moveWindow = useSystemStore((s) => s.moveWindow);
  const focusWindow = useSystemStore((s) => s.focusWindow);
  const removeWindow = useSystemStore(
    (s) => s.removeWindow,
  );
  const minimizeWindow = useSystemStore(
    (s) => s.minimizeWindow,
  );
  const toggleMaximize = useSystemStore(
    (s) => s.toggleMaximize,
  );

  const [draggingId, setDraggingId] = useState<
    string | null
  >(null);
  const [resizing, setResizing] = useState<{
    id: string;
    direction: "right" | "left" | "bottom";
  } | null>(null);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDraggingIntent, setIsDraggingIntent] =
    useState(false);

  const [snapPreview, setSnapPreview] = useState<null | {
    x: number;
    y: number;
    width: number;
    height: number;
  }>(null);

  const windowRefs = useRef<
    Record<string, HTMLDivElement | null>
  >({});

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      // =========================
      // 🟣 RESIZE
      // =========================
      if (resizing) {
        setSnapPreview(null);

        const win = windows.find(
          (w) => w.id === resizing.id,
        );
        if (!win) return;

        const minWidth = 220;
        const minHeight = 160;

        let newWidth = win.width || 600;
        let newHeight = win.height || 450;
        let newX = win.x;

        if (resizing.direction === "right") {
          newWidth = Math.max(minWidth, e.clientX - win.x);
        }

        if (resizing.direction === "left") {
          const delta = e.clientX - win.x;
          newWidth = Math.max(
            minWidth,
            (win.width || 600) - delta,
          );
          newX = win.x + delta;
        }

        if (resizing.direction === "bottom") {
          newHeight = Math.max(
            minHeight,
            e.clientY - win.y,
          );
        }

        useSystemStore.setState((state) => ({
          windows: state.windows.map((w) =>
            w.id === win.id
              ? {
                  ...w,
                  width: newWidth,
                  height: newHeight,
                  x: newX,
                }
              : w,
          ),
        }));

        return;
      }

      // =========================
      // 🔵 DRAG
      // =========================
      if (!draggingId) return;

      const win = windows.find((w) => w.id === draggingId);
      if (!win) return;

      if (!isDraggingIntent) {
        setIsDraggingIntent(true);

        if (win.maximized) {
          const newWidth = 600;

          const newX = e.clientX - newWidth / 2;
          const newY = e.clientY - 20;

          useSystemStore.setState((state) => ({
            windows: state.windows.map((w) =>
              w.id === draggingId
                ? {
                    ...w,
                    maximized: false,
                    x: newX,
                    y: newY,
                  }
                : w,
            ),
          }));

          setOffset({ x: newWidth / 2, y: 20 });
          return;
        }
      }

      const snapMargin = 80;
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;

      if (isDraggingIntent) {
        if (e.clientY < snapMargin) {
          setSnapPreview({
            x: 0,
            y: 0,
            width: screenWidth,
            height: screenHeight - 48,
          });
        } else if (e.clientX < snapMargin) {
          setSnapPreview({
            x: 0,
            y: 0,
            width: screenWidth / 2,
            height: screenHeight - 48,
          });
        } else if (e.clientX > screenWidth - snapMargin) {
          setSnapPreview({
            x: screenWidth / 2,
            y: 0,
            width: screenWidth / 2,
            height: screenHeight - 48,
          });
        } else {
          setSnapPreview(null);
        }
      }

      moveWindow(
        draggingId,
        e.clientX - offset.x,
        e.clientY - offset.y,
      );
    }

    function handleMouseUp(e: MouseEvent) {
      const win = windows.find((w) => w.id === draggingId);

      // SNAP só se estava arrastando
      if (draggingId && win && isDraggingIntent) {
        const snapMargin = 80;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;

        if (e.clientY < snapMargin) {
          toggleMaximize(win.id);
        } else if (e.clientX < snapMargin) {
          useSystemStore.setState((state) => ({
            windows: state.windows.map((w) =>
              w.id === win.id
                ? {
                    ...w,
                    maximized: false,
                    x: 0,
                    y: 0,
                    width: screenWidth / 2,
                    height: screenHeight - 48,
                  }
                : w,
            ),
          }));
        } else if (e.clientX > screenWidth - snapMargin) {
          useSystemStore.setState((state) => ({
            windows: state.windows.map((w) =>
              w.id === win.id
                ? {
                    ...w,
                    maximized: false,
                    x: screenWidth / 2,
                    y: 0,
                    width: screenWidth / 2,
                    height: screenHeight - 48,
                  }
                : w,
            ),
          }));
        }
      }

      // 🔥 reset universal
      setDraggingId(null);
      setResizing(null);
      setIsDraggingIntent(false);
      setSnapPreview(null);
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener(
        "mousemove",
        handleMouseMove,
      );
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingId, resizing, offset, windows]);

  useEffect(() => {
    const isInteracting = draggingId || resizing;

    if (isInteracting) {
      document.body.style.userSelect = "none";

      if (resizing) {
        document.body.style.cursor =
          resizing.direction === "bottom"
            ? "ns-resize"
            : "ew-resize";
      } else {
        document.body.style.cursor = "grabbing";
      }
    } else {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    }

    return () => {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [draggingId, resizing]);

  return (
    <AnimatePresence>
      {windows
        .filter((w) => !w.minimized)
        .map((w) => {
          const AppComponent =
            appRegistry[w.appId]?.component;
          const app = appRegistry[w.appId];
          const Icon = app?.icon;

          return (
            <motion.div
              data-window-id={w.id}
              key={w.id}
              ref={(el) => {
                windowRefs.current[w.id] = el;
              }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              style={{
                top: w.maximized ? 0 : w.y,
                left: w.maximized ? 0 : w.x,
                width: w.maximized
                  ? "100%"
                  : w.width || 600,
                height: w.maximized
                  ? "calc(100% - 48px)"
                  : w.height || 450,
                zIndex: w.z,
              }}
              className='absolute bg-zinc-800 border border-zinc-700 rounded shadow-xl flex flex-col'
              onMouseDown={() => focusWindow(w.id)}>
              {/* HEADER */}
              <div
                className='bg-zinc-700 px-2 py-1 flex justify-between items-center cursor-move'
                onMouseDown={(e) => {
                  e.stopPropagation();
                  focusWindow(w.id);
                  setDraggingId(w.id);
                  setIsDraggingIntent(false);
                  setOffset({
                    x: e.clientX - w.x,
                    y: e.clientY - w.y,
                  });
                }}
                onDoubleClick={() => toggleMaximize(w.id)}>
                <div className='flex gap-2 items-center'>
                  {Icon && <Icon size={16} />}
                  <span>{app?.name}</span>
                </div>

                <div className='flex gap-2'>
                  <button
                    className='p-1 rounded hover:bg-yellow-600 transition'
                    onClick={() => minimizeWindow(w.id)}>
                    <Minus size={14} />
                  </button>

                  <button
                    className='p-1 rounded hover:bg-green-600 transition'
                    onClick={() => toggleMaximize(w.id)}>
                    {w.maximized ? (
                      <Copy size={14} />
                    ) : (
                      <Square size={14} />
                    )}
                  </button>

                  <button
                    className='p-1 rounded hover:bg-red-600 transition'
                    onClick={() => removeWindow(w.id)}>
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* CONTENT */}
              <div className='flex-1 min-h-0 overflow-auto p-2'>
                {AppComponent ? (
                  <AppComponent />
                ) : (
                  "App não encontrado"
                )}
              </div>

              {/* RESIZE HANDLES */}
              <div
                className='absolute right-0 top-0 w-1 h-full cursor-ew-resize'
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setResizing({
                    id: w.id,
                    direction: "right",
                  });
                }}
              />

              <div
                className='absolute left-0 top-0 w-1 h-full cursor-ew-resize'
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setResizing({
                    id: w.id,
                    direction: "left",
                  });
                }}
              />

              <div
                className='absolute bottom-0 left-0 w-full h-1 cursor-ns-resize'
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setResizing({
                    id: w.id,
                    direction: "bottom",
                  });
                }}
              />
            </motion.div>
          );
        })}

      {snapPreview && (
        <div
          className='absolute bg-purple-500/30 border-2 border-purple-500 pointer-events-none rounded'
          style={{
            top: snapPreview.y,
            left: snapPreview.x,
            width: snapPreview.width,
            height: snapPreview.height,
            zIndex: 9999,
          }}
        />
      )}
    </AnimatePresence>
  );
}
