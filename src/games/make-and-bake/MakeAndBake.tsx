import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { deviceName } from '../../shared/Device'
import { Icon } from '../../shared/Icons'
import { SoundButton } from '../../shared/SoundButton'
import { chime } from '../../shared/audio'
import type { GameControls } from '../../shared/types'
import { available, bakeTime, buy, cook, decorate, goldenStart, goldenEnd, guests, mixCount, newOrder, pantry,
  price, recipes, restore, sell, start, supplies, themes, tools, unlocked, type Ingredient, type Supply } from './game'
import { IngredientArt, Treat } from './Food'
import { Book, Bowl, Coin, Guest, Oven } from './Kitchen'
import './bakery.css'
import { Artwork, Decorator, SupplyIcon } from './Decorator'

export function BakeryCover() {
  return <span className="mb-cover"><Guest guest={0} happy/><Treat id={0}/><Treat id={1}/></span>
}

function saveKey() {
  return 'make-and-bake-v1-' + deviceName().toLowerCase()
}

export function MakeAndBake(controls: GameControls) {
  // Activity keeps games mounted between visits, including nickname changes.
  const [player, setPlayer] = useState(saveKey)
  useEffect(() => setPlayer(saveKey()), [])
  return <Bakery key={player} player={player} {...controls}/>
}

