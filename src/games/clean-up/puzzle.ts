import {shuffled} from './chores.ts'
export const size=6
export const goal=size*size*10
export const empty=-1
export type Board=number[]

export function matches(board:Board){
  const found=new Set<number>()
  for(let i=0;i<board.length;i++){
    if(board[i]===empty)continue
    for(const stride of [1,size]){
      if(stride===1&&i%size>size-3)continue
      if(board[i]===board[i+stride]&&board[i]===board[i+2*stride]){
        found.add(i).add(i+stride).add(i+2*stride)
      }
    }
  }
  return found
}

export function adjacent(a:number,b:number){
  return Math.abs(a-b)===size || (Math.abs(a-b)===1&&Math.floor(a/size)===Math.floor(b/size))
}

export function swap(board:Board,a:number,b:number){
  const next=board.slice()
  next[a]=board[b]
  next[b]=board[a]
  return next
}

export function hint(board:Board){
  for(let i=0;i<board.length;i++){
    for(const j of [i+1,i+size]){
      if(j<board.length&&adjacent(i,j)&&board[i]!==empty&&board[j]!==empty&&board[i]!==board[j]&&matches(swap(board,i,j)).size)return [i,j]
    }
  }
  return []
}

// Compact down, then move entire columns right. Offsets are indexed by
// destination so the renderer can animate each survivor from its old cell.
export function settle(board:Board){
  const tiles=board.map(()=>empty)
  const distance=board.map(()=>0)
  const shift=board.map(()=>0)
  let dest=size-1
  for(let x=size-1;x>=0;x--){
    let row=size-1
    for(let y=size-1;y>=0;y--){
      const tile=board[y*size+x]
      if(tile===empty)continue
      const target=row*size+dest
      tiles[target]=tile
      distance[target]=row-y
      shift[target]=dest-x
      row--
    }
    if(row<size-1)dest--
  }
  return {tiles,distance,shift}
}

// Try the existing spaces first. Sparse endgames sometimes have no adjacent line left.
export function shuffleRemaining(board:Board):Board{
  const tiles=board.filter(n=>n!==empty)
  const spaces=settle(board).tiles.flatMap((n,i)=>n===empty?[]:[i])
  const first=board.length-tiles.length
  for(let attempt=0;attempt<60;attempt++){
    const mixed=shuffled(tiles)
    const next=board.map(()=>empty)
    mixed.forEach((n,i)=>{next[attempt<16?spaces[i]:first+i]=n})
    if(!matches(next).size&&hint(next).length)return next
    if(tiles.length<=3)break
  }
  // With only one kind left, form a line for an automatic final clear.
  const sorted=tiles.sort((a,b)=>a-b)
  return board.map((_,i)=>sorted[i-first]??empty)
}

export function deal():Board{
  // Alternating pairs of rows give nine of each of the four tiles.
  const bag=Array.from({length:size*size},(_,i)=>i%2+2*(Math.floor(i/size)%2))
  const result=shuffleRemaining(bag)
  if(!matches(result).size&&hint(result).length)return result
  // A playable opening even for a constant random source.
  return swap(bag,0,1)
}

export function clearTiles(board:Board){
  const found=matches(board)
  const left=board.map((n,i)=>found.has(i)?empty:n)
  // A long line or intersection can leave one or two of a kind. Sweep those up as a bonus.
  const counts=new Map<number,number>()
  for(const n of left)counts.set(n,(counts.get(n)??0)+1)
  return left.map(n=>(counts.get(n)??0)<3?empty:n)
}
