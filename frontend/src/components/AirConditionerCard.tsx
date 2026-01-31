// src/components/AirConditionerCard.tsx
// Card de controle do ar-condicionado.

import { motion } from "framer-motion"
import { Fan, Snowflake } from "lucide-react"
import { useEffect, useState } from "react"
import type { AirConditionerResponse } from "../services/api"

type AirConditionerCardProps = {
  ac: AirConditionerResponse
  onTempChange: (temp: number) => void
  onPower: (on: boolean) => void
}

export function AirConditionerCard({
  ac,
  onTempChange,
  onPower,
}: AirConditionerCardProps) {
  const minTemp = 16
  const maxTemp = 30
  // Estado local apenas para efeito visual do Turbo.
  const [turboOn, setTurboOn] = useState(false)

  // Quando o ar estiver OFF, desligamos o Turbo para manter coerencia visual.
  useEffect(() => {
    if (!ac.on && turboOn) setTurboOn(false)
  }, [ac.on, turboOn])

  return (
    <motion.section
      className={`card-base p-6 ${ac.on ? "card-active" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
            Ar-condicionado
          </p>
          <h2 className="font-display text-xl font-semibold text-white">
            Clima
          </h2>
        </div>
        {/* Animacao sutil para reforcar que o ar esta ativo */}
        <motion.div
          className={`icon-bevel ${ac.on ? "text-loft-yellow" : "text-gray-400"}`}
          animate={
            ac.on
              ? { opacity: [0.6, 1], scale: [1, 1.08] }
              : { opacity: 0.55, scale: 1 }
          }
          transition={{
            duration: 1.6,
            repeat: ac.on ? Infinity : 0,
            repeatType: "mirror",
          }}
        >
          <Snowflake size={22} />
        </motion.div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">Temperatura</p>
          <div className="flex items-end gap-2">
            <span className="font-display text-5xl text-white">{ac.temp}°</span>
            <span className="text-xs uppercase tracking-[0.2em] text-gray-500">
              {ac.mode}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            className="rounded-full border border-white/10 bg-loft-mid px-3 py-1 text-lg font-semibold text-white transition hover:border-loft-yellow active:scale-95"
            onClick={() => onTempChange(Math.min(maxTemp, ac.temp + 1))}
          >
            +
          </button>
          <button
            className="rounded-full border border-white/10 bg-loft-mid px-3 py-1 text-lg font-semibold text-white transition hover:border-loft-yellow active:scale-95"
            onClick={() => onTempChange(Math.max(minTemp, ac.temp - 1))}
          >
            -
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2">
        {/* ON recebe glow para priorizar o estado ativo */}
        <button
          className={`flex-1 btn-base ${
            ac.on ? "btn-primary btn-glow" : "btn-muted"
          }`}
          onClick={() => onPower(true)}
        >
          ON
        </button>
        <button
          className={`flex-1 btn-base ${
            !ac.on ? "btn-dark" : "btn-muted"
          }`}
          onClick={() => onPower(false)}
        >
          OFF
        </button>
        {/* Botao extra para modo Turbo com simbolo de turbina */}
        <button
          className={`flex-1 btn-base inline-flex items-center justify-center gap-2 ${
            turboOn ? "btn-primary btn-glow" : "btn-dark"
          }`}
          onClick={() => setTurboOn((prev) => !prev)}
        >
          <motion.span
            animate={turboOn ? { rotate: 360 } : { rotate: 0 }}
            transition={
              turboOn
                ? { duration: 1.2, repeat: Infinity, ease: "linear" }
                : { duration: 0.3 }
            }
            className="inline-flex"
          >
            <Fan size={16} />
          </motion.span>
          Turbo
        </button>
      </div>
    </motion.section>
  )
}
