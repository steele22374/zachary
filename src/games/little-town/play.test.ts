import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three'
import {newPerson,makeTile} from './town.ts'
import {personModel} from './life.ts'
import {pose,ride,rest,equipment,swingAngle} from './play.ts'

test('rotated swings and their riders pivot together at both playground scales',()=>{
 const actor=personModel(newPerson(1,0))
 const origin=new Vector3(14,0,18)
 for(const kind of ['Playground','Swing'] as const){
   const tile=makeTile(kind),small=kind==='Playground',scale=small?.49:1
   for(let r=0;r<4;r++){
     tile.rotation=r
     for(const seconds of [1.2,2,2.45,4]){
       ride(actor,tile,'Swing',seconds,origin)
       const local=actor.position.clone().sub(origin).applyAxisAngle(new Vector3(0,1,0),-r*Math.PI/2)
       assert.ok(Math.abs(local.x-(small?-.281:0))<1e-6)
       assert.ok(Math.abs((local.z-(small?.056:0))/scale+.49*Math.sin(swingAngle(seconds)))<1e-6)
       assert.ok(Math.abs(local.y/scale-.674+.49*Math.cos(swingAngle(seconds)))<1e-6)
     }
   }
 }
})

test('sliding goes downhill, benches and chairs bend legs, beds align with the pillow',()=>{
 const actor=personModel(newPerson(1,0)),origin=new Vector3()
 ride(actor,makeTile('Playground'),'Slide',2.25,origin)
 const top=actor.position.clone()
 ride(actor,makeTile('Playground'),'Slide',3.2,origin)
 assert.ok(top.y>actor.position.y+.3&&top.z<actor.position.z)
 for(const kind of ['Bench','Park','Bus Stop'] as const){
   assert.equal(equipment(kind),'Bench')
   ride(actor,makeTile(kind),'Bench',1,origin)
   assert.ok(actor.getObjectByName('leg1')!.rotation.x<-1)
 }
 for(const kind of ['Chair','Sofa','Bed'] as const){
   for(let rotation=0;rotation<4;rotation++){
     rest(actor,{kind,rotation,color:'#ffffff'},origin,0)
     if(kind==='Bed'){
       const head=actor.getObjectByName('head')!.getWorldPosition(new Vector3())
       head.applyAxisAngle(new Vector3(0,1,0),-rotation*Math.PI/2)
       assert.ok(head.z<-.12&&head.y>.5)
     }else assert.ok(actor.getObjectByName('leg1')!.rotation.x<-1)
   }
 }
 pose(actor)
 assert.equal(actor.getObjectByName('leg1')!.rotation.x,0)
})
