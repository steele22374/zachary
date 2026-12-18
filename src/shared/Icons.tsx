import type { ReactNode } from 'react'

const speaker = <path fill="#ac8eff" d="M4 14h7L22 5v30l-11-9H4Z"/>

const icons = {
  home: <>
    <path fill="#a6eaff" d="M5 18v18h10V24h10v12h10V18"/>
    <path fill="#ffcf42" d="M1 18 20 2l19 16-4 5-15-13L5 23Z"/>
  </>,
  players: <g fill="currentColor" stroke="none">
    <circle cx="12" cy="13" r="7"/><circle cx="29" cy="14" r="6"/>
    <path d="M0 33a12 12 0 0 1 24 0ZM23 23q14-6 17 10H27q0-6-4-10"/>
  </g>,
  play: <path fill="currentColor" strokeWidth="5" d="M8 5Q8 2 11 4L35 19Q37 20 35 22L11 36Q8 38 8 35Z"/>,
  lock: <>
    <path strokeWidth="5" d="M10 19v-6a10 10 0 1 1 20 0v6"/>
    <rect fill="#ffda43" x="4" y="16" width="32" height="21" rx="5"/>
    <path strokeWidth="5" d="M20 24v5"/>
  </>,
  sound: <>{speaker}<path d="M27 13q6 7 0 14m5-19q10 12 0 24"/></>,
  quiet: <>{speaker}<path d="M28 15l10 10m0-10L28 25" strokeWidth="3.5"/></>,
  diamond: <>
    <path fill="#5ae3ff" d="M3 15l8-10h19l8 10-18 21Z"/>
    <path fill="#2099f6" stroke="none" d="M5 16h30L20 34Z"/>
    <path fill="#8cffff" d="M12 15l8-10 8 10-8 21Z"/>
    <path d="M4 15h33M11 5l1 10M30 5l-2 10"/>
    <path stroke="white" d="M7 12l4-5"/>
  </>,
  heart: <path fill="#ff5366" d="M20 36C-19 11 14-6 20 11 29-6 57 11 20 36Z"/>,
  sword: <>
    <path fill="#bdccee" d="M9 25L28 5l9-2-2 10-19 19Z"/>
    <path d="M16 24l15-15" stroke="white"/>
    <path strokeWidth="7" d="M14 26l-9 9"/>
    <path stroke="#ff9754" d="M14 26l-9 9"/>
    <path fill="#ffd147" d="M5 23l4-4 13 13-4 4Z"/>
  </>,
  shield: <>
    <path fill="#6ccaff" d="M20 2l16 6q1 21-16 30Q3 30 4 8Z"/>
    <path fill="#4777ec" stroke="none" d="M20 6l12 5q0 15-12 22Z"/>
    <path stroke="white" d="M10 12l7-3"/>
  </>,
  bag: <>
    <path fill="#ffbe4c" d="M6 12h28l3 24H3Z"/>
    <path d="M13 16V9a7 7 0 1 1 14 0v7m-13 8q6 8 12 0"/>
  </>,
  restart: <path strokeWidth="4" d="M7 17a14 14 0 1 1 2 13M5 6v12h12"/>,
  star: <path fill="#ffda43" d="M20 1l5 13 13 1-10 9 3 13-11-7-12 7 3-13-9-9 13-1Z"/>,
  bolt: <path fill="#ffda42" d="M21 2h13L23 16h10L9 39l7-17H6Z"/>,
}

export function Icon({ name }: { name: keyof typeof icons }) {
  return <IconFrame>{icons[name]}</IconFrame>
}

export function IconFrame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true"
      strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}
