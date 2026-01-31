// src/hooks/usePolling.ts
// Hook simples para fazer consulta periodica em intervalos fixos.

import { useEffect, useRef } from "react"

export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  enabled = true,
) {
  const savedCallback = useRef(callback)

  // Mantem a referencia atualizada para evitar dependencias excessivas.
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) return

    let timer: number | null = null

    const tick = async () => {
      await savedCallback.current()
    }

    // Dispara imediatamente e depois segue o intervalo.
    tick()
    timer = window.setInterval(tick, intervalMs)

    return () => {
      if (timer) window.clearInterval(timer)
    }
  }, [intervalMs, enabled])
}
