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
    '🕯️ Candle','🧸 Teddy bear','📓 Notebook','✏️ Pencil','✂️ Scissors','🧵 Thread'],
  ['Toys','#9952ac','🪀 Yo-yo','🪁 Kite','🤖 Robot','🪆 Dolls','🧩 Puzzle','🦖 T. rex','🚗 Toy car','🚂 Train','🚀 Rocket','🛸 UFO','🎲 Dice','🦄 Unicorn','🛩️ Plane','🚒 Fire truck','🚁 Helicopter'],
  ['Sports','#2864a9','⚽ Soccer ball','🏀 Basketball','🏈 Football','⚾ Baseball','🥎 Softball','🏐 Volleyball','🎾 Tennis ball','🥏 Frisbee','🏓 Ping pong','🏸 Badminton','🥊 Glove','🛼 Skates','🛹 Skateboard','⛸️ Ice skate','🏒 Hockey stick'],
  ['Art','#bd3d76','🎨 Paint','🖌️ Brush','🖍️ Crayon','🖊️ Pen','🖋️ Ink pen','📐 Triangle','📏 Ruler','📎 Paper clip','🖇️ Clips','📌 Pin','📁 Folder','🧶 Yarn','🪡 Needle','🧷 Safety pin','📒 Sketchbook'],
  ['Pets','#a45228','🦴 Dog bone','🐕 Dog toy','🐈 Cat toy','🐹 Hamster toy','🐠 Fish toy','🐢 Turtle toy','🐰 Bunny toy','🦜 Parrot toy','🐾 Paw print','🪶 Feather','🪮 Pet comb','🔔 Bell','🐭 Mouse toy','🪢 Rope','🛏️ Pet bed'],
  ['Garden','#28743a','🪴 Plant','🌻 Sunflower','🌹 Rose','🌵 Cactus','🌱 Seedling','🌼 Daisy','🌸 Blossom','🌺 Hibiscus','🌲 Pine tree','🍀 Clover','🪻 Hyacinth','🪵 Log','🪨 Rock','🧤 Gloves','🌳 Oak tree'],
  ['Party','#c03652','🎈 Balloon','🎀 Ribbon','🎁 Gift','🎉 Popper','🎊 Confetti','🪩 Disco ball','👑 Crown','🎂 Party cake','🍭 Lollipop','🎃 Pumpkin','🎭 Masks','🎤 Microphone','🥳 Party hat','🎺 Horn','🪅 Piñata']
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
export const nextStage=(stage:number)=>Math.min(2,stage+1)
export function visit(previous?:string[][],stage=0){
  const stock=shelves.slice(0,6+stage*3).map((row,i)=>{
    const pool=row.slice(2)
    if(!previous?.[i])return shuffled(pool).slice(0,9)
    const fresh=shuffled(pool.filter(item=>!previous[i].includes(item)))
    return shuffled([...fresh.slice(0,4),...shuffled(previous[i]).slice(0,5)])
  })
  // Keep six items. Send shoppers to both wings once the full store opens.
  const center=shuffled(stock.slice(0,6))
  const left=shuffled(stock.slice(6,9))
  const right=shuffled(stock.slice(9))
  const departments=stage===0?center:stage===1?[...center.slice(0,3),...left]:
    [...center.slice(0,2),...left.slice(0,2),...right.slice(0,2)]
  return {stage,stock,list:shuffled(departments.map(row=>row[Math.floor(Math.random()*row.length)]))}
}
export function pick(list:string[],basket:string[],item:string){
  return list.includes(item)&&!basket.includes(item)?[...basket,item]:basket
}
export type Pos={x:number,y:number}
export const start={x:210,y:496}
export const stride=184
export function entrance(i:number){
  const x=i<6?(i%2?303:117):i<9?117-stride:303+stride
  return {x,y:184+156*(i<6?Math.floor(i/2):i%3)}
}
export function camera(x:number,stage:number){
  return Math.max(stage>=1?-stride:0,Math.min(stage>=2?stride:0,x-start.x))
}
const cols=[26-stride,26,210,394,394+stride],rows=[28,184,340,496]
function nearest(a:number[],n:number){return a.reduce((v,t)=>Math.abs(t-n)<Math.abs(v-n)?t:v)}
export function aisle(p:Pos,stage=0){
  const lanes=cols.slice(stage>=1?0:1,stage>=2?5:4)
  const x=nearest(lanes,p.x),y=nearest(rows,p.y)
  return Math.abs(p.x-x)<Math.abs(p.y-y)?{x,y:Math.max(28,Math.min(496,p.y))}:{x:Math.max(lanes[0],Math.min(lanes[lanes.length-1],p.x)),y}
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
