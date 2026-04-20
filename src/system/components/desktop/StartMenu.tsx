"use client";

import { appRegistry } from "@/core/registry/appRegistry";
import { useSystemStore } from "@/store/useSystemStore";
import { useI18n } from "@/system/hooks/useI18n";
import { AnimatePresence, motion } from "framer-motion";
import { SiGithub, SiYoutubemusic } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import Image from "next/image";

export function StartMenu() {
  const startOpen = useSystemStore((s) => s.startOpen);
  const closeStart = useSystemStore((s) => s.closeStart);
  const openWindow = useSystemStore((s) => s.openWindow);

  const { t } = useI18n();

  return (
    <AnimatePresence>
      {startOpen && (
        <motion.div
          className='fixed inset-0 z-[999]'
          onClick={closeStart}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}>
          {/* MENU */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 256, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 25,
            }}
            className='
            absolute bottom-14 left-2
            w-[40vw] h-[85vh]
            bg-zinc-900/95 backdrop-blur-xl
            border border-zinc-700
            rounded-xl shadow-2xl
            flex overflow-hidden
            '>
            {/* COLUNA APPS */}
            <div className='w-1/2 p-4 flex flex-col gap-2 overflow-auto'>
              <div className='pb-4 flex w-full gap-2 items-center border-b border-zinc-700'>
                <Image
                  src='/user.jpeg'
                  alt='User'
                  width={48}
                  height={48}
                  className='rounded-full'
                />

                <div className='flex flex-col'>
                  <div className='flex flex-row'>
                    <span className='text-md font-bold text-white'>
                      Marcio Câmara
                    </span>

                    <span className='ml-1 font-normal text-zinc-400 text-md'>
                      (Buda)
                    </span>
                  </div>

                  <span className='ml-1 font-normal text-zinc-400 text-sm'>
                    marciocamarajr@gmail.com
                  </span>
                </div>
              </div>

              <h2 className='text-sm text-zinc-400 mb-2'>
                {t("startMenu.apps")}
              </h2>

              {Object.entries(appRegistry).map(
                ([id, app]) => {
                  const Icon = app.icon;

                  return (
                    <button
                      key={id}
                      onClick={() => {
                        openWindow({
                          appId: id,
                          title: app.name,
                        });
                        closeStart();
                      }}
                      className='
                        flex items-center gap-3
                        px-3 py-2 rounded
                        hover:bg-zinc-700 transition
                        text-left
                      '>
                      {Icon && <Icon size={18} />}
                      <span>{app.name}</span>
                    </button>
                  );
                },
              )}
            </div>

            {/* COLUNA LINKS */}
            <div className='w-1/2 p-4 border-l border-zinc-700 flex flex-col gap-3'>
              <h2 className='text-sm text-zinc-400'>
                Conecte-se
              </h2>

              <a
                href='https://github.com/budacodes'
                target='_blank'
                className='group flex flex-row items-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white p-3 rounded transition'>
                <SiGithub
                  className='text-zinc-400 group-hover:text-white transition-colors'
                  size={18}
                />
                GitHub
              </a>

              <a
                href='https://linkedin.com/in/budacodes'
                target='_blank'
                className='group flex flex-row items-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white p-3 rounded transition'>
                <FaLinkedin
                  className='text-zinc-400 group-hover:text-white transition-colors'
                  size={18}
                />
                LinkedIn
              </a>

              <a
                href='https://music.youtube.com/playlist?list=PLR_m0Z3hF9OCt4NQ0H9XQ8miFRwdXsbgO'
                target='_blank'
                className='group flex flex-row items-center gap-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white p-3 rounded transition'>
                <SiYoutubemusic
                  className='text-zinc-400 group-hover:text-white transition-colors'
                  size={20}
                />
                Youtube Music
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
