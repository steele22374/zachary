// Only game data may cross sites. No sessions, credentials or pending requests.
const keys = new Set([
  'zachary.restaurant.v1', 'zachary.dream-house.v1', 'zachary.dream-house.album.v1',
  'zachary.frosty.album.v1', 'chip-dash-v1', 'hub-device-name-v1', 'hub-ideas-v1'
])
const allowed = (key: string) => keys.has(key) ||
  ['hub-favorites-v1:', 'astra-controls-', 'make-and-bake-v1-', 'clean-animals-v1-'].some(prefix => key.startsWith(prefix))

export function readSaves(storage: Storage) {
  const entries: string[][] = []
  for (let i=0; i<storage.length; i++) {
    const key=storage.key(i)
    if (key && allowed(key)) entries.push([key,storage.getItem(key)!])
  }
  return entries
}

export function copySaves(storage: Storage, entries: unknown) {
  if (!Array.isArray(entries)) throw Error('Missing saves')
  let count=0
  for (const entry of entries) {
    if (!Array.isArray(entry)) continue
    const [key,value]=entry
    if (typeof key!=='string'||!allowed(key)||typeof value!=='string'||storage.getItem(key)!==null) continue
    storage.setItem(key,value)
    count++
  }
  return count
}
