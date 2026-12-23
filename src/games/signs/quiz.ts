export const letters=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
// ASL Signbank gloss IDs match the filenames of the local clips.
export const videos:Record<string,number>={
  '0':1478,'1':519,'2':1336,'3':1216,'4':461,'5':459,'6':603,
  '7':641,'8':635,'9':1570,'10':612,
  Hello:482,Name:511,Friend:462,Yes:1472,No:512,Please:527,
  'Thank you':1198,Sorry:566,Help:2562,Again:400,Stop:544,
  Water:1414,School:247,Learn:170,Play:526,
}
export const lessons=[
  {title:'Alphabet',prompt:'Which letter?',items:letters,detail:'A–Z · Fingerspelling',badge:'Aa'},
  {title:'Numbers',prompt:'Which number?',items:Object.keys(videos).filter(s=>/^\d+$/.test(s)),detail:'0–10 · Counting',badge:'10'},
  {title:'Basic Words',prompt:'What does it mean?',items:Object.keys(videos).filter(s=>!/^\d+$/.test(s)),detail:'15 signs · Friends and school',badge:'Hi'},
]
function shuffled(items:string[]){
  const result=items.slice()
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
function choices(target:string,items:string[]){
  return shuffled([target,...shuffled(items.filter(l=>l!==target)).slice(0,5)])
}
export function begin(items=letters){
  const queue=shuffled(items)
  return {items,queue,options:choices(queue[0],items),misses:{} as Record<string,number>,errors:0}
}
export function answer(quiz:ReturnType<typeof begin>,guess:string){
  const [target,...queue]=quiz.queue
  if(!target||!quiz.options.includes(guess))return quiz
  const wrong=guess!==target
  if(wrong)queue.push(target)
  return {items:quiz.items,queue,options:queue.length?choices(queue[0],quiz.items):[],errors:quiz.errors+Number(wrong),
    misses:wrong?{...quiz.misses,[target]:(quiz.misses[target]??0)+1}:quiz.misses}
}
export function time(ms:number){
  return Math.floor(ms/60000)+':'+(Math.floor(ms/1000)%60).toString().padStart(2,'0')+'.'+Math.floor(ms%1000/100)
}
