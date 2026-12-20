import { categories, fresh, limit, wardrobe, type Outfit } from './snow.ts'

export type Photo = { radii: number[], color: string, outfit: Outfit, taken: number }
export const albumKey = 'zachary.frosty.album.v1'

export function readPhotos(storage: Pick<Storage,'getItem'>): Photo[] {
  const raw = storage.getItem(albumKey)
  if (raw === null) return []
  const photos: Photo[] = JSON.parse(raw)
  if (!Array.isArray(photos) || !photos.every(p =>
    Array.isArray(p.radii) && p.radii.length === 3 &&
    p.radii.every((r:number) => Number.isFinite(r) && r >= fresh.r && r <= limit) &&
    Number.isFinite(p.taken) && /^#[0-9a-f]{6}$/i.test(p.color) &&
    categories.every(k => Number.isInteger(p.outfit[k]) && wardrobe[k][p.outfit[k]])
  )) throw Error('Invalid picture book')
  return photos
}

// Keep compact, independent snapshots of the snowballs and decorations.
export function savePhoto(storage: Pick<Storage,'getItem'|'setItem'>, photo: Photo) {
  const photos = [photo, ...readPhotos(storage)]
  storage.setItem(albumKey, JSON.stringify(photos))
  return photos
}
