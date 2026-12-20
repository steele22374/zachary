import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { games } from './games'
import { Icon } from '../shared/Icons'
import './creator.css'

// Only the public address belongs here. Parent approval lives on a separate origin.
import { deviceName } from '../shared/Device'
import { studio } from './studio'
type Idea = { id: string, game: string, title: string, author: string, idea: string }
const key = 'hub-ideas-v1'
function read(): Idea[] {
  const ideas = JSON.parse(localStorage.getItem(key) || '[]')
  return Array.isArray(ideas) ? ideas : []
}

export function Creator({ home = false }: {home?: boolean}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [game, setGame] = useState('')
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [draft, setDraft] = useState<Idea>()
  const [message, setMessage] = useState('')
  const title = games.find(g => g.id === game)?.title
  function start(id: string) {
    setDraft({ id: crypto.randomUUID(), game:id, author:'', title:'', idea:'' })
    setMessage('')
  }
  function open() {
    const id = home ? '' : location.hash.slice(1)
    setGame(id)
    start(id)
    try { setIdeas(read()) } catch { setMessage('Storage is unavailable. Copy your idea before leaving.') }
    dialog.current?.showModal()
  }
  function save(item: Idea) {
    try {
      const next = [item, ...read().filter(i => i.id !== item.id)]
      localStorage.setItem(key, JSON.stringify(next))
      setIdeas(next)
      setMessage('Saved on this device. ' + (studio ? 'Ready to review and build.' : 'Online building isn’t connected yet.'))
    } catch { setMessage('Couldn’t save here. Copy your idea before leaving.') }
  }
  function change(fields: Partial<Idea>) {
    if (draft) setDraft({...draft, ...fields})
    setMessage('')
  }

  return <>
    {home ? <button className="tile make-tile" onClick={open}>
      <span className="cover"><span aria-hidden="true">🪄</span></span>
      <span className="tile-info"><span className="tile-title">Create a Game</span>
        <span className="players">Your idea book</span><span className="play">＋ New</span></span>
    </button> : <button className="circle idea-wand" title="Improve this game" aria-label="Improve this game" onClick={open}>🪄</button>}
    {createPortal(<dialog className="idea-book" ref={dialog} aria-label="Game ideas" onKeyDown={e=>e.stopPropagation()}>
      {draft && <form onSubmit={e=>{ e.preventDefault(); save(draft) }}>
        <button type="button" className="circle" aria-label="Close ideas" onClick={()=>dialog.current?.close()}>×</button>
        <small><Icon name="star"/> Idea book</small>
        <h2>{title ? 'Improve ' + title : 'Create a Game'}</h2>
        {!game &&
          <label>Game name<input required maxLength={50} value={draft.title} placeholder="Dragon Adventure" onChange={e=>change({title:e.target.value})}/></label>
        }
          <label>{game ? "Idea by" : "Created by"}<select required={!game} value={draft.author} onChange={e=>change({author:e.target.value})}>
            <option value="">Pick a creator</option><option>Becca</option><option>Zachary</option>
          </select></label>
        <label>{game ? 'What would you change?' : 'How do you play?'}
          <textarea required maxLength={1200} rows={4} value={draft.idea} onChange={e=>change({idea:e.target.value})}
            placeholder={game ? 'I want to add…' : 'Fly through clouds and collect ten stars to win!'}/>
        </label>
        <small>Use the mic on your keyboard to talk. Leave out private details.</small>
        <div className="idea-actions">
          <button disabled={!draft.idea.trim() || (!game && !draft.title.trim())}>Save idea</button>
          <button type="button" onClick={()=>start(game)}>＋ New idea</button>
        </div>
        <div role="status">{message}</div>
        {studio && ideas.includes(draft) &&
          <a href={studio + '/#' + encodeURIComponent(JSON.stringify({...draft,label:deviceName()}))} rel="noreferrer" target="_blank">Review &amp; build ↗</a>}
        {ideas.some(i=>i.game===game) && <details><summary>Saved ideas on this device</summary>
          {ideas.filter(i=>i.game===game).map(item=><button type="button" key={item.id}
            onClick={()=>{setDraft(item);setMessage('');dialog.current?.scrollTo(0,0)}}>{item.title || item.idea}</button>)}
        </details>}
      </form>}
    </dialog>, document.body)}
  </>
}
