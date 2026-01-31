// src/components/HeaderStatus.tsx
// Cabecalho com status do sistema.

import { motion } from "framer-motion"
import { Activity, ShieldCheck, Wifi } from "lucide-react"
import logo from "../../SMARTBOX AMARELO-01.png"

type HeaderStatusProps = {
  online: boolean
  wifiConnected: boolean
  systemActive: boolean
  lastSeen: string
}

function StatusPill({
  label,
  ok,
  icon: Icon,
}: {
  label: string
  ok: boolean
  icon: typeof Activity
}) {
  return (
    <span
      className={`status-pill ${ok ? "status-pill--on" : "text-gray-400"}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          ok ? "bg-loft-yellow" : "bg-gray-500"
        }`}
      />
      <Icon size={14} />
      {label}
    </span>
  )
}

export function HeaderStatus({
  online,
  wifiConnected,
  systemActive,
  lastSeen,
}: HeaderStatusProps) {
  return (
    <motion.header
      className="flex flex-col gap-4"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.6em] text-gray-400">
          Smart Loft
        </p>
        {/* Logo substitui o titulo principal conforme solicitado */}
        <div className="self-start">
          {/* Logo no canto esquerdo e em tamanho dobrado */}
          <img
            src={logo}
            alt="Smart Loft Control"
            className="h-20 w-auto object-contain md:h-24"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <StatusPill label="Online" ok={online} icon={Activity} />
        <StatusPill label="Wi-Fi conectado" ok={wifiConnected} icon={Wifi} />
        <StatusPill label="Sistema ativo" ok={systemActive} icon={ShieldCheck} />
      </div>

      <p className="text-xs text-gray-500">
        Última atualização: {new Date(lastSeen).toLocaleString("pt-BR")}
      </p>
    </motion.header>
  )
}
