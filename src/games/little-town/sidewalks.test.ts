import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {crossings,sidewalks,along} from './sidewalks.ts'
import {createLife} from './life.ts'
import {size,key,seed,daySeconds,makeTile,type World} from './town.ts'

test('opposite sidewalks detour to a painted crossing and respect moving it',()=>{
 const w:World={tiles:{},people:{}}
 const road=Array.from({length:11},(_,i)=>key(i+4,10))
 for(const n of road)w.tiles[n]={...makeTile('Road'),crossing:false}
 const a={x:9,y:.025,z:9.575},b={...a,z:10.425}
 for(const x of [7,11]){
   w.tiles[key(x,10)].crossing=true
   const path=sidewalks(w,road)(road[5],road[5],a,b)
   assert.ok(path.length>4)
   for(let t=0;t<path.length;t+=.02){
     const p=along(path,t)
     if(Math.abs(p.z-10)<.345)assert.equal(p.x,x)
   }
   w.tiles[key(x,10)].crossing=false
 }
})

test('starter town residents and pets stay on painted crossings, and bikes yield',()=>{
 const scene=new Scene(),life=createLife(scene),w=seed()
 life.sync(w)
 const bikes=scene.children.filter(o=>o.getObjectByName('cyclist'))
 assert.ok(bikes.length)
 let crossingsSeen=0
 for(let t=0;t<daySeconds;t+=.125){
   life.update(t,t*24/daySeconds)
   for(const o of scene.children){
     if(!o.visible||!o.userData.person)continue
     const {x,z}=o.position,r=Math.round(x),s=Math.round(z),n=key(r,s)
     const dx=Math.abs(x-r),dz=Math.abs(z-s)
     if(w.tiles[n]?.kind!=='Road')continue
     const links=[n-size,n+1,n+size,n-1].reduce((v,m,i)=>['Path','Road','Bridge'].includes(w.tiles[m]?.kind)?v|1<<i:v,0)
     const asphalt=(dx<.345&&dz<.345)||(dx<.345&&(links&(z>s?4:1)))||(dz<.345&&(links&(x>r?2:8)))
     if(!asphalt)continue
     const {arms,middle,vertical}=crossings(links,n,w.tiles[n].crossing)
     assert.ok((arms&&Math.abs(Math.max(dx,dz)-.425)<.07)||(middle&&(vertical?dz:dx)<.12),'Unmarked crossing at '+x+', '+z)
     for(const bike of bikes)assert.ok(bike.position.distanceTo(o.position)>.235,'Bike on crossing at '+t)
     crossingsSeen++
   }
 }
 assert.ok(crossingsSeen>100)
 life.dispose()
})
