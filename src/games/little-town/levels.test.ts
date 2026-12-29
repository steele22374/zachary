import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,editRoom,roomAt,makeTile,seed,floorCount,inverse,type Tile} from './town.ts'

test('old saves keep the original room, other levels decorate independently and undo cleanly',()=>{
 const world=seed()
 const t=makeTile('Cottage')
 world.tiles[0]=t
 const second=editRoom(t,2,{inside:'#123456'})
 const third=editRoom(second,3,{floor:'#abcdef'})
 const basement=editRoom(third,0,{items:{4:{kind:'Piano',color:'#453434',rotation:2}}})
 const changes=[{key:'0',before:t,after:basement}]
 const updated=apply(world,changes,'one')
 const saved:Tile=JSON.parse(JSON.stringify(updated.tiles[0]))
 assert.equal(floorCount(saved),3)
 assert.deepEqual(roomAt(saved,1),roomAt(t,1))
 assert.equal(roomAt(saved,2).inside,'#123456')
 assert.equal(roomAt(saved,3).floor,'#abcdef')
 assert.equal(roomAt(saved,0).items[4].kind,'Piano')
 assert.deepEqual(apply(updated,inverse(changes),'one').tiles[0],t)
 assert.equal(floorCount(makeTile('School')),2)
 assert.equal(floorCount(makeTile('Apartments')),3)
})
test('invalid floors and items fail validation and monkey is a valid companion',()=>{
 const w=seed()
 const cottage=makeTile('Cottage')
 const add=(after:Tile)=>apply(w,[{key:'0',before:null,after}],'a')
 for(const i of [-1,3,4])assert.throws(()=>add(editRoom(cottage,i,{})))
 assert.throws(()=>add(editRoom(cottage,0,{inside:'blue'})))
 assert.throws(()=>add(editRoom(cottage,2,{items:{27:{kind:'Piano',color:'#abcdef',rotation:0}}})))
 const before=w.people.p0
 function pet(n:number){return apply(w,[{key:'p0',before,after:{...before,pet:n}}],'a')}
 assert.equal(pet(6).people.p0.pet,6)
 assert.throws(()=>pet(7))
})
