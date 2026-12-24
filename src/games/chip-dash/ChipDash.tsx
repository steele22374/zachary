import { useEffect, useMemo, useRef, useState } from 'react'
import type { GameControls } from '../../shared/types'
import { SoundButton } from '../../shared/SoundButton'
import { Icon } from '../../shared/Icons'
import { note } from '../../shared/audio'
import { colors, powerShapes } from './art'
import { effects, paint, title, type Scene } from './scene'
import { buttons, slotButtons, leaders, metres, playTick, powers, rank, record, start, step, type Recording, type Power } from './game'
import { archive, family, library, save, type Shared } from './recordings'
import './dash.css'

export function Cover() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => { title(canvas.current!.getContext('2d')!, 1060, 500, 1, true) }, [])
  return <canvas ref={canvas} width="1060" height="500" style={{width:'100%',height:'100%'}}/>
}
function Cup() {
  return <svg viewBox="0 0 32 32" aria-hidden="true" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" fill="none">
    <path d="M9 7H2Q2 17 12 17M23 7H30Q30 17 20 17M16 20V27M8 28H24"/>
    <path fill="#ffdb4d" d="M7 4H25Q25 21 16 21T7 4Z"/>
    <path fill="currentColor" stroke="none" d="M16 7L17.5 10L21 10.5L18 13L19 16L16 14L13 16L14 13L11 10.5L14.5 10Z"/>
  </svg>
}
type Mode = 'title' | 'play' | 'pause' | 'over' | 'board' | 'name' | 'help'
type Tab = 'Family' | 'On device' | 'Recent'
type Match = Scene & { tape?: Recording, watch: boolean, input: number, held: Set<string | number> }
function match(tape?: Recording, watch = false): Match {
  const seed = tape?.seed ?? crypto.getRandomValues(new Uint32Array(1))[0]
  const classic = tape?.version === 1 || tape?.classic
  return { run: start(seed,classic), ghost: tape && !watch ? start(seed,classic) : undefined,
    tape, watch, input: 0, held: new Set(), sparks: [], text: '', until: 0, crash: 0, district: 0 }
}
function Chips({ count }: { count: number }) {
  return <span className="cd-gold" aria-label={count+' gifts'}>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="#ffcd23" stroke="currentColor" strokeWidth="2.5">
      <path d="M12 8Q-1 -3 5 7H19Q25 -3 12 8" fill="none" stroke="#ff5473"/>
      <path d="M3 10H21V22H3ZM1 7H23V12H1Z" strokeWidth="1.5"/>
      <path d="M12 6V23" stroke="#f32b53" strokeWidth="5"/>
    </svg> {count}
  </span>
}
function Score({ tape }: { tape: Recording }) {
  return <span>{metres(tape.ticks)} m <Chips count={tape.chips}/></span>
}
function raceResult(run: Recording, target: Recording) {
  const result = rank(run,target)
  return result < 0 ? 'Ghost beaten!' : result > 0 ? 'Ghost wins!' : 'Dead heat!'
}
const tips = { Flight:'Hold Fly to rise, release to descend', Shield:'Block one hit, then break', Magnet:'Pull in nearby gifts', Shock:'Earn 5 gifts per obstacle you break', Double:'Get two gifts for one' }

const keysToButtons: Record<string, number> = {
  Space:buttons.Jump, ArrowUp:buttons.Jump, ArrowDown:buttons.Duck,
  Digit1:slotButtons[0], Digit2:slotButtons[1], Digit3:slotButtons[2],
}

function press(game: Match, input: number, source: string | number) {
  if (input === buttons.Jump && game.run.timers.Flight) {
    game.held.add(source)
    game.input = (game.input & ~buttons.Release) | buttons.Fly
  } else game.input |= input
}

function release(game: Match, source: string | number) {
  if (game.held.delete(source) && !game.held.size) game.input |= buttons.Release
}

function PowerIcon({ kind }: { kind: Power }) {
  return <svg viewBox="0 0 32 32" aria-hidden="true">
    {powerShapes[kind].map(([color,path])=><path key={color} fill={color} d={path}/>)}
  </svg>
}

