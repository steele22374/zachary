import { concern, validate } from './audit.mjs'
import { queue, requestUsage } from './queue.mjs'

// A short hold keeps the next request from starting while the parent types.
// No browser cleanup is required for the queue to recover from a closed tab.
export async function editRequest(db,{action,target,token,title,idea},reply,sessionEnd){
  if(typeof target!=='string'||!/^[a-f0-9]{32}$/.test(target))return reply({error:'Select a queued request.'},400)
  const unavailable=()=>reply({error:'This request is no longer available for editing. Refresh the queue.'},409)
  if(action==='queue-open'){
    const key=crypto.randomUUID()
    const hold=await db.prepare(`INSERT INTO queue_holds(job,token,expires)
      SELECT j.id,?,min(unixepoch()+300,coalesce(?,unixepoch()+300)) FROM jobs j JOIN prompt_log p USING(id) JOIN charges c USING(id)
      WHERE j.id=? AND j.state='Queued' AND j.payload IS NOT NULL AND p.flag IS NULL AND p.decision IS NULL
      ON CONFLICT(job) DO UPDATE SET token=excluded.token,expires=excluded.expires
      WHERE queue_holds.expires<=unixepoch() RETURNING expires`).bind(key,sessionEnd??null,target).first()
    if(!hold)return reply({error:'This request has already started, is being edited, or is no longer queued.'},409)
    const draft=await db.prepare('SELECT title,idea,game FROM prompt_log WHERE id=?').bind(target).first()
    return reply({...draft,token:key,expires:hold.expires})
  }
  if(typeof token!=='string'||!token)return unavailable()
  if(action==='queue-discard'){
    await db.prepare('DELETE FROM queue_holds WHERE job=? AND token=?').bind(target,token).run()
    return reply({released:true})
  }

  const job=await db.prepare(`SELECT payload FROM jobs JOIN queue_holds h ON h.job=jobs.id
    WHERE jobs.id=? AND state='Queued' AND h.token=? AND h.expires>unixepoch()`).bind(target,token).first()
  if(!job?.payload)return unavailable()
  const saved=JSON.parse(job.payload)
  // Only the wording and a new game's name are editable. Never accept a
  // replacement game ID, creator, model or reasoning effort from the client.
  let draft
  try{
    draft=validate({...saved,title:saved.game?'':title,idea})
  }catch(e){
    return reply({error:e.message==='Invalid game'?'Check the game name. Use up to 50 characters.':'Enter a request of 1 to 1,200 characters.'},400)
  }
  if(concern(draft.title+' '+draft.idea))return reply({error:'Please revise the wording to keep it kid-friendly. The queued request has not changed.'},400)
  if(saved.idea===draft.idea&&saved.title===draft.title)return reply({error:'Make a change or choose Discard.'},400)

  // D1 runs the batch as a transaction. Only a valid, unexpired editor can
  // create this revision. All subsequent writes depend on that exact insert.
  const revision=crypto.randomUUID()
  const match='(SELECT job FROM prompt_revisions WHERE revision=?)'
  const [archive]=await db.batch([
    db.prepare(`INSERT INTO prompt_revisions(revision,job,title,idea)
      SELECT ?,j.id,p.title,p.idea FROM jobs j JOIN prompt_log p USING(id) JOIN queue_holds h ON h.job=j.id
      WHERE j.id=? AND j.state='Queued' AND j.payload=? AND h.token=? AND h.expires>unixepoch()
      AND p.flag IS NULL AND p.decision IS NULL RETURNING job,title,idea,stamp`)
      .bind(revision,target,job.payload,token),
    db.prepare('UPDATE jobs SET payload=? WHERE id='+match)
      .bind(JSON.stringify({...saved,title:draft.title,idea:draft.idea}),revision),
    db.prepare('UPDATE prompt_log SET title=?,idea=? WHERE id='+match).bind(draft.title,draft.idea,revision),
    db.prepare('UPDATE charges SET title=? WHERE id='+match).bind(draft.title,revision),
    db.prepare('DELETE FROM queue_holds WHERE job='+match).bind(revision)
  ])
  if(!archive.results.length)return unavailable()
  return reply({previous:archive.results[0],title:draft.title,idea:draft.idea,queue:await queue(db),usage:await requestUsage(db)})
}
