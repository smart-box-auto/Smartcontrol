// src/components/ToastHost.tsx
// Toasts simples para feedback rapido (sem libs externas).

import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, AlertTriangle } from "lucide-react"

export type ToastItem = {
  id: string
  type: "success" | "error"
  message: string
}

type ToastHostProps = {
  toasts: ToastItem[]
  onRemove: (id: string) => void
}

export function ToastHost({ toasts, onRemove }: ToastHostProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm shadow-lg ${
              toast.type === "success"
                ? "border-loft-yellow/40 bg-loft-mid text-white"
                : "border-red-400/40 bg-loft-mid text-red-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={18} className="text-loft-yellow" />
            ) : (
              <AlertTriangle size={18} className="text-red-300" />
            )}
            <span>{toast.message}</span>
            <button
              className="ml-auto text-xs text-gray-400 hover:text-white"
              onClick={() => onRemove(toast.id)}
            >
              Fechar
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
