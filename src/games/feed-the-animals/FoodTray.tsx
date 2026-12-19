import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'

type Choice = { food: string, snack: string }
type Gesture = { id: number, x: number, y: number, dragging: boolean }
type Props = { choices: Choice[], disabled: boolean, feed: (food: string) => void }

function overHungryPen(x: number, y: number) {
  return Boolean(document.elementFromPoint(x, y)?.closest('.zoo .animal[data-hungry]'))
}

function foodPosition(event: PointerEvent<HTMLButtonElement>) {
  const size = Math.min(72, Math.max(36, Math.min(innerWidth, innerHeight) * 0.08))
  const { clientX: x, clientY: y } = event
  if (event.pointerType !== 'touch') return { x, y, size, over: overHungryPen(x, y) }

  // The icon is anchored at its bottom edge. Keep it visible near the top.
  const bottom = Math.max(size + 4, y - 26)
  return {
    x, y: bottom, size,
    // Accept aiming with either the lifted snack or the fingertip.
    over: overHungryPen(x, bottom - size / 2) || overHungryPen(x, y),
  }
}

export function FoodTray({ choices, disabled, feed }: Props) {
  const gesture = useRef<Gesture | null>(null)
  const [preview, setPreview] = useState<{ x: number, y: number, size: number, snack: string, over: boolean } | null>(null)

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (disabled || !event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
  }

  function move(event: PointerEvent<HTMLButtonElement>, snack: string) {
    const press = gesture.current
    if (!press || press.id !== event.pointerId) return
    const { clientX: x, clientY: y } = event
    // Small finger movements are still taps.
    if (!press.dragging && Math.hypot(x - press.x, y - press.y) < 9) return
    press.dragging = true
    setPreview({ ...foodPosition(event), snack })
  }

  function finish(event: PointerEvent<HTMLButtonElement>, food?: string) {
    const press = gesture.current
    if (!press || press.id !== event.pointerId) return
    gesture.current = null
    setPreview(null)
    if (!food) return
    const { clientX: x, clientY: y } = event
    const dragged = press.dragging || Math.hypot(x - press.x, y - press.y) >= 9
    if (!dragged || foodPosition(event).over) feed(food)
  }

  return (
    <div className="foods" data-over={preview?.over || undefined}>
      {choices.map(({ food, snack }) =>
        <button key={food} disabled={disabled}
          onPointerDown={start}
          onPointerMove={event => move(event, snack)}
          onPointerUp={event => finish(event, food)}
          onPointerCancel={event => finish(event)}
          onLostPointerCapture={event => finish(event)}
          onClick={event => {
            // Pointer releases are handled above. Keep keyboard and assistive clicks.
            if (event.detail === 0) feed(food)
          }}>
          <span aria-hidden="true">{snack}</span>{food}
        </button>)}
      {preview && <span className="carried-food" aria-hidden="true"
        style={{ left: preview.x, top: preview.y, fontSize: preview.size }}>{preview.snack}</span>}
    </div>
  )
}
