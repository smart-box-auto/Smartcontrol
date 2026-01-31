// src/components/LightingPanel.tsx
// Card principal de iluminacao com 8 lampadas.

import { motion } from "framer-motion"
import { Lightbulb } from "lucide-react"
import type { LightItem } from "../services/api"

type LightingPanelProps = {
  lights: LightItem[]
  onToggle: (id: number) => void
  onAll: (state: boolean) => void
}

export function LightingPanel({ lights, onToggle, onAll }: LightingPanelProps) {
  // Quando qualquer lampada esta ligada, o card ganha glow para destaque.
  const anyOn = lights.some((light) => light.on)

  return (
    <motion.section
      className={`card-base p-5 md:p-6 ${anyOn ? "card-active" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
            Iluminação
          </p>
          <h2 className="font-display text-2xl font-semibold text-white">
            Controle de Luzes
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            className="btn-base btn-primary hover:brightness-110 active:scale-95"
            onClick={() => onAll(true)}
          >
            Ligar Todas
          </button>
          <button
            className="btn-base btn-muted hover:brightness-110 active:scale-95"
            onClick={() => onAll(false)}
          >
            Desligar Todas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {lights.map((light) => (
          <motion.button
            key={light.id}
            onClick={() => onToggle(light.id)}
            className={`device-tile flex h-24 flex-col items-center justify-center gap-2 text-sm font-medium text-gray-200 ${
              light.on ? "device-active text-loft-yellow" : "hover:border-gray-500"
            }`}
            initial={false}
            animate={{ scale: light.on ? 1.02 : 1, opacity: light.on ? 1 : 0.85 }}
            transition={{ duration: 0.25 }}
            whileTap={{ scale: 0.96 }}
            whileHover={{ y: -2 }}
          >
            <Lightbulb
              size={24}
              className={light.on ? "text-loft-yellow" : "text-gray-400"}
            />
            {light.name}
          </motion.button>
        ))}
      </div>
    </motion.section>
  )
}
