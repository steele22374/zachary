import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,houses,jobs,finish,restart} from './chores.ts'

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
