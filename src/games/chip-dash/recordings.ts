import { albumKey, deviceName } from '../../shared/Device'
import { studio } from '../../menu/studio'
import { leaders, validTape, type Recording } from './game.ts'

const key = 'chip-dash-v1'
export function library() {
  try {
    const { name, runs } = JSON.parse(localStorage.getItem(key) || '{}')
    if (typeof name === 'string' && Array.isArray(runs)) return { name, runs: runs.filter(validTape) as Recording[] }
  } catch { /* Guest sessions can still race in memory. */ }
  return { name: deviceName() || 'Player 1', runs: [] as Recording[] }
}
export function save(name: string, runs: Recording[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ name, runs }))
    return true
  } catch { return false }
}
export function archive(run: Recording, previous: Recording[]) {
  const all = [run, ...previous]
  return [...new Set([...all.slice(0, 30), ...leaders(all)])]
}
export type Shared = Recording & { mine?: boolean }
export async function family(action: 'list' | 'share' | 'remove', tape?: Recording): Promise<{ entries: Shared[], saved?: boolean }> {
  let secret
  try { secret = localStorage.getItem(albumKey) } catch { /* unavailable */ }
  const join = 'Ask a parent for a Family invite in Parent Hub. Open the link on this browser to join.'
  if (!secret || !studio) throw Error(join)
  const response = await fetch(studio+'/albums', {
    method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret, game: 'chip-dash', action, tape }),
    signal: AbortSignal.timeout(15000),
  })
  if (response.status === 401) throw Error(join)
  const data = await response.json()
  if (!response.ok) throw Error(data.error || 'Family board unavailable.')
  return { entries: data.entries?.filter(validTape) ?? [], saved: data.saved }
}
