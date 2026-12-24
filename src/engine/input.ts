import { useEffect, useRef, type PointerEvent } from 'react'

import { clamp } from './physics'

export function point(e: PointerEvent<HTMLElement>, width: number, height: number) {
  const r = e.currentTarget.getBoundingClientRect()
  return { x: clamp((e.clientX-r.left)*width/r.width,0,width),
    y: clamp((e.clientY-r.top)*height/r.height,0,height) }
}

// One captured pointer steers. Other fingers stay free for action buttons.
export function useDrag(enabled: boolean, move: (e: PointerEvent<HTMLDivElement>) => void) {
  const active = useRef<number | null>(null)
  useEffect(() => { active.current = null }, [enabled])
  function release(e: PointerEvent<HTMLDivElement>) {
    if (active.current === e.pointerId) active.current = null
  }
  return {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (!enabled || e.button !== 0 || active.current !== null) return
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      active.current = e.pointerId
      move(e)
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (active.current === e.pointerId) move(e)
    },
    onLostPointerCapture: release, onPointerCancel: release, onPointerUp: release
  }
}

export function frames(step: (ms: number) => boolean) {
  let last = performance.now()
  function tick(now: number) {
    const dt = document.hidden ? 0 : clamp(now-last, 0, 70)
    last = now
    if (step(dt)) id = requestAnimationFrame(tick)
  }
  let id = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(id)
}
