import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deletePicture, photosFrom, savePicture } from './album.ts'
import { starter, types } from './house.ts'

test('room photos preserve the full house and starting over archives it once', () => {
  let raw: string | null=null
  const store={getItem:()=>raw,setItem:(_:string,data:string)=>{raw=data}}
  const house=structuredClone(starter)
  savePicture(store,{house,taken:1,room:[1,0]})
  house.outside=true
  savePicture(store,{house,taken:2})
  savePicture(store,{house,taken:3})
  const photos=photosFrom(store)
  assert.equal(photos.length,2)
  assert.equal(photos[0].house.outside,true)
  assert.deepEqual(photos[1].room,[1,0])
  assert.deepEqual(photos[1].house,starter)
})
test('a broken album cannot be replaced by an automatic save', () => {
  let written=false
  const store={getItem:()=>'[{}]',setItem:()=>{written=true}}
  assert.throws(()=>savePicture(store,{house:starter,taken:1}))
  assert.equal(written,false)
})

test('duplicates anywhere in the book are skipped and a deleted view can be saved again', () => {
  const photo={house:starter,taken:1}
  let raw=JSON.stringify([photo,photo])
  const store={getItem:()=>raw,setItem:(_:string,value:string)=>{raw=value}}
  assert.equal(photosFrom(store).length,1)
  savePicture(store,{house:{...starter,outside:true},taken:2})
  assert.equal(savePicture(store,{...photo,taken:3}).added,false)
  assert.equal(deletePicture(store,photo).length,1)
  assert.equal(photosFrom(store)[0].house.outside,true)
  assert.equal(savePicture(store,photo).added,true)
})

test('different settings for identical rooms are separate pictures alongside legacy houses',()=>{
  let data=JSON.stringify([{house:starter,taken:1}])
  const store={getItem:()=>data,setItem:(_:string,value:string)=>{data=value}}
  for(const theme of types.slice(1)){
    const photo={house:{...starter,theme},taken:2}
    assert.ok(savePicture(store,photo).added)
    assert.ok(!savePicture(store,photo).added)
  }
  assert.deepEqual(photosFrom(store).map(p=>p.house.theme??'Classic'),[...types].reverse())
})
