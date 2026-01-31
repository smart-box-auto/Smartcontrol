// src/components/EnergyCard.tsx
// Card de consumo com um medidor simples em SVG.

import { motion } from "framer-motion"
import { Zap } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { EnergyResponse } from "../services/api"

type EnergyCardProps = {
  energy: EnergyResponse
}

export function EnergyCard({ energy }: EnergyCardProps) {
  // Definimos um valor maximo didatico para o medidor (kW).
  const maxKw = 5
  const percent = Math.min(energy.kw_now / maxKw, 1)

  // Ajustes do arco do medidor.
  const radius = 45
  const arcLength = Math.PI * radius
  const dashOffset = arcLength * (1 - percent)

  const [kwDisplay, setKwDisplay] = useState(energy.kw_now)
  const [todayDisplay, setTodayDisplay] = useState(energy.kwh_today)
  const [monthDisplay, setMonthDisplay] = useState(energy.kwh_30d)
  const prevKw = useRef(energy.kw_now)
  const prevToday = useRef(energy.kwh_today)
  const prevMonth = useRef(energy.kwh_30d)

  // Animacao simples de contagem para dar sensacao premium.
  useEffect(() => {
    const duration = 700
    let start: number | null = null
    const from = prevKw.current
    const to = energy.kw_now
    prevKw.current = to

    let rafId = 0
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      setKwDisplay(from + (to - from) * progress)
      if (progress < 1) rafId = window.requestAnimationFrame(step)
    }
    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [energy.kw_now])

  useEffect(() => {
    const duration = 700
    let start: number | null = null
    const from = prevToday.current
    const to = energy.kwh_today
    prevToday.current = to

    let rafId = 0
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      setTodayDisplay(from + (to - from) * progress)
      if (progress < 1) rafId = window.requestAnimationFrame(step)
    }
    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [energy.kwh_today])

  useEffect(() => {
    const duration = 700
    let start: number | null = null
    const from = prevMonth.current
    const to = energy.kwh_30d
    prevMonth.current = to

    let rafId = 0
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / duration, 1)
      setMonthDisplay(from + (to - from) * progress)
      if (progress < 1) rafId = window.requestAnimationFrame(step)
    }
    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [energy.kwh_30d])

  return (
    <motion.section
      className="card-base p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
            Consumo de Energia
          </p>
          <h2 className="font-display text-xl font-semibold text-white">
            Energia
          </h2>
        </div>
        {/* Animacao sutil para dar vida ao icone de energia */}
        <motion.div
          className="rounded-full border border-loft-soft p-2 text-loft-yellow"
          animate={{ opacity: [0.6, 1], scale: [1, 1.08] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            repeatType: "mirror",
          }}
        >
          <Zap size={20} />
        </motion.div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[170px_1fr]">
        <div className="flex flex-col items-start">
          {/* Titulo separado do arco para evitar competicao visual */}
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-gray-300/80">
            Potência atual
          </p>
          <div className="relative flex w-full items-center justify-center">
            <svg viewBox="0 0 120 70" className="h-28 w-40">
            <path
              d="M10 60 A50 50 0 0 1 110 60"
              fill="none"
              stroke="#2A2D36"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <motion.path
              d="M10 60 A50 50 0 0 1 110 60"
              fill="none"
              stroke="#FFC700"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              className="energy-arc"
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.6 }}
            />
          </svg>
            <div className="absolute bottom-4 text-center">
              <p className="font-display text-2xl text-white">
                {kwDisplay.toFixed(2)}{" "}
                <span className="text-sm text-gray-400">kW</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3">
          <div className="rounded-2xl border border-white/5 bg-loft-mid px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
              Hoje
            </p>
            <p className="text-lg text-white">
              {todayDisplay.toFixed(2)} kWh
            </p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-loft-mid px-4 py-3">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
              Últ. 30 dias
            </p>
            <p className="text-lg text-white">
              {monthDisplay.toFixed(2)} kWh
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
