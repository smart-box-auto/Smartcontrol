// src/components/LockCard.tsx
// Card da fechadura com contador de travamento automatico.

import { motion } from "framer-motion"
import { Lock, LockOpen } from "lucide-react"

type LockCardProps = {
  locked: boolean
  secondsLeft: number
  onOpen: () => void
}

export function LockCard({ locked, secondsLeft, onOpen }: LockCardProps) {
  // Controle visual do arco do contador de 15s.
  const maxSeconds = 15
  const progress = locked ? 1 : Math.max(0, secondsLeft) / maxSeconds
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - progress)

  return (
    <motion.section
      className={`card-base p-6 ${!locked ? "card-active" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
            Fechadura
          </p>
          <h2 className="font-display text-xl font-semibold text-white">
            Porta Loft
          </h2>
        </div>
        <div className="relative flex h-16 w-16 items-center justify-center">
          <svg className="absolute inset-0" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              stroke="#2A2D36"
              strokeWidth="6"
              fill="none"
            />
            <motion.circle
              cx="32"
              cy="32"
              r={radius}
              stroke="#FFC700"
              strokeWidth="6"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="lock-arc"
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.4 }}
            />
          </svg>
          <div className={`icon-bevel ${locked ? "text-gray-400" : "text-loft-yellow"}`}>
            {locked ? <Lock size={20} /> : <LockOpen size={20} />}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm text-gray-400">Status</p>
        <p
          className={`font-display text-2xl ${
            locked ? "text-white" : "text-loft-yellow"
          }`}
        >
          {locked ? "Trancada" : "Destrancada"}
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-white/5 bg-loft-mid px-4 py-3">
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Trava automática
        </p>
        <p className="text-lg text-white">
          {locked ? "Ativa" : `${secondsLeft}s para travar`}
        </p>
      </div>

      <button
        className="btn-base btn-primary btn-glow mt-6 w-full py-4 hover:brightness-110 active:scale-95"
        onClick={onOpen}
      >
        ABRIR PORTA
      </button>
    </motion.section>
  )
}
