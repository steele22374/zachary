export const moves = ['Leap','Twirl','Balance','Bow']
export const goal = 3

// Time for a single trip across the stage. Both dancers get the same tempo.
export function position(ms:number, round:number){
  const duration = Math.max(750, 1550 - 125*(round-1))
  return 100*(1-Math.abs((ms/duration)%2-1))
}

export function judge(move:number, cue:number, marker:number){
  return move===cue ? Math.max(1,Math.round(100-2*Math.abs(marker-50))) : 0
}

export function award(stars:number[], scores:number[]){
  const best=Math.max(...scores)
  return stars.map((n,i)=>n+Number(best>0 && scores[i]===best))
}

export function starter(round:number){
  return (round-1)%2
}

// Exclude the picture actually tapped too, even when the dancer missed the cue.
export function nextMove(previous:number, tapped?:number){
  const choices=moves.map((_,i)=>i).filter(i=>i!==previous && i!==tapped)
  return choices[Math.floor(Math.random()*choices.length)]
}