function Bakery({ player, ...controls }: GameControls & { player: string }) {
  const [shop, setShop] = useState(() => {
    try { return restore(localStorage.getItem(player)) } catch { return restore(null) }
  })
  const [batch, setBatch] = useState(() => start(newOrder(shop.sales)))
  const [sold, setSold] = useState(false)
  const [hint, setHint] = useState('')
  const [saveError, setSaveError] = useState(false)
  const [panel, setPanel] = useState<'book' | 'shop' | 'kitchen'>('book')
  const [tool, choose] = useState<Supply>('Pink')
  const [selected, select] = useState<Supply>()
  const dialog = useRef<HTMLDialogElement>(null)
  const [elapsed, setElapsed] = useState(0)
  const timer = useRef(0)

  const { order, added, stirs, done, baking } = batch
  const { id, guest } = order
  const recipe = recipes[id]
  const needs: Ingredient[] = recipe.needs
  const mixing = added.length === needs.length && stirs < mixCount
  const loaded = stirs === mixCount && !baking && !done
  const ready = elapsed >= goldenStart && elapsed <= goldenEnd
  const theme = themes[shop.theme]
  const count = unlocked(shop.sales)
  const next = recipes[count]
  const justUnlocked = sold && recipes[count-1].at === shop.sales
  const choices = pantry(id, shop.sales)
  const paid = price(batch)

  function save(updated: typeof shop) {
    setShop(updated)
    try { localStorage.setItem(player, JSON.stringify(updated)) }
    catch { setSaveError(true) }
  }

  useEffect(() => {
    if (!baking) return
    let last = performance.now()
    const tick = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !document.querySelector('dialog[open]')) {
        timer.current += Math.min(150, now - last)
        setElapsed(timer.current)
        if (timer.current >= bakeTime) {
          setBatch(current => cook(current, { type: 'finish', elapsed: bakeTime }))
          window.clearInterval(tick)
        }
      }
      last = now
    }, 40)
    return () => window.clearInterval(tick)
  }, [baking])

  function open(panel: 'book' | 'shop') {
    select(undefined)
    setPanel(panel)
    dialog.current?.showModal()
  }

  function shopFor(item?: Supply) {
    open('shop')
    select(item)
    if (dialog.current) dialog.current.scrollTop = 0
  }

  function purchase(item: Supply) {
    const updated = buy(shop,item)
    if (!available(updated,item)) return
    save(updated)
    choose(item)
    select(undefined)
    if (done && !sold) dialog.current?.close()
  }

  function takeOrder(request?: number) {
    const incoming = newOrder(shop.sales, id)
    setBatch(start(request === undefined ? incoming : { ...incoming, id: request }))
    setSold(false)
    setHint('')
    timer.current = 0
    setElapsed(0)
    dialog.current?.close()
  }

  function add(item: Ingredient) {
    if (needs.includes(item)) {
      setBatch(cook(batch, { type: 'add', item }))
      setHint('')
    } else {
      setHint(`Try ${needs.find(n => !added.includes(n))} instead!`)
    }
  }

  function act() {
    if (sold) takeOrder()
    else if (done) {
      save(sell(shop, batch))
      setSold(true)
      chime(1)
    } else if (baking) setBatch(cook(batch, { type: 'finish', elapsed: timer.current }))
    else if (loaded) setBatch(cook(batch, { type: 'bake' }))
    else if (mixing) setBatch(cook(batch, { type: 'mix' }))
  }

  const instruction = sold ? 'Next order →'
    : baking ? ready ? 'Take out! +3' : elapsed > goldenEnd ? 'Take out!' : 'Wait for green…'
    : loaded ? 'Bake it!' : mixing ? `Mix! (${stirs}/${mixCount})`
    : hint || 'Tap the recipe ingredients'
  const actionable = sold || done || loaded || mixing || (baking && elapsed >= goldenStart)
  const canChoose = !added.length || sold

  return <main className="mb" style={{ '--icing': theme.color, '--bowl': theme.bowl } as CSSProperties}>
    <div className="mb-wall"/>
    <div className="mb-counter"/>
    <div className="mb-stage">
      {sold && <div className="mb-celebrate" aria-hidden="true">
        {Array.from({ length: 26 }, (_,i) => <i key={i} style={{ left: (i * 37 % 100) + '%', animationDelay: (i % 7) * .09 + 's' }}/>) }
      </div>}
      <header>
        <div className="mb-tools">
          <a className="circle" href="#hub" aria-label="Home"><Icon name="home"/></a>
          <SoundButton {...controls}/>
        </div>
        <h1>Make <span>and</span> Bake</h1>
        <div className="mb-tools">
          <button className="mb-wallet" onClick={() => open('shop')} aria-label={`Bakery shop, ${shop.coins} coins`}><Coin/>{shop.coins}<b>+</b></button>
          <button className="circle" onClick={() => open('book')} aria-label="Recipe book"><Book/></button>
        </div>
      </header>
      {done && !sold ? <Decorator {...{ shop, batch, tool, choose, shopFor }} change={setBatch} sell={act}/> : <>
        <section aria-label={guests[guest]} className="mb-order" key={shop.sales + '-' + sold} aria-live="polite">
          <Guest guest={guest} happy={done}/>
          <div className="mb-speech">
            {sold ? <><strong>Thank you!</strong><span>+{paid} <Coin/></span></> :
                <><Treat id={id}/><div>{recipe.name}, please!<span><Coin/>{recipe.price}</span></div></>}
          </div>
        </section>

        <section className="mb-ticket" aria-label="Recipe">
          <div className="mb-tape"/>
          <h2>{recipe.name}</h2>
          <ul>{needs.map(item => <li key={item} className={added.includes(item) ? 'checked' : ''}>
            <IngredientArt item={item}/>{item}<i>{added.includes(item) ? '✓' : ''}</i>
          </li>)}</ul>
          <button onClick={() => open('book')}><Book/>{count} / {recipes.length} recipes</button>
        </section>

        {done ? <div className="mb-plate">
          <Artwork batch={batch}/>
          {batch.golden && <strong>★ Golden! +3</strong>}
        </div> :
          <button aria-label="Mix bowl" disabled={!mixing} onClick={act} className="mb-mixer">
            <Bowl batch={batch}/>
          </button>}

        <button className="mb-stove" aria-label={baking ? 'Take out of oven' : 'Bake in oven'}
          onClick={act} disabled={!loaded && !(baking && actionable)}>
          <Oven batch={batch} ready={ready}/>
          {baking && <span className="mb-meter">
            <i style={{ left: goldenStart / bakeTime * 100 + '%', width: (goldenEnd - goldenStart) / bakeTime * 100 + '%' }}/>
            <b style={{ left: elapsed / bakeTime * 100 + '%' }}/>
          </span>}
        </button>

        <div className="mb-action" aria-live="polite">
          <button disabled={!actionable} onClick={act}>{instruction}</button>
        </div>

        <section className="mb-tray" aria-label={sold ? 'Sale' : 'Ingredients'}>
          {sold ? <div className="mb-reward" role="status">
            <Treat id={justUnlocked ? count-1 : next ? count : id}/>
            <div><strong>{justUnlocked ? `Unlocked ${recipes[count-1].name}!` : next ?
              `${next.name} in ${next.at-shop.sales} more!` : 'All recipes unlocked!'}</strong>
              <span>{shop.sales} sold · {count} recipes</span></div>
            <button onClick={() => open('shop')}>Shop <Coin/></button>
          </div> : choices.map(item => <button className="mb-item" key={item} disabled={added.includes(item) || mixing || baking || loaded}
            onClick={() => add(item)}>
            <IngredientArt item={item}/>{item}{added.includes(item) && <i>✓</i>}
          </button>)}
        </section>
      </>}
    </div>
    {saveError && <small role="alert">Can’t save on this device.</small>}
    <dialog ref={dialog} className="mb-dialog" aria-label={panel === 'book' ? 'Recipe book' : 'Bakery shop'}>
      <button className="circle" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      {panel === 'book' ? <>
        <h2>Recipe book</h2>
        <p>{shop.sales} sold · {canChoose ? 'Pick a treat for the next order!' : 'Finish this order to pick another.'}</p>
        <div>{recipes.map((r,i) => <button key={r.name} disabled={!canChoose || i >= count} onClick={() => takeOrder(i)}>
          <Treat id={i}/><span>{r.name}<b>{i >= count ? <><Icon name="lock"/> Sell {r.at} to unlock</> : <><Coin/>{r.price}</>}</b></span>
        </button>)}</div>
      </> : <>
        <h2>Bakery shop</h2>
        <p><Coin/>{shop.coins} · Buy once, use forever!</p>
        <nav className="mb-categories">
          <button aria-pressed={panel === 'shop'} onClick={() => { select(undefined); setPanel('shop') }}>Decorations</button>
          <button aria-pressed={panel === 'kitchen'} onClick={() => setPanel('kitchen')}>Kitchen colors</button>
        </nav>
        {panel === 'shop' ? <div className="mb-stock">
          {(selected ? [selected] : tools.filter(t => supplies[t].cost)).map(item => {
            const { cost, group } = supplies[item]
            const owned = available(shop,item)
            return <button key={item} disabled={owned || shop.coins < cost} onClick={() => purchase(item)}>
              <SupplyIcon item={item}/>
              <span>{item} {group === 'Toppings' ? '' : group}<b>{owned ? 'Owned ✓' :
                shop.coins >= cost ? <>Buy <Coin/>{cost}</> : <><Coin/>{cost} · {cost - shop.coins} more to go</>}</b></span>
            </button>
          })}
          {selected && <button onClick={() => select(undefined)}>See all decorations</button>}
        </div> : <div>{themes.map((t,i) => <button key={t.name} disabled={!shop.owned.includes(i) && shop.coins < t.cost}
          aria-pressed={shop.theme === i} onClick={() => save(decorate(shop,i))}>
          <i style={{background: `linear-gradient(135deg, ${t.color} 50%, ${t.bowl} 50%)`}}/>
          <span>{t.name}<b>{shop.theme === i ? 'In use' : shop.owned.includes(i) ? 'Use' : <><Coin/>{t.cost}</>}</b></span>
        </button>)}</div>}
      </>}
    </dialog>
  </main>
}
