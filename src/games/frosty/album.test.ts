import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deletePhoto, readPhotos, savePhoto } from './album.ts'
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

test('duplicate checks compare visible colors across old and new albums', () => {
  const original = { radii:[50,40,30], outfit:{...plain,Hats:1,Arms:2}, color:colors.Blue, taken:1 }
  let raw = JSON.stringify([original,original])
  const store = {getItem:()=>raw,setItem:(_:string,value:string)=>{raw=value}}
  assert.equal(readPhotos(store).length,1)
  const same = { radii:original.radii, outfit:original.outfit, taken:2,
    tints:{Hats:colors.Blue, Arms:colors.Blue, Scarf:colors.Coral} }
  assert.equal(savePhoto(store,same).added,false)
  const changed = {...same,tints:{...same.tints,Arms:colors.Pink}}
  assert.equal(savePhoto(store,changed).photos.length,2)
  assert.equal(savePhoto(store,{...original,taken:3}).added,false)
  assert.deepEqual(deletePhoto(store,changed),[original])
  deletePhoto(store,original)
  assert.deepEqual(readPhotos(store),[])
  assert.equal(savePhoto(store,same).added,true)
})
