import { readHouse, type House } from './house.ts'

export type Photo = { house: House, taken: number, room?: [number,number] }
export const albumKey = 'zachary.dream-house.album.v1'

export function photosFrom(storage: Pick<Storage,'getItem'>): Photo[] {
  const raw = storage.getItem(albumKey)
  if (raw === null) return []
  const photos: Photo[] = JSON.parse(raw)
  if (!Array.isArray(photos)) throw Error('Unreadable book')
  for (const photo of photos) {
    if (!photo.house || !Number.isFinite(photo.taken)) throw Error('Unreadable picture')
    readHouse(JSON.stringify(photo.house))
    if (photo.room && !photo.house.columns[photo.room[0]]?.[photo.room[1]]) throw Error('Missing room')
  }
  return photos
}

export function savePicture(storage: Pick<Storage,'getItem'|'setItem'>, next: Photo, automatic = false) {
  const photos = photosFrom(storage)
  // Starting over right after a snapshot shouldn't create a duplicate.
  if (automatic && photos[0] && !photos[0].room &&
      JSON.stringify(photos[0].house) === JSON.stringify(next.house)) return photos
  const updated = [next,...photos]
  storage.setItem(albumKey,JSON.stringify(updated))
  return updated
}
