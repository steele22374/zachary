export const palette=['#fffaf5','#ff8ac0','#b59aff','#69d8ff','#5ee5bb','#ffcc56','#fa5963','#483570']
export const shades=['#ffe0bd','#ffbf90','#d98756','#ad6845','#7e452d','#522c25']
export const hairColors=['#322338','#713930','#c55d31','#ffcc67','#fa64ae','#7a52e6','#30afc5','#fff6dc']
export const styles=['Bob','Short','Curls','Pigtails','Ponytail','Bald']
export const hats=['Crown','Bow','Helmet','Flowers','None']
export const wings=['Feathers','Butterfly','None']
export const marks=['Star','Heart','Moon','Flower']
export const initial={pony:'Twinkle',rider:'Sunny',coat:0,mane:8,horn:5,wing:0,mark:0,skin:1,hair:1,style:3,hat:0,outfit:2}
export type Design=typeof initial
export const key='maze-baze-design-v1'
export const choices={coat:palette,mane:[...palette,'rainbow'],horn:palette,wing:wings,mark:marks,skin:shades,hair:hairColors,style:styles,hat:hats,outfit:palette}
export function readDesign():Design|null{
  try{
    const d=JSON.parse(localStorage.getItem(key)||'null')
    if(!d||!['pony','rider'].every(k=>typeof d[k]==='string'&&d[k].length<=16))return null
    if(Object.entries(choices).some(([k,values])=>!Number.isInteger(d[k])||!values[d[k]]))return null
    return d
  }catch{return null}
}
export function shuffleDesign(d:Design){
  const next={...d}
  for(const k of Object.keys(choices) as (keyof typeof choices)[])next[k]=Math.floor(Math.random()*choices[k].length)
  return next
}
