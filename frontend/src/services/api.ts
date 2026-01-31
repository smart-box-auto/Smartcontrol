// src/services/api.ts
// Camada simples de comunicacao com o backend.
// Mantemos tudo centralizado aqui para facilitar alteracoes futuras.

export type StatusResponse = {
  online: boolean
  wifi_connected: boolean
  system_active: boolean
  last_seen: string
}

export type LightItem = {
  id: number
  name: string
  on: boolean
}

export type LightsResponse = {
  lights: LightItem[]
}

export type AirConditionerResponse = {
  on: boolean
  temp: number
  mode: string
}

export type LockResponse = {
  locked: boolean
  auto_lock_at: string | null
}

export type EnergyResponse = {
  kw_now: number
  kwh_today: number
  kwh_30d: number
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

// Funcao de requisicao generica com tratamento de erro amigavel.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${path}`
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    // Tentamos ler uma mensagem de erro vinda da API.
    const message = await response.text()
    throw new Error(message || "Erro inesperado na API")
  }

  return (await response.json()) as T
}

export const api = {
  getStatus: () => request<StatusResponse>("/api/status"),
  getLights: () => request<LightsResponse>("/api/lights"),
  toggleLight: (id: number) =>
    request<LightsResponse>(`/api/lights/${id}/toggle`, {
      method: "POST",
    }),
  setAllLights: (state: boolean) =>
    request<LightsResponse>("/api/lights/all", {
      method: "POST",
      body: JSON.stringify({ state }),
    }),
  getAc: () => request<AirConditionerResponse>("/api/ac"),
  setAcPower: (on: boolean) =>
    request<AirConditionerResponse>("/api/ac/power", {
      method: "POST",
      body: JSON.stringify({ on }),
    }),
  setAcTemp: (temp: number) =>
    request<AirConditionerResponse>("/api/ac/temp", {
      method: "POST",
      body: JSON.stringify({ temp }),
    }),
  getLock: () => request<LockResponse>("/api/lock"),
  openLock: () => request<LockResponse>("/api/lock/open", { method: "POST" }),
  getEnergy: () => request<EnergyResponse>("/api/energy"),
}
