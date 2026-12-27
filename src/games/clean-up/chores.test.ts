import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mode,rooms,fresh,houses,jobs,finish,restart} from './chores.ts'

test('each house pays per chore and one completion bonus, replay keeps the allowance',()=>{
  for(const i of houses.keys()){
    const tasks=jobs(i)
    assert.equal(tasks.length,[6,9,11,13][i])
    let progress=fresh()
    for(const [n,task] of tasks.entries()){
      assert.equal(restart(progress,i),progress)
      progress=finish(progress,i,task)
      assert.equal(finish(progress,i,task),progress)
      assert.equal(progress.coins,(n+1)*2+(n===tasks.length-1?5:0))
    }
    assert.deepEqual(restart(progress,i),{...fresh(),coins:progress.coins})
  }
})
test('house checklists stay independent',()=>{
  const progress=finish(fresh(),1,'dishes')
  assert.equal(finish(progress,0,'wash'),progress)
  assert.deepEqual(finish(progress,0,'dishes').done,[['dishes'],['dishes'],[],[]])
})
test('every room uses a different game for each chore',()=>{
  for(const room of rooms){
    assert.equal(new Set(room.jobs.map(job=>mode[job])).size,room.jobs.length,room.name)
  }
  assert.equal(mode.bath,'memory')
  assert.equal(mode.away,'memory')
})
