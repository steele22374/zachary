import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ideaAuthors } from './catalog'
import { games } from './games'
import { Icon } from '../shared/Icons'
import './creator.css'

// Only the public address belongs here. Parent approval lives on a separate origin.
import { deviceName } from '../shared/Device'
import { studio, studioPopup } from './studio'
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
  const [opening, setOpening] = useState(false)
  const [fallback, setFallback] = useState('')
  const [last, setLast] = useState('')
  const current = useRef<Idea | undefined>(undefined)
  const sender = deviceName() || draft?.author || 'Family'
  const ready = !!draft?.idea.trim() && (!!game || !!draft.title.trim())
  useEffect(()=>{
    current.current=draft
    setFallback('')
    try { setLast(draft ? localStorage.getItem('studio-status-'+draft.id)||'' : '') } catch { setLast('') }
  },[draft])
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
  useEffect(()=>{
    if(!home)return
    function retry(){
      if(!location.hash.startsWith('#retry='))return
      const name=new URLSearchParams(location.hash.slice(1)).get('retry')?.trim()
      if(!name)return
      history.replaceState(null,'',location.pathname+location.search+'#hub')
      setGame('')
      start('')
      try{
        const all=read()
        const matches=all.filter(i=>!i.game && i.title.trim()===name)
        setIdeas(all)
        if(matches.length===1){
          setDraft(matches[0])
          setMessage('Check this saved idea, then choose Build my game. A new build uses API credits.')
        }else if(matches.length){
          setMessage('Several ideas have this title. Choose one under Saved ideas on this device.')
        }else{
          setMessage('Could not find “'+name+'” here. Open this link in the browser where you saved it.')
        }
      }catch{setMessage('Storage unavailable. Open this link in the original browser.')}
      dialog.current?.showModal()
    }
    retry()
    const onHash=()=>window.setTimeout(retry,0)
    window.addEventListener('hashchange',onHash)
    return ()=>window.removeEventListener('hashchange',onHash)
  },[home])
  function save(item: Idea) {
    try {
      const next = [item, ...read().filter(i => i.id !== item.id)]
      localStorage.setItem(key, JSON.stringify(next))
      setIdeas(next)
      setMessage('Saved on this device.')
    } catch { setMessage('Couldn’t save here. Copy your idea before leaving.') }
  }
  function send(item: Idea) {
    save(item)
    const request = crypto.randomUUID().replaceAll('-','')
    const fragment = encodeURIComponent(JSON.stringify({...item,label:sender,gameTitle:title,request}))
    const url = studioPopup + '#' + fragment
    const popup = window.open(url, '_blank')
    if (!popup) {
      setFallback(url)
      setMessage('Your browser blocked the new tab. Open Studio below to finish.')
      return
    }
    setOpening(true)
    setFallback('')
    // A copied draft link must never start a paid request. Confirm this exact
    // draft only to the Studio window opened by this tap, and only once.
    let confirmed = false
    function receive(event: MessageEvent) {
      if (event.origin !== studio || event.source !== popup || event.data?.request !== request) return
      if (event.data.ready && !confirmed && event.data.fragment === fragment) {
        confirmed = true
        popup?.postMessage({submit:request},studio)
      } else if (event.data.accepted && /^[a-f0-9]{32}$/.test(event.data.accepted)) {
        const id = event.data.accepted
        try { localStorage.setItem('studio-status-'+item.id,id) } catch { /* The Studio tab also has the link. */ }
        if (current.current?.id===item.id) setLast(id)
        if (current.current===item) setMessage('Request sent. You can keep playing!')
        window.removeEventListener('message',receive)
      }
    }
    window.addEventListener('message',receive)
    window.setTimeout(()=>setOpening(false),2500)
    window.setTimeout(()=>window.removeEventListener('message',receive),60000)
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
            <option value="">Pick a creator</option>
            {ideaAuthors.map(name => <option key={name}>{name}</option>)}
          </select></label>
        <label>{game ? 'What would you change?' : 'How do you play?'}
          <textarea required maxLength={1200} rows={4} value={draft.idea} onChange={e=>change({idea:e.target.value})}
            placeholder={game ? 'I want to add…' : 'Fly through clouds and collect ten stars to win!'}/>
        </label>
        <small>Use the mic on your keyboard to talk. Leave out private details.</small>
        {studio && <>
          <button className="send-idea" type="button" disabled={!ready || opening}
            onClick={e=>{if(e.currentTarget.form?.reportValidity())send(draft)}}>
            {opening ? 'Opening Studio…' : game ? 'Update my game ↗' : 'Build my game ↗'}
          </button>
          <small>Sending as {sender}. This saves your idea, uses Studio credits and may publish your {game?'update':'game'}. A parent can see your request.</small>
        </>}
        <div role="status">{message}</div>
        {fallback && <a href={fallback} rel="noreferrer" target="_blank">Open Game Studio ↗</a>}
        {studio && /^[a-f0-9]{32}$/.test(last) &&
          <a href={studio+'/#'+last} rel="noreferrer" target="_blank">Last request status ↗</a>}
        <div className="idea-actions">
          <button disabled={!ready}>Save idea</button>
          <button type="button" onClick={()=>start(game)}>＋ New idea</button>
        </div>
        {ideas.some(i=>i.game===game) && <details><summary>Saved ideas on this device</summary>
          {ideas.filter(i=>i.game===game).map(item=><button type="button" key={item.id}
            onClick={()=>{setDraft(item);setMessage('');dialog.current?.scrollTo(0,0)}}>{item.title || item.idea}</button>)}
        </details>}
      </form>}
    </dialog>, document.body)}
  </>
}
