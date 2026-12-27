export const size=6
export const goal=300
const kinds=5
const random=()=>Math.floor(Math.random()*kinds)
export type Board=number[]

export function matches(board:Board){
  const found=new Set<number>()
  for(let i=0;i<board.length;i++){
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
      if(j<board.length&&adjacent(i,j)&&board[i]!==board[j]&&matches(swap(board,i,j)).size)return [i,j]
    }
  }
  return []
}

export function deal():Board{
  const board:Board=[]
  for(let i=0;i<size*size;i++){
    let n=random()
    while((i%size>=2&&n===board[i-1]&&n===board[i-2])||
      (i>=2*size&&n===board[i-size]&&n===board[i-2*size])) n=(n+1)%kinds
    board.push(n)
  }
  if(!hint(board).length){
    // A guaranteed swap between the second and eighth tiles.
    return board.map((_,i)=>(i%size+Math.floor(i/size)*2)%kinds).map((n,i)=>i===2||i===7?0:n)
  }
  return board
}

export function collapse(board:Board,removed:Set<number>){
  const next=board.slice(),fall=board.map(()=>0)
  for(let x=0;x<size;x++){
    let blanks=0
    for(let i=size*(size-1)+x;i>=0;i-=size){
      if(removed.has(i))blanks++
      else{
        next[i+size*blanks]=board[i]
        fall[i+size*blanks]=blanks
      }
    }
    for(let y=0;y<blanks;y++){
      next[x+size*y]=random()
      fall[x+size*y]=blanks
    }
  }
  return {next,fall}
}
