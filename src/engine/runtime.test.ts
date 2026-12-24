import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scene, start, activate, validBoard, coordinate } from './runtime.ts'

const puzzle = scene({
  version:1, instructions:'Take the pup home', colors:['#124589','#5690ac'], seconds:0, goals:[2,2],
  sprites:[{x:20,y:30,icon:'🐕',label:'Dog',target:1,event:'home'},
    {x:70,y:80,icon:'🏠',label:'House',event:'empty'}],
  rules:[{on:'home',add:1,message:'Safe!',move:'hide'},{on:'empty',add:-1,message:'Try again'}]
})
test('match a target, deal again, score per player and stop on victory',()=>{
  const first=start(puzzle)
  assert.deepEqual(activate(puzzle,first,1,0,0).scores,[0,0])
  const next=activate(puzzle,first,1,0,1)
  assert.deepEqual(next.scores,[0,1])
  assert.deepEqual(next.hidden,[])
  assert.deepEqual(first.scores,[0,0])
  const final=activate(puzzle,next,1,0,1)
  assert.equal(final.winner,1)
  assert.equal(activate(puzzle,final,0,0,1),final)
  assert.ok(validBoard(puzzle,final))
  assert.ok(!validBoard(puzzle,{...final,order:[0,0]}))
  assert.ok(!validBoard(puzzle,{...first,winner:0}))
})
test('only bounded solo levels, known targets and reachable score rules are accepted',()=>{
  const single={...puzzle,goals:[3]}
  const levels={...single,levels:[single]}
  assert.ok(scene(levels))
  for(const bad of [{...levels,levels:[levels]}, {...levels,levels:[puzzle]},
    {...puzzle,sprites:[puzzle.sprites[0]]},{...puzzle,seconds:5},
    {...puzzle,rules:[{on:'home',add:0,minScore:1,message:'stuck'},...puzzle.rules]}]){
    assert.throws(()=>scene(bad))
  }
})
test('moving sprites reflect off both edges',()=>{
  assert.equal(coordinate(90,10,1),82)
  assert.equal(coordinate(10,-10,1),18)
})
