import {test} from 'node:test'
import assert from 'node:assert/strict'
import {choices,initial,shuffleDesign,readDesign,key} from './design.ts'

test('surprise outfits preserve names and provide valid options for both characters',()=>{
 const custom={...initial,pony:'Star',rider:'Rose'}
 for(let i=0;i<100;i++){
  const d=shuffleDesign(custom)
  assert.equal(d.pony,custom.pony)
  assert.equal(d.rider,custom.rider)
  for(const k of Object.keys(choices) as (keyof typeof choices)[])assert.ok(choices[k][d[k]])
 }
})
test('saved designs reload and invalid selections fall back to the studio',()=>{
 const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 let value=JSON.stringify({...initial,pony:'Sparkle',mane:8})
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>k===key?value:null}})
 try{
  assert.deepEqual(readDesign(),JSON.parse(value))
  value=JSON.stringify({...initial,coat:999})
  assert.equal(readDesign(),null)
  value='broken'
  assert.equal(readDesign(),null)
 }finally{
  if(before)Object.defineProperty(globalThis,'localStorage',before)
  else Reflect.deleteProperty(globalThis,'localStorage')
 }
})
