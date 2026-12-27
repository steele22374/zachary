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
export const special = {
  Space: ['Control panel','Space suit','Robot','Moon rover','Sleep pod','Pilot seat','Airlock','Radar'],
  Orbit: ['Star map','Telescope','Jetpack','Satellite','Moon rocks','Holo globe','Oxygen tank','UFO'],
  Treetop: ['Hammock','Stump table','Leaf chair','Nest bed','Log shelf','Rope ladder','Vine swing','Acorn lamp'],
  Forest: ['Birdhouse','Owl','Firefly jar','Beehive','Butterfly','Leaf garland','Squirrel','Flower box'],
  Mining: ['Mine cart','Drill','Pickaxe','Ore crate','Hard hat','Lantern','Rail sign','Lift'],
  Cavern: ['Geode bed','Stone seat','Rock table','Gem lamp','Fossil','Bat','Lava pool','Glow caps'],
  Reef: ['Shell bed','Coral chair','Pearl lamp','Kelp couch','Bubble bath','Driftwood desk','Porthole','Dive suit'],
  Ocean: ['Submarine','Jellyfish','Octopus','Sea horse','Clownfish','Anchor','Coral fan','Starfish']
} as const
export const collections = {
  Classic:[], 'Moon base':['Space','Orbit'], 'Tree house':['Treetop','Forest'],
  Underground:['Mining','Cavern'], Underwater:['Reef','Ocean']
} as const satisfies Record<HomeType,readonly (keyof typeof special)[]>
export const catalog={...groups,...special}
export type Kind = typeof catalog[keyof typeof catalog][number]
const validKinds=new Set<Kind>(Object.values(catalog).flat())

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

const homes:Record<HomeType,[number,number,number,number]>={
  Classic:[0,6,4,0],
  'Tree house':[9,3,2,0],
  Underground:[1,4,9,2],
  'Moon base':[8,5,6,1],
  Underwater:[4,7,6,1]
}

// The three saved style slots also select the terrain and building silhouette.
export const plans={
  Classic:['Peak','Castle','Cloud'],
  'Tree house':['Canopy camp','Acorn village','Sky fort'],
  Underground:['Crystal mines','Fossil dig','Lava burrows'],
  'Moon base':['Lunar station','Rocket port','Star lab'],
  Underwater:['Reef bubbles','Sub fleet','Pearl palace']
} as const

export const areas:Record<HomeType,Room[]>={
  Classic:[],
  'Tree house':[
    room('Canopy lounge',3,9,0,piece('Vine swing',77,80,142,3),piece('Leaf chair',211,121,122,4),piece('Leaf garland',195,43,111,2)),
    room('Lookout',2,9,1,piece('Stump table',95,125,120,9),piece('Birdhouse',236,103,104,1),piece('Owl',86,73,65,2)),
    room('Hammock loft',3,9,2,piece('Hammock',109,95,163,1),piece('Squirrel',107,94,65,9),piece('Acorn lamp',231,113,104,2)),
    room('Orchid nursery',4,9,0,piece('Flower box',56,111,103,0),piece('Flowers',150,111,117,6),piece('Butterfly',245,121,94,2)),
    room('Firefly bunk',11,9,3,piece('Nest bed',111,107,164,3),piece('Firefly jar',230,109,99,2))],
  Underground:[
    room('Crystal cave',10,11,3,piece('Gem lamp',60,114,108,4),piece('Mine cart',151,133,92,2),piece('Dragon',232,110,126,3)),
    room('Mushroom grotto',11,4,2,piece('Glow caps',87,99,154,6),piece('Lantern',205,127,89,0),piece('Bat',154,139,77,8)),
    room('Gold vault',9,10,0,...[63,150,237].map(x=>piece(x===150?'Treasure':'Ore crate',x,118,104,2))),
    room('Hot springs',10,5,5,piece('Crystal',50,94,84,4),piece('Lava pool',142,111,168,5),piece('Fossil',245,125,89,3)),
    rooms[9]],
  'Moon base':[
    room('Mission control',11,10,0,piece('Star map',150,51,98,4),piece('Control panel',150,126,137,5),piece('Robot',49,123,88,3),piece('Space suit',251,115,98,0)),
    room('Rocket hangar',10,11,1,piece('Rocket',149,96,178,0),piece('Moon rover',239,133,98,5)),
    room('Space garden',5,11,0,...[63,150,237].map((x,i)=>piece(i===1?'Flowers':'Plant',x,118,100,i+2))),
    room('Sleep pods',11,5,3,piece('Sleep pod',105,105,159,5),piece('Jetpack',234,80,91,2)),
    room('Alien lab',6,11,5,piece('Holo globe',93,109,148,5),piece('Alien',220,114,107,4))],
  Underwater:[
    room('Mermaid cove',5,4,5,piece('Shell bed',136,112,165,7),piece('Pearl lamp',237,117,93,0),piece('Octopus',53,122,94,6)),
    room('Kelp forest',4,5,5,piece('Coral fan',70,102,138,3),piece('Sea horse',223,116,107,4),piece('Treasure',141,142,83,2)),
    room('Whale nursery',5,6,0,piece('Whale',108,88,161,6),piece('Clownfish',219,129,96,0)),
    room('Sunken throne',6,4,5,piece('Pearl lamp',55,123,99,7),piece('Coral chair',150,109,137,2),piece('Pearl lamp',245,123,99,7)),
    room('Pearl spa',4,7,5,piece('Bubble bath',150,117,161,7),piece('Jellyfish',240,106,92,0))]
}

export function newHouse(theme:HomeType,roofStyle=0):House{
  const [siding,roof,door,windows]=homes[theme]
  const [hub,left,right,loft,den]=areas[theme]
  const columns=theme==='Classic'?[[],[rooms.at(-1)!],[]]:
    roofStyle===0?[[left],[hub],[right]]:
    roofStyle===1?[[right,den],[hub],[loft]]:[[den],[hub,loft],[left,right]]
  return {...starter,theme:theme==='Classic'?undefined:theme,siding,roof,door,windows,roofStyle,columns}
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
        validKinds.has(i.kind) && valid(i.color,palette.length) &&
        [i.x,i.y,i.size].every(Number.isFinite) && typeof i.flip === 'boolean')
    ))) throw Error('Unreadable house')
  return h
}

// Use the inside edges of the room so the preview and saved positions agree.
export function dropInRoom(item: Item, x: number, y: number, width: number, height: number) {
  if (width <= 0 || height <= 0 || x < 0 || y < 0 || x > width || y > height) return
  return place(item, x * 300 / width, y * 200 / height)
}
