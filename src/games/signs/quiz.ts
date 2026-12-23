export const letters=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
function shuffled(items:string[]){
  const result=items.slice()
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
function choices(letter:string){
  return shuffled([letter,...shuffled(letters.filter(l=>l!==letter)).slice(0,5)])
}
export function begin(){
  const queue=shuffled(letters)
  return {queue,options:choices(queue[0]),misses:{} as Record<string,number>,errors:0}
}
export function answer(quiz:ReturnType<typeof begin>,guess:string){
  const [letter,...queue]=quiz.queue
  if(!letter||!quiz.options.includes(guess))return quiz
  const wrong=guess!==letter
  if(wrong)queue.push(letter)
  return {queue,options:queue.length?choices(queue[0]):[],errors:quiz.errors+Number(wrong),
    misses:wrong?{...quiz.misses,[letter]:(quiz.misses[letter]??0)+1}:quiz.misses}
}
export function time(ms:number){
  return Math.floor(ms/60000)+':'+(Math.floor(ms/1000)%60).toString().padStart(2,'0')+'.'+Math.floor(ms%1000/100)
}
