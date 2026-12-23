import { useCallback, useEffect, useRef, useState } from 'react'
import { albumKey, deviceName } from '../shared/Device'
import { studio } from './studio'

type Favorites = {
  ids: Set<string>
  name?: string
  localKey?: string
  secret?: string
}

function localFavorites(): Favorites {
  const nickname = deviceName().normalize('NFKC').toLowerCase().replace(/\s+/g, ' ')
  const localKey = 'hub-favorites-v1:' + nickname
  try {
    const saved = JSON.parse(localStorage.getItem(localKey) ?? '[]')
    if (Array.isArray(saved)) return { localKey, ids: new Set(saved.filter(id => typeof id === 'string')) }
  } catch { /* A damaged list should not block the game menu. */ }
  return { localKey, ids: new Set() }
}

async function familyFavorites(secret: string, change?: { id: string, favorite: boolean }): Promise<Favorites> {
  const response = await fetch(studio + '/albums', {
    method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ game: 'hub', action: 'favorites', secret, ...change }),
    signal: AbortSignal.timeout(10000),
  })
  if (!change && response.status === 401) return localFavorites()
  if (!response.ok) throw Error()
  const { favorites, name } = await response.json()
  return { ids: new Set(favorites), name, secret }
}

export function useFavorites(home: boolean) {
  const [list, setList] = useState<Favorites>({ ids: new Set() })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(new Set<string>())
  const [error, setError] = useState('')
  // Ignore responses from a previous player, including a sign-in from another tab.
  const request = useRef(0)
  const refresh = useCallback(async () => {
    const current = ++request.current
    setLoading(true)
    setSaving(new Set())
    setError('')
    try {
      const secret = localStorage.getItem(albumKey)
      if (secret) setList({ ids: new Set() })
      const next = secret ? await familyFavorites(secret) : localFavorites()
      if (request.current === current) setList(next)
    } catch {
      if (request.current === current) {
        setList({ ids: new Set() })
        setError('Couldn’t load favorites.')
      }
    } finally {
      if (request.current === current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!home) return
    void refresh()
    function onStorage(event: StorageEvent) {
      if (!event.key || event.key === albumKey || event.key.startsWith('hub-')) void refresh()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('online', refresh)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('online', refresh)
      request.current++
    }
  }, [home, refresh])

  async function toggle(id: string) {
    if (loading || saving.has(id) || error) return
    const current = request.current
    const ids = new Set(list.ids)
    const favorite = !ids.has(id)
    if (favorite) ids.add(id)
    else ids.delete(id)
    setList({ ...list, ids })
    try {
      if (list.localKey) localStorage.setItem(list.localKey, JSON.stringify([...ids]))
      else {
        if (!list.secret || list.secret !== localStorage.getItem(albumKey)) return refresh()
        setSaving(previous => new Set(previous).add(id))
        await familyFavorites(list.secret, { id, favorite })
      }
    } catch {
      if (request.current === current) {
        // A different star may have saved while this one was in flight.
        setList(previous => {
          const restored = new Set(previous.ids)
          if (favorite) restored.delete(id)
          else restored.add(id)
          return { ...previous, ids: restored }
        })
        setError('Couldn’t save that favorite.')
      }
    } finally {
      if (request.current === current && list.secret) {
        setSaving(previous => {
          const next = new Set(previous)
          next.delete(id)
          return next
        })
      }
    }
  }

  return { ids: list.ids, name: list.name, toggle, refresh, error, disabled: (id: string) => loading || saving.has(id) || !!error }
}
