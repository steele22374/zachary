import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sizes,generate,move,neighbor} from './maze.ts'
for(const n of sizes)test(n+' × '+n+' mazes have reciprocal passages, solid walls and a route from every cell',()=>{
  let seed=42
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const patterns=new Set<string>()
  for(let round=0;round<20;round++){
    const board=generate(n,random)
    patterns.add(board.edges.join(','))
    const solved=new Set([board.exit])
    let openings=0
    board.edges.forEach((bits,i)=>{
      for(let d=0;d<4;d++){
        const next=move(board,i,d)
        if(!(bits&(1<<d))){assert.equal(next,i);continue}
        openings++
        assert.ok(next>=0 && next<n*n)
        assert.equal(next,neighbor(i,d,n))
        assert.equal(move(board,next,(d+2)%4),i)
      }
      const route=new Set<number>()
      let at=i
      while(!solved.has(at)){
        assert.ok(!route.has(at))
        route.add(at)
        const next=board.toward[at]
        assert.ok([0,1,2,3].some(d=>move(board,at,d)===next && next!==at))
        at=next
      }
      for(const cell of route)solved.add(cell)
    })
    assert.equal(openings,2*(n*n-1))
    assert.equal(solved.size,n*n)
  }
  assert.ok(patterns.size>1)
})
