export type Point={x:number,y:number}
export const duration=(caught:number)=>Math.max(1650,2750-210*caught)
export function position(x:number,y:number):Point {
  return {x:Math.min(86,Math.max(14,x)),y:Math.min(74,Math.max(18,y))}
}
// Coordinates are percentages of the playfield. Aim at the lip of the container.
export function overlaps(bin:Point,drop:Point){
  return Math.abs(bin.x-drop.x)<=15&&drop.y>=bin.y-14&&drop.y<=bin.y+6
}
