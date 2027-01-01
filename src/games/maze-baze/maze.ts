export const sizes = [5, 9, 13, 19, 25]
export const lights = ['Daylight', 'Lantern', 'Firefly'] as const
export const dirs = ['Up','Right','Down','Left']
export function neighbor(cell:number, d:number, n:number){
  if(d===0 && cell>=n) return cell-n
  if(d===1 && cell%n<n-1) return cell+1
  if(d===2 && cell<n*(n-1)) return cell+n
  if(d===3 && cell%n>0) return cell-1
  return -1
}

// One bit per open edge, clockwise from north. Carve a spanning tree.
export function generate(n:number, random=Math.random){
  const edges = Array<number>(n*n).fill(0)
  const stack = [0]
  while(stack.length){
    const cell = stack[stack.length-1]
    const choices = [0,1,2,3].filter(d=>{
      const next=neighbor(cell,d,n)
      return next>0 && !edges[next]
    })
    if(!choices.length){stack.pop();continue}
    const d=choices[Math.floor(random()*choices.length)]
    const next=neighbor(cell,d,n)
    edges[cell]|=1<<d
    edges[next]|=1<<((d+2)%4)
    stack.push(next)
  }
  // Walk outward from the rainbow to give a single-step hint from any square.
  const exit=n*n-1
  const toward=Array<number>(n*n).fill(-1)
  const queue=[exit]
  toward[exit]=exit
  for(let i=0;i<queue.length;i++){
    const cell=queue[i]
    for(let d=0;d<4;d++){
      if(!(edges[cell]&(1<<d))) continue
      const next=neighbor(cell,d,n)
      if(toward[next]!==-1) continue
      toward[next]=cell
      queue.push(next)
    }
  }
  return {n,edges,toward,exit}
}
export type Maze=ReturnType<typeof generate>
export function move(board:Maze,cell:number,d:number){
  return board.edges[cell]&(1<<d) ? neighbor(cell,d,board.n) : cell
}
export function walls({n,edges}:Maze){
  let path='M0 0H'+n+'M0 0V'+n
  edges.forEach((bits,i)=>{
    const x=i%n,y=Math.floor(i/n)
    if(!(bits&2)) path+='M'+(x+1)+' '+y+'v1'
    if(!(bits&4)) path+='M'+x+' '+(y+1)+'h1'
  })
  return path
}