function Controls({game}: {game: Match}) {
  const { ready, duck, timers } = game.run
  function movement(action: 'Jump' | 'Duck') {
    const label = action==='Jump' && timers.Flight ? 'Fly' : action
    return <button aria-label={label} data-action={label} data-sliding={action==='Duck' && !!duck}
      onPointerDown={e=>{
        if (e.button!==0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        press(game,buttons[action],e.pointerId)
      }}
      onPointerUp={e=>release(game,e.pointerId)}
      onPointerCancel={e=>release(game,e.pointerId)}
      onLostPointerCapture={e=>release(game,e.pointerId)}
      onContextMenu={e=>e.preventDefault()}
      onClick={e=>{if (e.detail===0) game.input |= buttons[action]}}>
      {label==='Fly' ? <PowerIcon kind="Flight"/> :
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M2 14L16 3L30 14L26 19L16 11L6 19ZM2 25L16 14L30 25L26 30L16 22L6 30Z"/>
        </svg>}
      {label}
    </button>
  }
  return <div className="cd-controls">
    <div className="cd-slots" role="group" aria-label="Stored powers">
      {slotButtons.map((input,i)=>{
        const kind = ready[i]
        return <button key={input} disabled={!kind} style={{color:kind && colors[kind]}}
          aria-label={kind ? 'Activate '+kind+' in slot '+(i+1) : 'Empty slot '+(i+1)}
          aria-keyshortcuts={String(i+1)} title={kind && kind+' · '+tips[kind]}
          onPointerDown={e=>{
            if (!kind || e.button!==0) return
            e.preventDefault()
            game.input |= input
          }}
          onClick={e=>{if (e.detail===0 && kind) game.input |= input}}>
          {kind && <PowerIcon kind={kind}/>}
        </button>
      })}
    </div>
    {movement('Jump')}
    {movement('Duck')}
  </div>
}

type Side = 'left' | 'right'
const sideKey = (name: string) => 'astra-controls-' + name.toLowerCase()
function preferredSide(name: string): Side {
  try {
    const saved = localStorage.getItem(sideKey(name))
    if (saved==='right' || saved==='left') return saved
  } catch { /* Use the default on browsers without storage. */ }
  return name.toLowerCase()==='becca' ? 'left' : 'right'
}

export default function ChipDash(controls: GameControls) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const session = useRef<Match | null>(null)
  const [profile,setProfile] = useState(library)
  const { name, runs } = profile
  const [side,setSide] = useState<Side>(()=>preferredSide(name))
  const [mode, show] = useState<Mode>('title')
  const [draft, change] = useState('')
  const [tab, select] = useState<Tab>('On device')
  const [remote, remoteSet] = useState<Shared[]>([])
  const [busy, wait] = useState(false)
  const [message, say] = useState('')
  const [stored, setStored] = useState(true)
  const [, redraw] = useState(0)
  const game = session.current
  const tape = game?.tape
  const run = game?.run
  const bests = useMemo(()=>leaders(runs),[runs])
  const entries: Shared[] = tab === 'Family' ? remote : tab === 'Recent' ? runs.slice(0,30) : bests
  const best = bests.find(t => t.name.toLowerCase() === name.toLowerCase())
  const newBest = best && best === runs[0] && !runs.slice(1).some(t =>
    t.name.toLowerCase() === name.toLowerCase() && !rank(t,best))
  const live = mode === 'play'

  function update(player: string, list: Recording[]) {
    if (player.toLowerCase()!==name.toLowerCase()) setSide(preferredSide(player))
    setProfile({name:player, runs:list})
    setStored(save(player,list))
  }
  function launch(target?: Recording, watch = false) {
    session.current = match(target, watch)
    note(330,660,.15)
    say('')
    show('play')
    redraw(0)
  }
  function menu() { say(''); show('title') }
  async function sync(action: 'share'|'remove'|'list', target?: Recording) {
    wait(true)
    say('')
    try {
      const result = await family(action,target)
      if (action==='share') say(result.saved ? 'Posted to the family board!' : 'Your family best is already there.')
      else remoteSet(action==='remove' ? (await family('list')).entries : result.entries)
    } catch(e) {
      say(e instanceof Error && e.name==='Error' ? e.message : 'Can’t reach the family board. Try again when online.')
    } finally { wait(false) }
  }
  function board(next: Tab) {
    show('board')
    select(next)
    say('')
    if (next==='Family') { remoteSet([]); void sync('list') }
  }

  useEffect(() => {
    const el = canvas.current!
    if (live) el.focus()
    const c = el.getContext('2d')!
    const m = session.current
    let last = performance.now()
    let accumulator = 0
    let id = 0
    let active = true
    let width = 0, height = 0, gutter = 0, floor = 0
    const inRace = live || mode==='pause' || mode==='over'
    function resize() {
      const ratio = Math.min(2,devicePixelRatio)
      const w = el.clientWidth, h = el.clientHeight
      if (!w || !h) return
      el.width = Math.round(w*ratio)
      el.height = Math.round(h*ratio)
      // Leave a clear view ahead of the runner on either hand. On tall
      // screens put the buttons below the street instead of shrinking it.
      const pad = el.parentElement!.querySelector('.cd-controls')?.getBoundingClientRect()
      const tall = w < h
      const reserved = pad && !tall ? pad.width + w*.04 : 0
      const scale = inRace ? Math.min((w-reserved)/(tall ? 590 : 780),h/510) : h/540
      gutter = reserved / scale
      floor = (pad && tall ? Math.min(h*.765,pad.top-25) : h*.765)/scale
      width = w/scale
      height = h/scale
      c.setTransform(scale*ratio,0,0,scale*ratio,0,0)
      draw(last)
    }
    function draw(now: number) {
      if (m && inRace) paint(c,width,m,side==='left' ? gutter : 0,gutter,floor)
      else title(c,width,height,now*.045)
    }
    function frame(now: number) {
      if (!active) return
      if (live && m) {
        accumulator += Math.min(100,now-last)
        while (accumulator >= 1000/60) {
          accumulator -= 1000/60
          if (m.watch && m.tape) playTick(m.run,m.tape)
          else step(m.run,m.input)
          m.input=0
          if (m.ghost && m.tape && !m.crash) playTick(m.ghost,m.tape)
          effects(m)
          if (m.crash >= 30 || (!m.run.dead && m.watch && m.tape && m.run.tick>=m.tape.ticks)) {
            draw(now)
            if (!m.watch) update(name,archive(record(m.run,name),runs))
            show('over')
            return
          }
          if (m.run.tick%4===0 || m.run.events.length) redraw(m.run.tick)
        }
      }
      last = now
      draw(now)
      id = requestAnimationFrame(frame)
    }
    function pause() { if (live) { active=false; show('pause') } }
    function visibility() { if (document.hidden) pause() }
    function keys(e: KeyboardEvent) {
      if (e.repeat || e.target instanceof HTMLInputElement || document.querySelector('dialog[open]')) return
      if (e.code==='Escape' || e.code==='KeyP') {
        if (live) pause()
        else if (mode==='pause') show('play')
        else menu()
      }
      const input = e.code==='KeyX' && m ? slotButtons.find((_,i)=>m.run.ready[i]) : keysToButtons[e.code]
      if (!input || e.altKey || e.metaKey || e.ctrlKey) return
      if (e.code==='Space' && (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) return
      if (live && m && !m.watch) {
        e.preventDefault()
        press(m,input,e.code)
      } else if (mode==='title' && input===buttons.Jump) {
        e.preventDefault()
        launch()
      }
    }
    function keyUp(e: KeyboardEvent) {
      if (m) release(m,e.code)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()
    if (live || (mode==='title' && !matchMedia('(prefers-reduced-motion: reduce)').matches)) id=requestAnimationFrame(frame)
    window.addEventListener('keydown',keys)
    window.addEventListener('keyup',keyUp)
    window.addEventListener('blur',pause)
    window.addEventListener('hashchange',pause)
    document.addEventListener('visibilitychange',visibility)
    return () => {
      cancelAnimationFrame(id)
      observer.disconnect()
      if (m && m.held.size) {
        m.held.clear()
        m.input |= buttons.Release
      }
      window.removeEventListener('keyup',keyUp)
      window.removeEventListener('keydown',keys)
      window.removeEventListener('blur',pause)
      window.removeEventListener('hashchange',pause)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[mode,name,runs,live,side])

  const hands = <div className="cd-hands" role="group" aria-label="Control side">
    {(['left','right'] as const).map(choice=><button key={choice}
      aria-label={'Controls on the '+choice} aria-pressed={side===choice}
      onClick={()=>{
        setSide(choice)
        try { localStorage.setItem(sideKey(name),choice) } catch { setStored(false) }
        if (live) canvas.current?.focus()
      }}>{choice==='left' ? '← Left' : 'Right →'}</button>)}
  </div>
  const leaderboard = <button className="cd-button" onClick={()=>board('On device')}><Cup/> Leaderboard</button>
  const notice = <>{message && <p role="status">{message}</p>}{!stored && <p>Storage unavailable. Runs will last until you reload.</p>}</>
  return <main className="cd" data-side={side}>
    <canvas tabIndex={-1} ref={canvas} aria-label="Astra Bot Christmas city course"/>
    <header onClickCapture={e=>{ if (live && (e.target as Element).closest('.idea-wand')) show('pause') }}>
      <a className="circle" href="#hub" aria-label="Home" onClick={()=>{if(live) show('pause')}}><Icon name="home"/></a>
      {(mode==='title' || (live && !game?.watch)) && hands}
      <span/>
      {!live && mode==='title' && <button className="circle" aria-label="How to play" onClick={()=>show('help')}>?</button>}
      <SoundButton {...controls}/>
      {live && <button className="circle" aria-label="Pause" onClick={()=>show('pause')}>Ⅱ</button>}
    </header>
    {mode==='title' && <div className="cd-start">
      <h1><span>ASTRA</span> <span>BOT</span><small>Christmas Dash</small></h1>
      <div className="cd-launch">
        <button className="cd-player" onClick={()=>{change(name);show('name')}}> <span>{name}</span> ✎ {best && <b>★ {metres(best.ticks)} m</b>}</button>
        <button className="cd-button cd-go" onClick={()=>launch()}><Icon name="play"/> Start run</button>
        {leaderboard}
      </div>
    </div>}
    {live && game && run && <section className="cd-hud">
      <div>{Math.floor(run.x/20)} m <Chips count={run.chips}/></div>
      {tape && <strong>{game.watch?'Replay':game.ghost?.dead?'Passed':'Ghost'} · {tape.name} · {metres(tape.ticks)} m</strong>}
      <aside>{powers.filter(p=>run.timers[p]).map(p=><b key={p} style={{color:colors[p]}} aria-label={p+' '+Math.ceil(run.timers[p]/60)+' seconds'}>
        <PowerIcon kind={p}/>{Math.ceil(run.timers[p]/60)}s
      </b>)}</aside>
      {!game.watch && run.tick>82 && run.tick<111 && !run.y && <p>Tap Jump!</p>}
      {!game.watch && !run.classic && !run.duck && run.tick<310 && run.items.some(i=>
        i.kind==='drone' && i.x>run.x && i.x-run.x<220) && <p>Tap Duck!</p>}
    </section>}
    {live && game && !game.watch && <Controls game={game}/> }
    {mode!=='title' && !live && <section className="cd-shade"><div className="cd-panel" key={mode}>
      <button className="cd-close" aria-label="Back to title" onClick={menu}>×</button>
      {mode==='name' && <form onSubmit={e=>{
        e.preventDefault()
        update(draft.trim(),runs)
        menu()
      }}>
        <h2>Who's running?</h2>
        <input aria-label="Runner nickname" placeholder="Nickname" value={draft} onChange={e=>change(e.target.value)} maxLength={20} autoFocus onFocus={e=>e.target.select()}/>
        <p>Use a nickname, up to 20 letters or numbers.</p>
        <div className="cd-row">{bests.map(t=><button className="cd-mini" key={t.name} type="button" onClick={()=>change(t.name)}>{t.name}</button>)}</div>
        <button className="cd-button cd-go" disabled={!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'_\u002D]*$/u.test(draft.trim())}>Ready</button>
      </form>}
      {mode==='help' && <>
        <h2>How to play</h2>
        <p>Choose Left or Right to move the controls for your runner.</p>
        <p>Tap Jump (↑ or Space) to leap. Tap Duck (↓) to slide under low drones and cards or dive out of a jump.</p>
        <p>Store up to three powers. Tap an icon or press 1, 2 or 3 to use it. When all slots are full, new pickups pass by.</p>
        {powers.map(p=><p key={p}><b style={{color:colors[p]}}><PowerIcon kind={p}/> {p}</b> · {tips[p]}</p>)}
        <p>Pick a run on the leaderboard to race its pink ghost on the same course.</p>
        <button className="cd-button cd-go" onClick={()=>launch()}>Start run</button>
      </>}
      {mode==='pause' && <>
        <h2>Paused</h2>
        {!game?.watch && hands}
        <button className="cd-button cd-go" onClick={()=>show('play')}>Resume</button>
        <button className="cd-button" onClick={menu}>End run</button>
      </>}
      {mode==='over' && game && run && <>
        <h2>{game.watch?'Replay finished':tape?raceResult(runs[0],tape):newBest?'New best!':'Run complete'}</h2>
        <p className="cd-score">{game.watch?tape?.name:name} · <Score tape={record(run,name)}/></p>
        {tape && !game.watch && <p>Ghost · {tape.name} · <Score tape={tape}/></p>}
        <button className="cd-button cd-go" onClick={()=>launch(tape)}>{game.watch?'Race ghost':tape?'Race again':'Run again'}</button>
        <div className="cd-row">
          <button className="cd-mini" onClick={()=>launch(game.watch?tape:runs[0],true)}>Replay</button>
          {!game.watch && <button className="cd-mini" onClick={()=>launch(runs[0])}>Race ghost</button>}
          {!game.watch && <button className="cd-mini" disabled={busy} onClick={()=>sync('share',runs[0])}>Post to family</button>}
        </div>
        {notice}{leaderboard}
      </>}
      {mode==='board' && <>
        <h2>Leaderboard</h2>
        <div className="cd-row">{(['On device','Family','Recent'] as Tab[]).map(t=>
          <button key={t} className="cd-mini" aria-pressed={tab===t} disabled={busy} onClick={()=>board(t)}>{t}</button>)}</div>
        <p>{tab==='Recent'?'Last 30 runs on this device':'Longest run wins. Gifts break ties.'}</p>
        {busy && <p>Connecting…</p>}{notice}
        {!entries.length && !busy && !message && <p>{tab==='Family'?'Post a run to start the family board.':'Go for a run to record your first ghost!'}</p>}
        {entries.map((t,i)=><div className="cd-entry" key={i}>
          <div><b>{tab!=='Recent' && (i+1)+'. '}{t.name}</b> <Score tape={t}/></div>
          <div className="cd-row">
            <button className="cd-mini" onClick={()=>launch(t)}>Race ghost</button>
            <button className="cd-mini" onClick={()=>launch(t,true)}>Replay</button>
            {tab!=='Family' ? <button className="cd-mini" disabled={busy} onClick={()=>sync('share',t)}>Post to family</button> :
              t.mine && <button className="cd-mini" disabled={busy} onClick={()=>sync('remove',t)}>Unshare</button>}
          </div>
        </div>)}
        <button className="cd-button" onClick={menu}>Back</button>
      </>}
    </div></section>}
  </main>
}
