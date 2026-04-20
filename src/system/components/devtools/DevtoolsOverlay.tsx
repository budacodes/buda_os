"use client";

import { useSystemStore } from "@/store/useSystemStore";
import { appRegistry } from "@/core/registry/appRegistry";
import { motion, AnimatePresence } from "framer-motion";

export function DevtoolsOverlay() {
  const windows = useSystemStore((s) => s.windows);
  const open = useSystemStore((s) => s.devtoolsOpen);

  const activeWindow =
    windows.length > 0
      ? windows.reduce((prev, curr) =>
          curr.z > prev.z ? curr : prev,
        )
      : null;

  const app = activeWindow
    ? appRegistry[activeWindow.appId]
    : null;

  return (
    <AnimatePresence>
      {open && (
        <div className='fixed inset-0 z-[9998] pointer-events-none'>
          {/* 🔥 PAINEL */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.8,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.8,
              y: 20,
            }}
            transition={{
              duration: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className='
              absolute bottom-25 right-10
              w-80 max-h-[70vh]
              bg-zinc-900 border border-zinc-700
              rounded-xl shadow-2xl
              p-4 pointer-events-auto
              overflow-auto
              backdrop-blur-md
              pb-32
            '>
            {app ? (
              <>
                <h1 className='text-lg font-semibold'>
                  {app.name}
                </h1>

                <p className='text-zinc-400 text-sm'>
                  {app.meta.description}
                </p>

                <div className='mt-4 text-sm'>
                  <span className='text-zinc-400'>
                    Framework
                  </span>

                  <div>{app.meta.framework}</div>
                </div>

                <div className='mt-4 text-sm'>
                  <span className='text-zinc-400'>
                    Stack
                  </span>

                  <div className='flex flex-wrap gap-2 mt-1'>
                    {app.meta.tech.map((t) => (
                      <span
                        key={t}
                        className='px-2 py-1 bg-zinc-700 rounded'>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* PATTERNS */}
                <div className='mt-4 text-sm'>
                  <span className='text-zinc-400'>
                    Patterns
                  </span>

                  <div className='flex flex-wrap gap-2 mt-1'>
                    {app.meta.patterns.map((p) => (
                      <span
                        key={p}
                        className='px-2 py-1 bg-purple-700/40 rounded'>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* REASON */}
                <div className='mt-4 text-sm'>
                  <span className='text-zinc-400'>
                    Why this stack?
                  </span>

                  <p className='mt-1 text-zinc-300'>
                    {app.meta.reason}
                  </p>
                </div>
              </>
            ) : (
              <span className='text-zinc-400'>
                Nenhuma janela ativa
              </span>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
