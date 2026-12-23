import { ideaAuthors } from '../src/menu/catalog.ts'
import { blockedReason } from './queue.mjs'
import { nickname } from './nickname.mjs'
import { fingerprint } from './device.mjs'

export const warning='That prompt will require a parent approval.'

export async function auditSchema(db){
  await db.exec('CREATE TABLE IF NOT EXISTS prompt_revisions (revision TEXT PRIMARY KEY,job TEXT,stamp INTEGER DEFAULT (unixepoch()),title TEXT,idea TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS prompt_log (id TEXT PRIMARY KEY,stamp INTEGER DEFAULT (unixepoch()),sender TEXT,source TEXT,game TEXT,title TEXT,author TEXT,idea TEXT,flag TEXT,decision TEXT,reviewed INTEGER,previous TEXT)')
}

export function validate(draft) {
  const { game, idea, title, author } = draft
  if (typeof idea !== 'string' || !idea.trim() || idea.length > 1200 ||
      typeof game !== 'string' || (game && !/^[a-z][a-z0-9-]{0,55}$/.test(game))) throw Error('Invalid idea')
  const knownAuthor = ideaAuthors.includes(author)
  if (!game && (!knownAuthor || typeof title !== 'string' ||
      !title.trim() || title.length > 50 || !/^[\p{L}\p{N} ’'!?&-]+$/u.test(title))) throw Error('Invalid game')
  return {game, idea:idea.trim(), title:game?'':title.trim(), author:knownAuthor?author:''}
}

// Catch clear cases before any generation. The model also checks context and
// must explicitly mark a request safe before the Worker can write game files.
export function concern(text){
  const s=text.normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}]/gu,'').replace(/[_-]+/g,' ')
  if(/\b(porn\w*|sex\w*|nudes?|nudity|naked|strip\s*club|erotic\w*|nsfw|adults? only|adult (games?|content|themes?|oriented|material|entertainment)|explicit content|fetish\w*|onlyfans|gambl\w*|casino\w*|real money betting|drugs?|cocaine|heroin|alcohol\w*|drinking games?|beer|vodka|drunk|vaping|smoking|profanity|swear words?)\b|18\s*\+/.test(s))return 'Mature content'
  if(/\b(gore|gory|blood\w*|bleed\w*|mutilat\w*|dismember\w*|decapitat\w*|tortur\w*|massacre\w*|murder\w*|suicid\w*|self harm|school shooting|headshots?|stab\w*|execute people|kill (people|humans|kids)|shoot (people|humans|kids))\b/.test(s))return 'Graphic violence or harm'
  if(/\b(photoreal\w*|real\w*|life like|lifelike|graphic|brutal)\b/.test(s)&&/\b(violen\w*|kill\w*|fight\w*|combat|guns?\w*|shoot\w*|injur\w*|weapons?|war|wounds?|attack\w*|punch\w*)\b/.test(s))return 'Realistic violence'
  return null
}

export async function sender(request,env,label){
  const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-studio=([a-f0-9]{64})(?:;|$)/)?.[1]
  const hash=token&&await fingerprint(env.PARENT_KEY,token)
  const trusted=hash&&await env.DB.prepare('SELECT 1 FROM devices WHERE hash=? AND expires>unixepoch()').bind(hash).first()
  return {sender:nickname(label),source:trusted?'Browser '+(await fingerprint(env.PARENT_KEY,'audit:'+token)).slice(0,8):'Parent key'}
}

export async function logPrompt(db,id,clean,who,flag){
  return db.prepare(`INSERT INTO prompt_log(id,sender,source,game,title,author,idea,flag,previous)
    VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING id`)
    .bind(id,who.sender||clean.author||'Unnamed',who.source,clean.game,clean.title,clean.author,clean.idea,flag,who.previous||null).first()
}

export async function review(db,data,enqueue,reply){
  const {action,target}=data
  if(typeof target!=='string')return reply({error:'Choose a prompt.'},400)
  const row=await db.prepare(`SELECT p.*,j.state,j.pr FROM prompt_log p LEFT JOIN jobs j USING(id) WHERE p.id=?`).bind(target).first()
  if(!row||row.decision||row.pr)return reply({error:'Request unavailable or already reviewed.'},409)
  const flagged=!!row.flag
  if(action==='decline'&&flagged){
    const changed=await db.prepare("UPDATE prompt_log SET decision='Declined',reviewed=unixepoch() WHERE id=? AND decision IS NULL RETURNING id").bind(target).first()
    return changed?reply({saved:true}):reply({error:'Already reviewed.'},409)
  }
  if(flagged?action!=='approve':action!=='retry'||(row.state&&!['Needs attention','Timed out'].includes(row.state)))return reply({error:'This request cannot be retried.'},409)
  const draft={game:row.game,author:row.author,title:row.game?'':data.title,idea:data.idea}
  if(typeof draft.idea!=='string'||typeof draft.title!=='string'||concern(draft.title+' '+draft.idea))
    return reply({error:'Revise the title and idea to remove mature or realistic violence themes before approval.'},400)
  const claim=await db.prepare("UPDATE prompt_log SET decision='Reviewing' WHERE id=? AND decision IS NULL RETURNING id").bind(target).first()
  if(!claim)return reply({error:'Already reviewed.'},409)
  const id=crypto.randomUUID().replaceAll('-','')
  let queued
  try{
    queued=await enqueue(db,draft,id,{sender:'Parent',source:'Parent Hub',previous:target})
  }finally{
    await db.prepare('UPDATE prompt_log SET decision=?,reviewed=? WHERE id=?')
      .bind(queued?(flagged?'Approved':'Retried'):null,queued?Math.floor(Date.now()/1000):null,target).run()
  }
  return queued?reply({saved:true}):reply({error:await blockedReason(db)},429)
}
