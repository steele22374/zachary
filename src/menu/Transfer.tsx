import { useEffect, useRef, useState } from 'react'
import { hubURL, legacyURL } from './studio'
import { copySaves, readSaves } from './saveTransfer'

const legacy = new URL(legacyURL).origin
const current = new URL(hubURL).origin
export const exporting = location.origin===legacy && location.search==='?copy-saves'

export function SendSaves() {
  const [status,setStatus]=useState('Open Copy my saves from the new game hub.')
  useEffect(()=>{
    if (!window.opener) return
    try {
      window.opener.postMessage({kind:'hub-saves-v1',entries:readSaves(localStorage)},current)
      setStatus('Return to the new hub to see the result.')
    } catch { setStatus('Allow browser storage to access your old saves.') }
  },[])
  return <main className="hub"><p className="transfer">{status}</p></main>
}

export function Transfer() {
  const [status,setStatus]=useState('')
  const [busy,setBusy]=useState(false)
  const pending=useRef<Window|null>(null)
  useEffect(()=>{
    function receive(e:MessageEvent) {
      if(!pending.current || e.source!==pending.current || e.origin!==legacy || e.data?.kind!=='hub-saves-v1') return
      pending.current.close()
      pending.current=null
      setBusy(false)
      try {
        const copied=copySaves(localStorage,e.data.entries)
        if(copied) location.replace(hubURL+'?copied='+copied)
        else setStatus('No missing saves found. Use the same browser you played in before.')
      } catch { setStatus('Check free space and browser storage, then try again. Originals are safe.') }
    }
    window.addEventListener('message',receive)
    return ()=>window.removeEventListener('message',receive)
  },[])
  useEffect(()=>{
    if(!busy)return
    const timer=setTimeout(()=>{
      pending.current=null
      setBusy(false)
      setStatus('Could not connect. Allow pop-ups and reload the old hub once, then try again.')
    },20000)
    return ()=>clearTimeout(timer)
  },[busy])
  if(location.origin===legacy)return <a className="transfer" href={hubURL}>Visit the new hub and copy your saves →</a>
  if(location.origin!==current)return null
  const copied=new URLSearchParams(location.search).get('copied')
  return <details className="transfer" open={!!copied}>
    <summary>Copy my saves</summary>
    <p>Bring game progress, pictures, ideas and settings from the old hub on this browser. Existing saves stay untouched. Sign in separately for family sharing.</p>
    <button disabled={busy} onClick={()=>{
      pending.current=window.open(legacyURL+'?copy-saves','_blank')
      setBusy(!!pending.current)
      setStatus(pending.current?'Checking the old hub…':'Allow pop-ups for this site and try again.')
    }}> {busy?'Copying…':'Copy from old hub'} </button>
    <p role="status">{status || (copied && /^\d+$/.test(copied) ? 'Copied '+copied+' saved items. Originals are still on the old hub.' : '')}</p>
  </details>
}
