import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readPhotos, savePhoto } from './album.ts'
import { colors, plain } from './snow.ts'

test('saved pictures keep their sizes and decorations, newest first', () => {
  const data = new Map<string,string>()
  const storage = {getItem:(key:string)=>data.get(key)??null, setItem:(key:string,value:string)=>data.set(key,value)}
  assert.deepEqual(readPhotos(storage),[])
  const photo = { radii:[51,43,34], outfit:{...plain,Hats:3}, color:colors.Blue, taken:1 }
  savePhoto(storage,photo)
  photo.outfit.Hats=1
  photo.radii[2]=28
  savePhoto(storage,{...photo,taken:2})
  const [latest,original]=readPhotos(storage)
  assert.equal(latest.taken,2)
  assert.equal(original.outfit.Hats,3)
  assert.equal(original.radii[2],34)
})
test('unreadable books are not overwritten', () => {
  let written=false
  const storage={getItem:()=> '[{}]',setItem:()=>{written=true}}
  assert.throws(()=>savePhoto(storage,{radii:[50,40,30],outfit:plain,color:colors.Blue,taken:1}))
  assert.equal(written,false)
})
