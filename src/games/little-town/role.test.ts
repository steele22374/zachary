import test from 'node:test'
import assert from 'node:assert/strict'
import {buy,loadPocket,pocket,useItem,games} from './role.ts'
import {buildings} from './town.ts'

test('every building has an activity',()=>{
 for(const k of buildings)assert.ok(k==='School'||k in games,k)
})
test('backpacks survive re-entry, protect balances and award stars once',()=>{
 let p=pocket()
 for(let i=0;i<3;i++)p=buy(p,'Juice')
 assert.equal(p.coins,0)
 assert.equal(buy(p,'Apple'),p)
 assert.deepEqual(loadPocket(JSON.stringify(p)),p)
 const used=useItem(p,2)
 assert.equal(used.stars,1)
 assert.equal(useItem(used,2),used)
 assert.deepEqual(loadPocket('bad data'),pocket())
})
