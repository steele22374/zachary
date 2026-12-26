import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blank,choices,colors,finish,grade,pets,queue,request,restore,spots,stroke} from './salon.ts'

const wish={slot:1,item:2,color:4}
const washed=spots.map(()=>3)
const groomed=spots.map(()=>4)
test('first customer is a dog and a full shuffle has no repeats',()=>{
  const first=queue(-1,()=>.22)
  assert.equal(pets[first[0]][1],'Dog')
  assert.equal(new Set(first).size,16)
  assert.notDeepEqual(first,queue(-1,()=>.66))
  for(const id of first)assert.notEqual(queue(id,()=>.99)[0],id)
})
test('swipes catch missed frames and do not skip steps',()=>{
  let care=spots.map(()=>0)
  care=stroke(care,0,[60,111],[285,111])
  assert.deepEqual(care,[1,1,0,0,0,0])
  for(let step=0;step<4;step++){
    for(const p of spots)care=stroke(care,step,p,p)
    assert.ok(care.every(n=>n===step+1))
  }
})
test('judges reward grooming, accessory variety and each wish independently',()=>{
  const look=blank()
  assert.equal(grade(washed,look,wish).points,40)
  assert.equal(grade(groomed,look,wish).points,60)
  look[1]={item:0,color:0}
  assert.equal(grade(groomed,look,wish).points,70)
  look[1].item=2
  assert.equal(grade(groomed,look,wish).points,80)
  look[0]={item:0,color:4}
  assert.equal(grade(groomed,look,wish).points,100)
  look[2]={item:3,color:2}
  assert.equal(grade(groomed,look,wish).points,100)
})
test('all possible requests can earn five stars and full pay',()=>{
  for(const [slot,items] of choices.entries())for(const item of items.keys())for(const color of colors.keys()){
    const values=[slot/choices.length,item/items.length,color/colors.length]
    const target=request(()=>values.shift()!)
    assert.deepEqual(target,{slot,item,color})
    assert.ok(choices[target.slot][target.item]&&colors[target.color])
    const look=blank()
    look[target.slot]={item:target.item,color:target.color}
    look[(target.slot+1)%4]={item:1,color:0}
    const result=grade(groomed,look,target)
    assert.equal(result.points,100)
    assert.equal(result.stars,5)
  }
})
test('pay, next client and latest looks survive reload and a complete rotation',()=>{
  let book=restore('broken')
  const look=blank()
  for(let i=0;i<17;i++){
    const id=book.queue[0]
    const points=grade(groomed,look,wish).points
    book=finish(book,{id,points,care:groomed,look,wish})
    assert.notEqual(book.queue[0],id)
    assert.deepEqual(restore(JSON.stringify(book)),book)
  }
  assert.equal(book.photos.length,16)
  assert.equal(book.cash,17*60)
  assert.equal(book.visits,17)
})

import {snapshot,savePicture,removePicture,readPicture} from './salon.ts'
test('multiple styles, duplicate prevention, judging and deletion preserve the queue and pay',()=>{
  const base=restore(null)
  const visit={id:0,care:groomed,look:blank(),wish,points:60}
  const one=savePicture(base,snapshot(visit))
  assert.equal(savePicture(one,snapshot(visit)),one)
  const other=blank()
  other[1]={item:2,color:4}
  const two=savePicture(one,snapshot({...visit,look:other}))
  const judged=finish(two,visit)
  assert.equal(judged.photos.length,2)
  assert.equal(judged.photos[0].points,60)
  const after=removePicture(judged,judged.photos[0])
  assert.equal(after.cash,60)
  assert.deepEqual(after.queue,judged.queue)
  assert.deepEqual(restore(JSON.stringify(after)).photos[0].look,other)
})
test('legacy looks migrate and family copies exclude requests and earnings',()=>{
  const visit={id:0,care:groomed,look:blank(),wish,points:60}
  const old=restore(JSON.stringify({...restore(null),photos:[visit]}))
  const photo=old.photos[0]
  assert.ok(photo.taken>0)
  assert.equal(photo.points,60)
  const copy=readPicture(JSON.stringify([photo]))
  assert.equal(copy.points,undefined)
  assert.throws(()=>readPicture(JSON.stringify([{...photo,id:19}])))
  assert.throws(()=>readPicture(JSON.stringify([{...photo,care:[1]}])))
})
