import { categories, fresh, limit, shades, wardrobe, type Outfit, type Paint } from './snow.ts'

export type Photo = { radii: number[], color?: string, tints?: Paint, outfit: Outfit, taken: number }
export const albumKey = 'zachary.frosty.album.v1'
type AlbumStore = Pick<Storage,'getItem'|'setItem'>

function identity(p: Photo) {
  const tint = shades(p.outfit,p.tints,p.color)
  return JSON.stringify([p.radii.map(r=>r.toFixed(3)), categories.map(k=>[
    p.outfit[k], p.outfit[k] || k==='Eyes' ? tint[k].toLowerCase() : null,
  ])])
}

export function readPhotos(storage: Pick<Storage,'getItem'>): Photo[] {
  const raw = storage.getItem(albumKey)
  if (raw === null) return []
  const photos: Photo[] = JSON.parse(raw)
  const valid = (c:string) => /^#[0-9a-f]{6}$/i.test(c)
  if (!Array.isArray(photos) || !photos.every(p =>
    Array.isArray(p.radii) && p.radii.length === 3 &&
    p.radii.every((r:number) => Number.isFinite(r) && r >= fresh.r && r <= limit) &&
    Number.isFinite(p.taken) && (p.color===undefined || valid(p.color)) &&
    categories.every(k => Number.isInteger(p.outfit[k]) && wardrobe[k][p.outfit[k]] &&
      (p.tints?.[k]===undefined || valid(p.tints[k]!)))
  )) throw Error('Invalid picture book')
  const seen = new Set<string>()
  return photos.filter(photo=>{
    const id=identity(photo)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
}

export function savePhoto(storage: AlbumStore, photo: Photo) {
  const photos = readPhotos(storage)
  const id = identity(photo)
  if (photos.some(p=>identity(p)===id)) return { photos, added:false }
  photos.unshift(photo)
  storage.setItem(albumKey, JSON.stringify(photos))
  return { photos, added:true }
}

export function deletePhoto(storage: AlbumStore, photo: Photo) {
  const id = identity(photo)
  const photos = readPhotos(storage).filter(p=>p.taken!==photo.taken || identity(p)!==id)
  storage.setItem(albumKey, JSON.stringify(photos))
  return photos
}
