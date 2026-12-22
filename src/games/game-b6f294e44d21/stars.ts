export type Point = [number, number]
type Shape = { name: string; stars: Point[]; paths: number[][] }
export const shapes: Shape[] = [
  { name: 'Big Dipper', stars: [[65,100],[163,80],[250,125],[328,191],[548,146],[510,286],[365,305]], paths: [[0,1,2,3,4,5,6,3]] },
  { name: 'Kite', stars: [[350,40],[490,139],[360,270],[199,141],[280,317],[177,297],[100,351]], paths: [[0,1,2,3,0],[3,1],[2,4,5,6]] },
  { name: 'Fish', stars: [[60,190],[190,82],[350,95],[465,190],[350,286],[190,299],[585,88],[585,296]], paths: [[0,1,2,3,4,5,0],[3,6,7,3]] },
  { name: 'Crown', stars: [[80,76],[212,185],[330,49],[448,185],[580,76],[514,309],[146,309]], paths: [[0,1,2,3,4,5,6,0],[1,3]] },
  { name: 'Butterfly', stars: [[330,145],[201,58],[71,88],[116,197],[218,222],[330,259],[168,342],[93,291],[459,58],[589,88],[544,197],[442,222],[492,342],[567,291]], paths: [[0,1,2,3,4,5,0],[4,7,6,5],[0,8,9,10,11,5],[11,13,12,5]] }
]
export const starPath = 'M0 -23 Q3 -23 8 -9 L22 -7 Q25 -6 22 -3 L11 7 L14 21 Q14 24 10 22 L0 15 L-12 22 Q-15 23 -14 19 L-11 7 L-22 -3 Q-25 -6 -21 -7 L-8 -9 L-2 -22 Z'

export const trails=shapes.map(shape=>shape.paths.flatMap(path=>path.slice(1).map((b,i)=>[path[i],b])))
export const locations: Point[]=[[1.77,1.37],[.52,.55],[2.57,2.42],[2.46,.48],[.61,2.53]]
export const clamp=(value:number)=>Math.max(0,Math.min(2,value))
export const emptySky=()=>shapes.map(():number[]=>[])
