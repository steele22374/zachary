import {test} from 'node:test'
import assert from 'node:assert/strict'
import {begin,answer,letters,time} from './quiz.ts'

test('six distinct choices and missed signs cycle until the last correct answer',()=>{
  let q=begin()
  const missed=q.queue[0]
  assert.deepEqual(q.queue.slice().sort(),letters)
  const wrong=()=>q.options.find(l=>l!==q.queue[0])!
  q=answer(q,wrong())
  assert.equal(q.queue.at(-1),missed)
  for(let i=0;i<25;i++){
    assert.equal(new Set(q.options).size,6)
    const l=q.queue[0]
    assert.ok(q.options.includes(l))
    q=answer(q,l)
    assert.ok(!q.queue.includes(l))
  }
  q=answer(q,wrong())
  assert.deepEqual(q.queue,[missed])
  assert.equal(q.errors,2)
  assert.deepEqual(q.misses,{[missed]:2})
  assert.equal(new Set(q.options).size,6)
  assert.deepEqual(answer(q,missed).queue,[])
  assert.equal(time(63124),'1:03.1')
})

import { lessons, videos } from './quiz.ts'
import { existsSync } from 'node:fs'
test('each lesson has its own six choices, review queue and complete media',()=>{
  assert.deepEqual(lessons.map(l=>l.items.length),[26,11,15])
  for(const {items} of lessons){
    let q=begin(items)
    const first=q.queue[0]
    q=answer(q,q.options.find(o=>o!==first)!)
    for(let i=0;i<items.length;i++){
      const target=q.queue[0]
      assert.equal(new Set(q.options).size,6)
      assert.ok(q.options.every(o=>items.includes(o)))
      assert.ok(q.options.includes(target))
      if(!letters.includes(target))assert.ok(existsSync('public/signs/'+videos[target]+'.mp4'))
      if(i===items.length-1)assert.equal(target,first)
      q=answer(q,target)
    }
    assert.equal(q.queue.length,0)
    assert.deepEqual(q.misses,{[first]:1})
  }
})
