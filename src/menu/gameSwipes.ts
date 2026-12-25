// On touch browsers the navigation decision can happen before the first move.
// Keep pointer events flowing to the game and leave native controls tappable.
const edge = 24
const controls = 'a, button, input, textarea, select, label, summary, dialog, [role="button"], [contenteditable]'

export function protectGameSwipes(doc: Document) {
  const root = doc.documentElement
  function onStart(event: TouchEvent) {
    if (!event.cancelable || event.touches.length !== 1) return
    const x = event.touches[0].clientX
    if (x > edge && x < root.clientWidth - edge) return
    const target = event.target as Element | null
    if (target?.closest?.(controls)) return
    event.preventDefault()
  }

  root.classList.add('hub-playing')
  const options = { capture: true, passive: false }
  doc.addEventListener('touchstart', onStart, options)
  return () => {
    doc.removeEventListener('touchstart', onStart, options)
    root.classList.remove('hub-playing')
  }
}
