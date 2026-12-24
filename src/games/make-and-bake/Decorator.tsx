import { memo, useId, useRef, useState, type PointerEvent } from 'react'
import { berry, cherry, Drawing, heart, star, Treat, ToppingArt } from './Food'
import { Coin, Guest } from './Kitchen'
import { available, categories, hasFavorite, matches, paint, price, supplies, tools,
  type Bakery, type Batch, type Point, type Stroke, type Supply } from './game'
import './decorator.css'

function Candy({ item }: {item: Supply}) {
  switch (item) {
    case 'Hearts': return heart
    case 'Stars': return star
    case 'Berries': return <g transform="scale(.46)" strokeWidth="7">{berry}</g>
    case 'Cherries': return <g transform="translate(0 5) scale(.8)">{cherry}</g>
    case 'Chips': return <><path fill="#925537" d="M-13 4Q-13-3 1-15C-1-5 14-3 14 5C14 17-13 17-13 4Z"/><path stroke="#fabf94" d="M-7 3l3-4"/></>
    case 'Daisies': return <>
      {Array.from({length:6}, (_,i) => <ellipse key={i} cy="-11" rx="6" ry="8" transform={`rotate(${60*i})`} fill="#fffced" strokeWidth="2"/>)}
      <circle r="7" fill="#ffcf39"/>
    </>
    case 'Bows': return <g fill="#ff81c2">
      <path d="M0-4Q-23-23-18 8Q-17 16 0 5Q19 18 18 1Q21-19 0-4Z"/>
      <circle r="6" fill="#ffd4ed"/>
    </g>
    case 'Bears': return <g fill="#ecab6d">
      <circle cx="-12" cy="-11" r="6"/><circle cx="12" cy="-11" r="6"/>
      <ellipse rx="16" ry="14"/><ellipse cy="5" rx="7" ry="6" fill="#fff1cf" stroke="none"/>
      <path d="M-6-3v1M6-3v1M-1 4h2" strokeWidth="4"/>
    </g>
  }
}

function Sprinkle({ item, colors }: {item: Supply, colors: readonly string[]}) {
  const scatter = [[-11,-12],[2,-14],[14,-9],[-16,0],[0,-1],[10,4],[-9,10],[2,15],[15,14]]
  return scatter.map(([x,y],i) => {
    const color = colors[i % colors.length]
    return <g key={i} transform={`translate(${x} ${y}) rotate(${i*73})`}>
      {['Snow','Confetti','Pearls'].includes(item)
        ? <><circle r="3.6" stroke="#83343055" strokeWidth=".8" fill={color}/><circle cx="-1" cy="-1" r="1.3" fill="#fff" stroke="none"/></>
        : ['Galaxy','Gold'].includes(item) ? <path fill={color} stroke="#83343044" strokeWidth=".8" d="M0-6Q0-1 5 0Q0 1 0 6Q0 1-5 0Q0-1 0-6Z"/>
          : <path stroke={color} strokeWidth="4" d="M-3 0h6"/>}
    </g>
  })
}

function Decoration({ item }: {item: Supply}) {
  const detail = supplies[item]
  if (detail.group === 'Sprinkles') return <Sprinkle item={item} colors={detail.colors}/>
  if (detail.group === 'Toppings') return <Candy item={item}/>
  return <g fill={detail.color} strokeWidth="2">
    <path d="M-17 9Q-21 3-9-2Q-10-9 2-11Q9-12 5-18Q17-13 12-4Q20-1 16 5Q23 16 0 16Q-20 16-17 9Z"/>
    <path d="M-9-2Q-1 2 12-4M-17 9Q4 13 16 5"/>
    <path d="M-10 5l4-1M1-7l4-1" stroke="white"/>
  </g>
}

export function SupplyIcon({ item }: {item: Supply}) {
  return <Drawing viewBox="-24 -24 48 48"><g strokeWidth="2.6"><Decoration item={item}/></g></Drawing>
}

// Match the outer edges of the treats in Food.tsx. Icing stays inside the pastry,
// while whole candies can hang over the edge.
function surface(id: number) {
  if (id === 0) return 'M7 55a33 33 0 1 0 66 0a33 33 0 1 0-66 0M34 41a30 30 0 1 0 60 0a30 30 0 1 0-60 0'
  if (id === 1 || id === 8) return 'M13 53Q10 24 34 20Q52 4 69 23Q89 28 87 53L77 86Q50 96 23 86Z'
  if (id === 4 || id === 7) return 'M7 47a43 24 0 1 1 86 0L80 78Q50 90 20 78Z'
  if (id === 5) return 'M7 49a43 32 0 1 0 86 0a43 32 0 1 0-86 0M36 44a14 9 0 1 1 28 0a14 9 0 1 1-28 0'
  return 'M9 35C9 10 91 10 91 35V77Q51 94 9 77Z'
}

