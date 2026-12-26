export const shelves=[
  ['Fruit','#cb4255','🍎 Apple','🍐 Pear','🍌 Banana','🍇 Grapes','🍉 Melon','🍓 Strawberry','🍒 Cherries','🍍 Pineapple','🍊 Orange',
    '🥝 Kiwi','🥭 Mango','🫐 Blueberries','🍑 Peach','🍋 Lemon','🥥 Coconut'],
  ['Veggies','#34874d','🥕 Carrot','🌽 Corn','🥦 Broccoli','🥔 Potato','🥒 Cucumber','🍆 Eggplant','🧅 Onion','🫑 Pepper','🍅 Tomato',
    '🧄 Garlic','🥬 Lettuce','🍠 Sweet potato','🍄 Mushroom','🥑 Avocado','🫛 Peas'],
  ['Bakery','#a75828','🥐 Croissant','🍞 Bread','🥯 Bagel','🥖 Baguette','🧁 Cupcake','🍩 Donut','🥨 Pretzel','🍪 Cookie','🥧 Pie',
    '🥞 Pancakes','🧇 Waffle','🍰 Cake','🥮 Mooncake','🍕 Pizza','🥪 Sandwich'],
  ['Coolers','#3276ad','🥛 Milk','🧈 Butter','🧀 Cheese','🥚 Egg','🍦 Ice cream','🧃 Juice','🧊 Ice','🥤 Soda','🍮 Pudding',
    '🥓 Bacon','🍗 Chicken','🐟 Fish','🍤 Shrimp','🥗 Salad','🍨 Sundae'],
  ['Pantry','#8650a5','🍯 Honey','🥫 Soup','🍚 Rice','🧂 Salt','🍝 Pasta','🍿 Popcorn','🍫 Chocolate','🥜 Peanuts','🍬 Candy',
    '🫘 Beans','🫖 Tea','☕ Coffee','🥣 Cereal','🍜 Noodles','🫒 Olives'],
  ['Home','#13837e','🧼 Soap','🧽 Sponge','🧻 Paper roll','🪥 Toothbrush','🧹 Broom','🪣 Bucket','🧴 Lotion','🧦 Socks','🌷 Tulip',
    '🕯️ Candle','🧸 Teddy bear','📓 Notebook','✏️ Pencil','✂️ Scissors','🧵 Thread']
]
export const icon=(item:string)=>item.split(' ')[0]
export const name=(item:string)=>item.slice(item.indexOf(' ')+1)
export function shuffled<T>(items:T[]){
  const out=items.slice()
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    const temp=out[i];out[i]=out[j];out[j]=temp
  }
  return out
}
// Cents keep the receipt exact. Even the most expensive six items fit a $20 bill.
export const cash=2000
const prices=new Map(shelves.flatMap(row=>row.slice(2).map((item,i)=>
  [item,[150,125,75,250,300,225,275,325,100,175,200,250,125,300,200][i]] as const)))
export const price=(item:string)=>prices.get(item)!
export const money=(cents:number)=>'$'+(cents/100).toFixed(2)
export function receipt(basket:string[]){
  const total=basket.reduce((sum,item)=>sum+price(item),0)
  return {total,change:cash-total}
}
export function visit(previous?:string[][]){
  const stock=shelves.map((row,i)=>{
    const pool=row.slice(2)
    if(!previous)return shuffled(pool).slice(0,9)
    const fresh=shuffled(pool.filter(item=>!previous[i].includes(item)))
    return shuffled([...fresh.slice(0,4),...shuffled(previous[i]).slice(0,5)])
  })
  return {stock,list:shuffled(stock.map(row=>row[Math.floor(Math.random()*row.length)]))}
}
export function pick(list:string[],basket:string[],item:string){
  return list.includes(item)&&!basket.includes(item)?[...basket,item]:basket
}
export type Pos={x:number,y:number}
export const start={x:210,y:496}
export function entrance(i:number){return {x:i%2?303:117,y:184+156*Math.floor(i/2)}}
const cols=[26,210,394],rows=[28,184,340,496]
function nearest(a:number[],n:number){return a.reduce((v,t)=>Math.abs(t-n)<Math.abs(v-n)?t:v)}
export function aisle(p:Pos){
  const x=nearest(cols,p.x),y=nearest(rows,p.y)
  return Math.abs(p.x-x)<Math.abs(p.y-y)?{x,y:Math.max(28,Math.min(496,p.y))}:{x:Math.max(26,Math.min(394,p.x)),y}
}
// Route along intersecting aisles, including when a new tap changes direction mid-walk.
export function route(a:Pos,b:Pos){
  if((a.x===b.x&&cols.includes(a.x))||(a.y===b.y&&rows.includes(a.y)))return [b]
  const paths:Pos[][]=[]
  if(rows.includes(a.y)&&rows.includes(b.y)){
    for(const x of cols)paths.push([{x,y:a.y},{x,y:b.y},b])
  }
  if(cols.includes(a.x)&&cols.includes(b.x)){
    for(const y of rows)paths.push([{x:a.x,y},{x:b.x,y},b])
  }
  if(cols.includes(a.x)&&rows.includes(b.y))paths.push([{x:a.x,y:b.y},b])
  if(rows.includes(a.y)&&cols.includes(b.x))paths.push([{x:b.x,y:a.y},b])
  const length=(path:Pos[])=>path.reduce((d,p,i)=>d+Math.hypot(p.x-(path[i-1]||a).x,p.y-(path[i-1]||a).y),0)
  return paths.sort((p,q)=>length(p)-length(q))[0]
}
export function changePieces(cents:number){
  const pieces:number[]=[]
  for(const value of [1000,500,100,25,10,5,1]){
    while(cents>=value){pieces.push(value);cents-=value}
  }
  return pieces
}
