"use client";

import { useEffect, useRef, useState } from "react";
import { useSystemStore } from "@/store/useSystemStore";
import { appRegistry } from "@/core/registry/appRegistry";

export function InspectorOverlay() {
  const devtoolsOpen = useSystemStore(
    (s) => s.devtoolsOpen,
  );

  const hoveredId = useSystemStore(
    (s) => s.hoveredWindowId,
  );
  const setHovered = useSystemStore(
    (s) => s.setHoveredWindow,
  );

  const selectedId = useSystemStore(
    (s) => s.selectedWindowId,
  );
  const setSelected = useSystemStore(
    (s) => s.setSelectedWindow,
  );

  const windows = useSystemStore((s) => s.windows);

  const rectRef = useRef<DOMRect | null>(null);

  // 👇 snapshot seguro pro render
  const [rectSnapshot, setRectSnapshot] =
    useState<DOMRect | null>(null);

  const activeId = selectedId ?? hoveredId;

  const [hoveredCode, setHoveredCode] = useState<
    string | null
  >(null);

  /* ========================= */
  /* 🖱️ HOVER + CLICK */

  useEffect(() => {
    if (!devtoolsOpen) return;

    function handleMove(e: MouseEvent) {
      if (selectedId) return;

      const elements = document
        .elementsFromPoint(e.clientX, e.clientY)
        .filter(
          (el) =>
            !(el as HTMLElement).closest(
              "[data-devtools-overlay]",
            ),
        );

      const codeEl = elements.find(
        (el) => (el as HTMLElement).dataset?.devtoolsCode,
      ) as HTMLElement | undefined;

      if (codeEl) {
        setHoveredCode(codeEl.dataset.devtoolsCode!);
      } else {
        setHoveredCode(null);
      }

      console.log(hoveredCode);

      const winEl = elements.find(
        (el) => (el as HTMLElement).dataset?.windowId,
      ) as HTMLElement | undefined;

      if (!winEl) {
        setHovered(null);
        return;
      }

      const id = winEl.dataset.windowId!;
      setHovered(id);
    }

    function handleClick(e: MouseEvent) {
      if (!devtoolsOpen) return;

      const elements = document.elementsFromPoint(
        e.clientX,
        e.clientY,
      );

      const winEl = elements.find(
        (el) => (el as HTMLElement).dataset?.windowId,
      ) as HTMLElement | undefined;

      if (!winEl) {
        setSelected(null);
        return;
      }

      const id = winEl.dataset.windowId!;
      setSelected(id);
    }

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("click", handleClick);
    };
  }, [devtoolsOpen, selectedId, setHovered, setSelected]);

  /* ========================= */
  /* 🔄 TRACK RECT (RAF) */

  useEffect(() => {
    let frame: number;

    function update() {
      const el = document.querySelector(
        `[data-window-id="${activeId}"]`,
      ) as HTMLElement | null;

      if (el) {
        const next = el.getBoundingClientRect();
        const prev = rectRef.current;

        if (
          !prev ||
          prev.top !== next.top ||
          prev.left !== next.left ||
          prev.width !== next.width ||
          prev.height !== next.height
        ) {
          rectRef.current = next;
          setRectSnapshot(next);
        }
      }

      frame = requestAnimationFrame(update);
    }

    update();

    return () => cancelAnimationFrame(frame);
  }, [activeId]);

  /* ========================= */

  if (!devtoolsOpen || !activeId) return null;

  const rect = rectSnapshot;
  if (!rect) return null;

  const win = windows.find((w) => w.id === activeId);
  const app = win ? appRegistry[win.appId] : null;

  /* ========================= */
  /* 🎨 RENDER */

  return (
    <div
      data-devtools-overlay
      className='fixed inset-0 z-[9997] pointer-events-none'>
      {/* 🔥 BORDER */}
      <div
        className={`
          absolute rounded-lg border-2
          ${
            selectedId
              ? "border-yellow-400 shadow-[0_0_25px_rgba(250,204,21,0.7)]"
              : "border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.6)]"
          }
        `}
        style={{
          transform: `translate(${rect.left}px, ${rect.top}px)`,
          width: rect.width,
          height: rect.height,
        }}
      />

      {/* 🔥 LABEL */}
      {app && (
        <div
          className={`
            absolute px-2 py-1 text-xs rounded shadow whitespace-nowrap
            ${
              selectedId
                ? "bg-yellow-500 text-black"
                : "bg-purple-600 text-white"
            }
          `}
          style={{
            transform: `translate(${rect.left}px, ${
              rect.top - 24
            }px)`,
          }}>
          {app.name}
        </div>
      )}

      {/* 🔥 DIMENSIONS */}
      <div
        className='absolute px-2 py-1 text-[10px] bg-black/80 text-white rounded'
        style={{
          transform: `translate(${rect.left}px, ${
            rect.top + rect.height + 4
          }px)`,
        }}>
        {Math.round(rect.width)} × {Math.round(rect.height)}
      </div>

      {hoveredCode && (
        <div
          className='
      fixed z-[9999]
      max-w-md
      text-[11px]
      bg-black/90 text-green-400
      font-mono
      p-3 rounded-lg
      border border-zinc-700
      shadow-xl
      pointer-events-none
      whitespace-pre
    '
          style={{
            top: rect.top + rect.height + 8,
            left: rect.left,
          }}>
          {hoveredCode}
        </div>
      )}
    </div>
  );
}
