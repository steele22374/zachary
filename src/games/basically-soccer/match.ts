// Targets run left to right across the top row, then the bottom row.
export type Attempt = {target:number, dive:number|null}
export const scored = ({target,dive}:Attempt)=>target%3!==dive
export const kicks = 5
export function board(history:Attempt[]){
  const halves=[history.slice(0,kicks),history.slice(kicks)]
  return {
    halves, scores:halves.map(group=>group.filter(scored).length),
    kicker:history.length<kicks?0:1,
    over:history.length===2*kicks
  }
}
