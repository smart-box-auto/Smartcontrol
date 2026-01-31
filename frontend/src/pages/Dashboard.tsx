// src/pages/Dashboard.tsx
// Tela principal do painel (mobile-first e responsiva).

import { useCallback, useEffect, useMemo, useState } from "react"
import { AirConditionerCard } from "../components/AirConditionerCard"
import { EnergyCard } from "../components/EnergyCard"
import { HeaderStatus } from "../components/HeaderStatus"
import { LightingPanel } from "../components/LightingPanel"
import { LockCard } from "../components/LockCard"
import { ToastHost, type ToastItem } from "../components/ToastHost"
import { usePolling } from "../hooks/usePolling"
import {
  api,
  type AirConditionerResponse,
  type EnergyResponse,
  type LightItem,
  type LockResponse,
  type StatusResponse,
} from "../services/api"

const defaultLights: LightItem[] = [
  { id: 1, name: "Sala", on: false },
  { id: 2, name: "Quarto", on: false },
  { id: 3, name: "Cozinha", on: false },
  { id: 4, name: "Banheiro", on: false },
  { id: 5, name: "Escritório", on: false },
  { id: 6, name: "Corredor", on: false },
  { id: 7, name: "Varanda", on: false },
  { id: 8, name: "Lavabo", on: false },
]

const defaultStatus: StatusResponse = {
  online: false,
  wifi_connected: false,
  system_active: false,
  last_seen: new Date().toISOString(),
}

const defaultAc: AirConditionerResponse = {
  on: false,
  temp: 22,
  mode: "Auto",
}

const defaultLock: LockResponse = {
  locked: true,
  auto_lock_at: null,
}

const defaultEnergy: EnergyResponse = {
  kw_now: 2.45,
  kwh_today: 8.32,
  kwh_30d: 7.5,
}

export function Dashboard() {
  const [status, setStatus] = useState<StatusResponse>(defaultStatus)
  const [lights, setLights] = useState<LightItem[]>(defaultLights)
  const [ac, setAc] = useState<AirConditionerResponse>(defaultAc)
  const [lock, setLock] = useState<LockResponse>(defaultLock)
  const [energy, setEnergy] = useState<EnergyResponse>(defaultEnergy)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [lockCountdown, setLockCountdown] = useState(15)
  const lockAutoSeconds = 15

  const addToast = useCallback((type: ToastItem["type"], message: string) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev, { id, type, message }])

    // Remove automaticamente apos 3s.
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 3000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const refreshStatus = useCallback(async () => {
    try {
      const data = await api.getStatus()
      setStatus(data)
    } catch (error) {
      addToast("error", "Falha ao buscar status do sistema.")
    }
  }, [addToast])

  const refreshLights = useCallback(async () => {
    try {
      const data = await api.getLights()
      setLights(data.lights)
    } catch (error) {
      addToast("error", "Falha ao buscar luzes.")
    }
  }, [addToast])

  const refreshAc = useCallback(async () => {
    try {
      const data = await api.getAc()
      setAc(data)
    } catch (error) {
      addToast("error", "Falha ao buscar ar-condicionado.")
    }
  }, [addToast])

  const refreshLock = useCallback(async () => {
    try {
      const data = await api.getLock()
      setLock(data)
    } catch (error) {
      addToast("error", "Falha ao buscar fechadura.")
    }
  }, [addToast])

  const refreshEnergy = useCallback(async () => {
    try {
      const data = await api.getEnergy()
      setEnergy(data)
    } catch (error) {
      addToast("error", "Falha ao buscar energia.")
    }
  }, [addToast])

  // Busca inicial.
  useEffect(() => {
    Promise.all([refreshStatus(), refreshLights(), refreshAc(), refreshLock()])
  }, [refreshStatus, refreshLights, refreshAc, refreshLock])

  // Consulta periodica da energia a cada 5s.
  usePolling(refreshEnergy, 5000)

  // Atualiza o contador da fechadura a partir do auto_lock_at.
  useEffect(() => {
    if (!lock.locked && lock.auto_lock_at) {
      const updateCountdown = () => {
        // Garante interpretacao em UTC quando a string nao tem fuso.
        const isoString = lock.auto_lock_at!.endsWith("Z")
          ? lock.auto_lock_at!
          : `${lock.auto_lock_at}Z`
        const target = new Date(isoString).getTime()
        const diffSeconds = Math.max(0, Math.ceil((target - Date.now()) / 1000))
        setLockCountdown(Math.min(lockAutoSeconds, diffSeconds))
      }

      updateCountdown()
      const interval = window.setInterval(updateCountdown, 1000)
      return () => window.clearInterval(interval)
    }

    setLockCountdown(lockAutoSeconds)
  }, [lock.locked, lock.auto_lock_at])

  // Quando chegar a 0, pedimos o status novamente para confirmar o travamento.
  useEffect(() => {
    if (!lock.locked && lockCountdown === 0) {
      refreshLock()
    }
  }, [lock.locked, lockCountdown, refreshLock])

  const handleToggleLight = async (id: number) => {
    try {
      const data = await api.toggleLight(id)
      setLights(data.lights)
      addToast("success", "Luz atualizada!")
    } catch (error) {
      addToast("error", "Não foi possível alternar a luz.")
    }
  }

  const handleAllLights = async (state: boolean) => {
    try {
      const data = await api.setAllLights(state)
      setLights(data.lights)
      addToast("success", state ? "Todas ligadas!" : "Todas desligadas!")
    } catch (error) {
      addToast("error", "Não foi possível atualizar todas as luzes.")
    }
  }

  const handlePowerAc = async (on: boolean) => {
    try {
      const data = await api.setAcPower(on)
      setAc(data)
      addToast("success", on ? "Ar-condicionado ligado!" : "Ar desligado!")
    } catch (error) {
      addToast("error", "Falha ao atualizar ar-condicionado.")
    }
  }

  const handleTempAc = async (temp: number) => {
    try {
      const data = await api.setAcTemp(temp)
      setAc(data)
    } catch (error) {
      addToast("error", "Falha ao atualizar temperatura.")
    }
  }

  const handleOpenLock = async () => {
    try {
      const data = await api.openLock()
      setLock(data)
      addToast("success", "Porta destrancada!")
    } catch (error) {
      addToast("error", "Falha ao abrir a porta.")
    }
  }

  const statusLastSeen = useMemo(() => {
    return status.last_seen || new Date().toISOString()
  }, [status.last_seen])

  return (
    <div className="min-h-screen bg-loft-black text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-8">
        <HeaderStatus
          online={status.online}
          wifiConnected={status.wifi_connected}
          systemActive={status.system_active}
          lastSeen={statusLastSeen}
        />

        <LightingPanel
          lights={lights}
          onToggle={handleToggleLight}
          onAll={handleAllLights}
        />

        <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <AirConditionerCard
            ac={ac}
            onPower={handlePowerAc}
            onTempChange={handleTempAc}
          />
          <LockCard
            locked={lock.locked}
            secondsLeft={lockCountdown}
            onOpen={handleOpenLock}
          />
        </div>

        <EnergyCard energy={energy} />
      </div>

      <ToastHost toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
