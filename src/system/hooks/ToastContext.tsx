"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextData {
  addToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextData>(
  {} as ToastContextData,
);

export function ToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) =>
      prev.filter((toast) => toast.id !== id),
    );
  }, []);

  const addToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);

      // Remove automaticamente após 3 segundos
      setTimeout(() => {
        removeToast(id);
      }, 3000);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      {/* Container dos Toasts */}
      <div className='fixed top-10 right-4 z-[9999] flex flex-col gap-2'>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center justify-between min-w-[250px] p-4 rounded-lg shadow-lg border text-white transition-all animate-in fade-in slide-in-from-right-4 
              ${toast.type === "success" ? "bg-emerald-600 border-emerald-500" : ""}
              ${toast.type === "error" ? "bg-rose-600 border-rose-500" : ""}
              ${toast.type === "info" ? "bg-zinc-800 border-zinc-700" : ""}
            `}>
            <span className='text-sm font-medium'>
              {toast.message}
            </span>

            <button
              onClick={() => removeToast(toast.id)}
              className='ml-4 hover:opacity-70 transition-opacity'>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
