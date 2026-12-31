import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,makeTile,newPerson,inverse,wet,key,type World} from './town.ts'
import {paintSquares} from './brushes.ts'
import {animal,personModel} from './life.ts'
import {playAlong,ride} from './play.ts'
import {Vector3} from 'three'

test('water and reclaimed land persist under buildings and undo to the original coastline',()=>{
 const w:World={tiles:{},people:{}}
 const shore=key(7,31)
 const water=paintSquares(w,[0,1,0],'Water')
 assert.equal(water.length,2)
 const pond=apply(w,water,'me')
 const land=paintSquares(pond,[shore],'Land')
 const painted=JSON.parse(JSON.stringify(apply(pond,land,'me')))
 assert.equal(wet(painted,0,0),true)
 assert.equal(wet(painted,7,31),false)
 assert.throws(()=>apply(painted,[{key:'0',before:null,after:makeTile('House')}],'me'))
 const built=apply(painted,[{key:'0',before:null,after:makeTile('Bridge')},{key:String(shore),before:null,after:makeTile('House')}],'me')
 assert.deepEqual(paintSquares(built,[0,shore],'Water'),[])
 assert.throws(()=>apply(built,inverse(land),'me'))
 assert.deepEqual(apply(apply(painted,inverse(land),'me'),inverse(water),'me'),w)
 assert.throws(()=>apply(w,[{key:'g1024',before:null,after:{kind:'Water'}}],'me'))
})

test('crossings respect locks and persist manual on and off choices',()=>{
 const w:World={tiles:{1:makeTile('Road'),2:{...makeTile('Road'),locked:true},3:makeTile('Park')},people:{}}
 const add=paintSquares(w,[0,1,2,3],'Crosswalk')
 assert.equal(add.length,1)
 const marked=apply(w,add,'me')
 assert.equal(marked.tiles[1].crossing,true)
 const cleared=apply(marked,paintSquares(marked,[1],'No crossing'),'me')
 assert.equal(cleared.tiles[1].crossing,false)
 assert.deepEqual(apply(marked,inverse(add),'me'),w)
 assert.throws(()=>apply(w,[{key:'3',before:w.tiles[3],after:{...w.tiles[3],crossing:true}}],'me'))
})

test('erase skips locks, rehomes everyone and undoes the whole batch together',()=>{
 const w:World={tiles:{1:makeTile('House'),2:makeTile('House'),3:makeTile('Apartments'),4:{...makeTile('Road'),locked:true}},people:{p0:newPerson(0,1),p1:newPerson(1,2)}}
 const edits=paintSquares(w,[1,2,4],'Erase')
 const next=apply(w,edits,'me')
 assert.equal(next.people.p0.home,3)
 assert.equal(next.people.p1.home,3)
 assert.ok(next.tiles[4])
 assert.deepEqual(apply(next,inverse(edits),'me'),w)
 assert.throws(()=>apply(next,edits,'me'))
})

test('pets share rotated benches and travel with the rider',()=>{
 const rider=personModel(newPerson(0,0)),pet=animal(1)
 for(const kind of ['Swing','Slide','Bench'] as const){
   const lot=makeTile(kind==='Slide'?'Playground':kind)
   for(let rotation=0;rotation<4;rotation++){
     lot.rotation=rotation
     for(const t of [1,2.3,3,4.6]){
       ride(rider,lot,kind,t,new Vector3(4,0,8))
       playAlong(pet,rider,kind,t)
       assert.ok(pet.position.distanceTo(rider.position)<.3)
       if(kind==='Bench')assert.ok(Math.abs(pet.position.y-.215)<.01)
     }
   }
 }
})
