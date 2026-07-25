export type GameLoop = {
  stop: () => void
}

export function startGameLoop(onFrame: (dt: number, now: number) => void): GameLoop {
  let requestId = 0
  let previous = performance.now()
  let stopped = false

  const frame = (now: number) => {
    if (stopped) return

    const rawDt = (now - previous) / 1000
    const dt = Math.min(rawDt, 0.05)
    previous = now

    onFrame(dt, now)
    requestId = requestAnimationFrame(frame)
  }

  requestId = requestAnimationFrame(frame)

  return {
    stop: () => {
      stopped = true
      cancelAnimationFrame(requestId)
    },
  }
}
