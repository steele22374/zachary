export const palette = ['#ff83ac','#ffab6d','#ffda66','#87db98','#53d4ca','#79baff','#ad90f8','#f4adf5','#fff5de','#b87a61','#62558c','#31416b']
export const patterns = ['Plain','Stripes','Dots','Stars','Hearts','Bubbles']
export const groups = {
  Cozy: ['Sofa','Chair','Bed','Bunk beds','Table','Desk','Lamp','Rug'],
  Home: ['Books','Wardrobe','Fridge','Stove','Bath','Sink','TV','Fireplace'],
  Decor: ['Window','Plant','Painting','Clock','Mirror','Flowers','Bunting','Curtains'],
  Fun: ['Piano','Castle','Tent','Slide','Blocks','Easel','Aquarium','Swing'],
  Magic: ['Rainbow','Cloud','Moon','Crystal','Mushroom','Candy','Rocket','Treasure'],
  Friends: ['Kitty','Puppy','Bunny','Bear','Unicorn','Dragon','Whale','Alien'],
} as const
export type Kind = typeof groups[keyof typeof groups][number]
export type Item = { kind: Kind, x: number, y: number, size: number, color: number, flip: boolean }
export type Room = { name: string, wall: number, floor: number, pattern: number, items: Item[] }
export const types=['Classic','Tree house','Underground','Moon base','Underwater'] as const
export type HomeType=typeof types[number]
export type House = {
  theme?:HomeType
  columns: Room[][], outside: boolean, siding: number, roof: number,
  door: number, roofStyle: number, windows: number, yard: number
}
export const maxFloors = 4
export const key = 'zachary.dream-house.v1'

export function place(item: Item, x: number, y: number): Item {
  const h = item.size / 2
  return { ...item, x: Math.round(Math.min(300-h,Math.max(h,x))), y: Math.round(Math.min(200-h,Math.max(h,y))) }
}

export function piece(kind: Kind, x = 150, y = 112, size = 86, color = 0): Item {
  return place({kind, x, y, size, color, flip:false}, x, y)
}

function room(name: string, wall: number, floor: number, pattern: number, ...items: Item[]): Room {
  return {name, wall, floor, pattern, items}
}

export const rooms = [
  room('Living room',2,9,1,piece('Window',132,57,94,5),piece('Rug',153,124,150,4),piece('Sofa',137,121,136,0),piece('Lamp',238,106,104,2),piece('Plant',49,139,67,4)),
  room('Bedroom',7,6,4,piece('Painting',116,54,70,6),piece('Bed',122,121,145,6),piece('Wardrobe',244,98,104,0),piece('Bunny',71,106,57,8)),
  room('Kitchen',4,9,0,piece('Fridge',52,100,105,5),piece('Stove',137,114,95,0),piece('Sink',225,114,95,4),piece('Window',202,43,78,2)),
  room('Bathroom',5,4,5,piece('Mirror',220,49,84,2),piece('Bath',90,115,135,4),piece('Sink',220,124,87,6)),
  room('Library',1,9,1,piece('Books',70,97,130,9),piece('Chair',190,128,102,4),piece('Lamp',251,99,98,2)),
  room('Playroom',2,1,2,piece('Bunting',140,48,96,0),piece('Slide',77,112,133,4),piece('Blocks',208,134,89,6),piece('Bear',149,152,62,9)),
  room('Art studio',0,9,0,piece('Easel',92,104,137,5),piece('Painting',218,48,78,1),piece('Desk',211,127,110,4)),
  room('Music room',6,10,3,piece('Piano',104,111,148,10),piece('Chair',230,135,88,0),piece('Bunting',201,52,103,2)),
  room('Cloud palace',5,6,3,piece('Rainbow',150,73,144,0),piece('Cloud',59,99,113,8),piece('Cloud',238,123,120,8),piece('Unicorn',135,133,111,7)),
  room('Dragon den',11,10,3,piece('Castle',85,91,143,6),piece('Treasure',224,139,93,2),piece('Dragon',147,130,110,3)),
  room('Candy shop',0,7,1,piece('Candy',59,92,111,0),piece('Candy',240,93,104,6),piece('Table',146,126,122,4),piece('Flowers',145,76,59,2)),
  room('Moon base',11,6,3,piece('Moon',67,55,100,2),piece('Rocket',211,99,145,0),piece('Alien',87,140,80,3)),
  room('Underwater',5,4,5,piece('Whale',145,65,130,5),piece('Crystal',50,137,90,7),piece('Treasure',218,134,109,2)),
  room('Fairy garden',3,4,2,piece('Mushroom',73,97,145,0),piece('Swing',191,69,130,9),piece('Flowers',252,135,83,2),piece('Bunny',148,140,90,8)),
  room('Pet café',1,2,4,piece('Table',154,125,139,9),piece('Kitty',147,71,77,1),piece('Puppy',61,136,92,8),piece('Flowers',243,130,83,0)),
  room('Empty room',8,9,0),
]

export const starter: House = {
  columns: [[rooms[0]], [rooms[1]], []], outside:false, siding:0, roof:6, door:4, roofStyle:0, windows:0, yard:0,
}

const homes:Record<HomeType,[number,number,number,number,string]>={
  Classic:[0,6,4,0,'Empty room'],
  'Tree house':[9,3,2,0,'Fairy garden'],
  Underground:[1,4,9,2,'Crystal cave'],
  'Moon base':[8,5,6,1,'Moon base'],
  Underwater:[4,7,6,1,'Underwater']
}

export function newHouse(theme:HomeType):House{
  const [siding,roof,door,windows,name]=homes[theme]
  const first=name==='Crystal cave'
    ?room(name,10,11,3,piece('Crystal',60,114,108,4),piece('Treasure',151,133,92,2),piece('Dragon',232,110,126,3))
    :rooms.find(r=>r.name===name)!
  return {...starter,theme:theme==='Classic'?undefined:theme,siding,roof,door,windows,columns:[[],[first],[]]}
}

export function readHouse(raw: string | null): House {
  if (!raw) return starter
  const h: House = JSON.parse(raw)
  const valid = (v: number, n: number) => Number.isInteger(v) && v >= 0 && v < n
  if ((h.theme!==undefined&&!types.includes(h.theme)) || !Array.isArray(h.columns) || h.columns.length !== 3 || (h.outside && !h.columns.flat().length) ||
    typeof h.outside !== 'boolean' || ![h.siding,h.roof,h.door].every(c => valid(c,palette.length)) ||
    ![h.roofStyle,h.windows,h.yard].every(c => valid(c,3)) ||
    !h.columns.every(col => Array.isArray(col) && col.length <= maxFloors && col.every(r =>
      typeof r.name === 'string' && valid(r.wall,palette.length) && valid(r.floor,palette.length) &&
      valid(r.pattern,patterns.length) && Array.isArray(r.items) && r.items.every((i: Item) =>
        Object.values(groups).flat().includes(i.kind) && valid(i.color,palette.length) &&
        [i.x,i.y,i.size].every(Number.isFinite) && typeof i.flip === 'boolean')
    ))) throw Error('Unreadable house')
  return h
}

// Use the inside edges of the room so the preview and saved positions agree.
export function dropInRoom(item: Item, x: number, y: number, width: number, height: number) {
  if (width <= 0 || height <= 0 || x < 0 || y < 0 || x > width || y > height) return
  return place(item, x * 300 / width, y * 200 / height)
}
