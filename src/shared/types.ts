import type { ComponentType } from 'react'

export type GameControls = { muted: boolean, toggleSound: () => void }

export type GameEntry = {
  id: string
  title: string
  creator: string
  players: string
  Cover: ComponentType
  Game: ComponentType<GameControls>
}
