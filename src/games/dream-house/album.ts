import { readHouse, type House } from './house.ts'

export type Photo = { house: House, taken: number, room?: [number,number] }
export const albumKey = 'zachary.dream-house.album.v1'

// Pictures also restore an editable house. Keep distinct interiors even
// when two houses look the same from the street.
function identity({house,room}:Photo) {
  return JSON.stringify([house,room])
}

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
  const seen = new Set<string>()
  return photos.filter(photo=>{
    const id=identity(photo)
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
}

type BookStore = Pick<Storage,'getItem'|'setItem'>

export function savePicture(storage: BookStore, next: Photo) {
  const photos = photosFrom(storage)
  const id=identity(next)
  if (photos.some(photo=>identity(photo)===id)) return {photos,added:false}
  photos.unshift(next)
  storage.setItem(albumKey,JSON.stringify(photos))
  return {photos,added:true}
}

export function deletePicture(storage: BookStore, target: Photo) {
  const id=identity(target)
  const photos=photosFrom(storage).filter(p=>p.taken!==target.taken || identity(p)!==id)
  storage.setItem(albumKey,JSON.stringify(photos))
  return photos
}
