import {test} from 'node:test'
import assert from 'node:assert/strict'
import {start,spots,places,find,score,friends} from './hunt.ts'

test('only a hidden animal in the chosen habitat earns points, once per animal',()=>{
  let hunt=start()
  for(const [i,w] of hunt.entries()){
    assert.equal(new Set(w.hidden).size,friends(i).length)
    assert.equal(find(hunt,i,spots.findIndex((_,j)=>!w.hidden.includes(j))),hunt)
    for(const spot of w.hidden){
      assert.ok(spots[spot])
      const old=score(hunt)
      hunt=find(hunt,i,spot)
      assert.equal(score(hunt),old+10)
      assert.equal(find(hunt,i,spot),hunt)
    }
  }
  assert.equal(score(hunt),places.length*30)
  assert.equal(score(start()),0)
})
