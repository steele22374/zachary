import { IconFrame } from '../../shared/Icons'
import type { Item } from './game'

const items = {
  freezy: <>
    <path fill="#9ff8ff" d="M16 4l5-3 15 8-3 23-15 6-15-8V10Z"/>
    <path fill="#56c4ff" d="M4 11l15 7-1 20-15-8ZM19 18l17-9-3 23-15 6Z"/>
    <path stroke="white" d="M10 10l10-4m6 12-1 13m-4-8 9 3m0-7-9 10M8 18l3 2"/>
  </>,
  bomb: <>
    <path strokeWidth="4" d="M24 13Q23 1 34 7"/>
    <circle fill="#49415e" cx="17" cy="24" r="14"/>
    <path stroke="white" d="M8 23q1-5 6-6"/>
    <path fill="#fece32" stroke="#ff7742" d="M31 6l-3-3 5 1 3-3-1 5 3 3-5-1-3 4Z"/>
  </>,
  dynamite: <g transform="rotate(28 20 20)">
    <path d="M18 7q0-9 11-5"/>
    <path fill="#ff5047" d="M7 9h27v26H7Z"/>
    <path fill="#ff7962" d="M16 7h10v30H16Z"/>
    <path fill="#ffc631" d="M6 16h29v10H6Z"/>
    <path d="M16 20h10"/>
  </g>,
  nuke: <g transform="rotate(32 20 20)">
    <path fill="#ff714d" d="M12 20L6 32l10-2v8h8v-8l10 2-6-12Z"/>
    <path fill="#ffda47" d="M11 29Q5 10 20 2q14 7 9 27Z"/>
    <path fill="#ff6839" d="M11 13l18-1q-1-5-9-10-8 4-9 11Z"/>
    <circle cx="20" cy="20" r="3" fill="currentColor"/>
  </g>,
}

export function ItemIcon({ name }: { name: Item }) {
  return <IconFrame>{items[name]}</IconFrame>
}