const Marks = memo(function Marks({ stroke, clip }: { stroke: Stroke, clip: string }) {
  const { tool, points } = stroke
  const detail = supplies[tool]
  if (detail.group === 'Icing') {
    const line = points.map(p => p.x + ',' + p.y).join(' ')
    const d = 'M' + line + 'l0 0'
    return <g clipPath={clip} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={d} stroke="#722d384d" strokeWidth="8"/>
      <path d={d} stroke={detail.color} strokeWidth="7"/>
      <path d={d} transform="translate(-.7 -1.4)" stroke="#ffffff77" strokeWidth="1.5"/>
    </g>
  }
  return <g stroke="#683324" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" fill="none">
    {points.map(({ x,y },i) => <g key={i} transform={`translate(${x} ${y}) rotate(${detail.group === 'Sprinkles' ? (x+y)*5 : 0}) scale(.46)`}>
      <Decoration item={tool}/>
    </g>)}
  </g>
})

export function Artwork({ batch, draft }: {batch: Batch, draft?: Stroke}) {
  const id = useId()
  const clip = 'url(#' + id + ')'
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    <Treat id={batch.order.id} nested/>
    <defs><clipPath id={id}><path d={surface(batch.order.id)}/></clipPath></defs>
    {batch.art.map((stroke,i) => <Marks key={i} stroke={stroke} clip={clip}/>)}
    {draft && <Marks stroke={draft} clip={clip}/>}
  </svg>
}

type EditorProps = {
  shop: Bakery, batch: Batch, tool: Supply, choose: (tool: Supply) => void,
  change: (batch: Batch) => void, sell: () => void, shopFor: (item?: Supply) => void
}

export function Decorator({ shop, batch, tool, choose, change, sell, shopFor }: EditorProps) {
  const [draft, setDraft] = useState<Stroke>()
  const pointer = useRef<number | null>(null)
  const { favorite, guest, id } = batch.order
  const group = supplies[tool].group
  const favoriteAdded = hasFavorite(batch)
  const [outline] = useState(() => new Path2D(surface(id)))
  const [context] = useState(() => document.createElement('canvas').getContext('2d')!)

  function startStroke(e: PointerEvent<HTMLButtonElement>) {
    if (pointer.current !== null || e.button !== 0) return
    pointer.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    draw(e)
  }

  function draw(e: PointerEvent<HTMLButtonElement>) {
    if (pointer.current !== e.pointerId) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = Math.round((e.clientX - box.left) / box.width * 100)
    const y = Math.round((e.clientY - box.top) / box.height * 100)
    if (!context.isPointInPath(outline,x,y)) return
    const gap = group === 'Icing' ? 1 : group === 'Sprinkles' ? 10 : 16
    setDraft(prev => {
      const last = prev?.points.at(-1)
      if (last && Math.hypot(x-last.x,y-last.y) < gap) return prev
      return { tool, points: [...(prev?.points ?? []), { x,y }] }
    })
  }

  function finish(e: PointerEvent<HTMLButtonElement>) {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    if (draft) change(paint(shop,batch,draft))
    setDraft(undefined)
  }

  function stampCenter() {
    const point: Point = { x: 50, y: id === 5 ? 62 : 45 }
    change(paint(shop,batch,{ tool, points: [point] }))
  }

  return <section className="mb-decorate" aria-label="Decorate your treat">
    <div className="mb-drawing">
      <div className="mb-dish">
        <button className="mb-canvas" aria-label={`Decorate with ${tool}`} onPointerDown={startStroke}
          onPointerMove={draw} onPointerUp={finish} onLostPointerCapture={finish} onClick={e => { if (e.detail === 0) stampCenter() }}>
          <Artwork batch={batch} draft={draft}/>
        </button>
      </div>
      <div className="mb-edit">
        <button disabled={!batch.art.length} onClick={() => change({ ...batch, art: batch.art.slice(0,-1) })}>Undo</button>
        <button disabled={!batch.art.length} onClick={() => change({ ...batch, art: [] })}>Clear</button>
      </div>
    </div>
    <div className="mb-palette">
      <div className="mb-wish">
        <Guest guest={guest} happy={favoriteAdded}/>
        <span><ToppingArt item={favorite}/> {favoriteAdded ? 'Yum!' : 'I love ' + favorite.toLowerCase() + '!'} +2 <Coin/>{favoriteAdded && ' ✓'}</span>
      </div>
      <div className="mb-kit">
        <div className="mb-categories">
          {categories.map(category => <button key={category} aria-pressed={group === category}
            onClick={() => choose(tools.find(t => supplies[t].group === category)!)}>{category}</button>)}
        </div>
        <div className="mb-colors">
          {tools.filter(t => supplies[t].group === group).map(item => {
            const owned = available(shop,item)
            return <button key={item} aria-pressed={tool === item} aria-label={owned ? item : `Shop for ${item}`}
              onClick={() => owned ? choose(item) : shopFor(item)}>
              <SupplyIcon item={item}/>
              {matches(item,favorite) && <em>♥</em>}
              {owned ? item : <span><Coin/>{supplies[item].cost}</span>}
            </button>
          })}
        </div>
        <div className="mb-tip" aria-live="polite">{group === 'Icing' ? 'Draw icing with your finger!' :
          group === 'Sprinkles' ? 'Tap or drag to scatter sprinkles!' : 'Tap to place toppings!'}</div>
      </div>
      <div className="mb-finish">
        <button onClick={() => shopFor()}>Shop <Coin/></button>
        <button onClick={sell}>Sell for <Coin/>{price(batch)}</button>
      </div>
    </div>
  </section>
}
