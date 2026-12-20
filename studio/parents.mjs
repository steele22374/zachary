import { overview } from './activity.mjs'
import { authorize, fingerprint } from './device.mjs'

// Independent tables keep existing jobs and trusted devices intact.
export async function ledger(db) {
  await db.exec('CREATE TABLE IF NOT EXISTS charges (id TEXT PRIMARY KEY, game TEXT, title TEXT, author TEXT, kind TEXT, input INTEGER, cached INTEGER, output INTEGER, usd REAL)')
  await db.exec('CREATE TABLE IF NOT EXISTS parents (id INTEGER PRIMARY KEY, verifier TEXT, budget REAL DEFAULT 50, paused INTEGER DEFAULT 0)')
}

export async function record(db,id,usage) {
  if (!usage) return
  const {input_tokens:input,output_tokens:output}=usage
  const cached=usage.input_tokens_details?.cached_tokens??0
  const writes=usage.input_tokens_details?.cache_write_tokens??0
  if (![input,output,cached,writes].every(n=>Number.isSafeInteger(n)&&n>=0) || cached+writes>input) return
  // GPT-6.1 Terra standard USD rates per million tokens. Persist at request time.
  const long=input>272000
  const usd=((input-cached-writes+cached*0.05+writes*1.25)*(long?2:1)+output*(long?7.5:5))/1e6
  await db.prepare('UPDATE charges SET input=?,cached=?,output=?,usd=? WHERE id=?')
    .bind(input,cached,output,usd,id).run()
}

export function guidance(row) {
  if(row.state!=='Needs attention'||row.error!=='OpenAI 404'||row.pr)return row
  const start=row.kind==='Edit'?'Open the game and tap the wand':'Open Create a Game'
  return {...row,help:'The AI model was unavailable. Nothing was published. '+start+' in the original browser, then choose Saved ideas on this device → your idea → Review & build. A new build uses API credits. If this happens again, check project access to GPT-6.1 Terra.'}
}

export async function parent(request,env,route,data,reply) {
  const db=env.DB
  await ledger(db)
  const settings=await db.prepare('SELECT * FROM parents WHERE id=1').first()
  if (route==='/parent-info') return reply({configured:!!settings})
  const {pin,key}=data
  const denied=()=>reply({error:'Check the six-digit PIN.'},403)
  if (typeof pin!=='string' || !/^[0-9]{6}$/.test(pin)) return denied()
  const verifier=await fingerprint(env.PARENT_KEY,'parent-pin:'+pin)
  if (route==='/parent-setup') {
    const error=await authorize(request,env,route,key,reply)
    if (error) return error
    await db.prepare('INSERT INTO parents(id,verifier) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET verifier=excluded.verifier').bind(verifier).run()
    await db.prepare("DELETE FROM attempts WHERE source='dashboard'").run()
    return reply({saved:true})
  }
  if (!settings) return reply({error:'Set a parent PIN first.'},403)
  // A shared attempt limit also applies to trusted browsers and across IP changes.
  await db.exec('CREATE TABLE IF NOT EXISTS attempts (source TEXT PRIMARY KEY, tries INTEGER, until INTEGER)')
  const allowed=await db.prepare(`INSERT INTO attempts VALUES ('dashboard',1,unixepoch()+900)
    ON CONFLICT(source) DO UPDATE SET tries=CASE WHEN until<=unixepoch() THEN 1 ELSE tries+1 END,
    until=CASE WHEN until<=unixepoch() THEN unixepoch()+900 ELSE until END
    WHERE tries<5 OR until<=unixepoch() RETURNING tries`).first()
  if (!allowed) return reply({error:'Too many tries. Wait 15 minutes or reset the PIN with the parent key.'},429)
  if (settings.verifier!==verifier) return denied()
  await db.prepare("DELETE FROM attempts WHERE source='dashboard'").run()
  if (data.action==='limits') {
    if (!Number.isFinite(data.budget) || data.budget<0.01 || data.budget>10000 || typeof data.paused!=='boolean') return reply({error:'Check the monthly limit.'},400)
    settings.budget=data.budget
    settings.paused=Number(data.paused)
    await db.prepare('UPDATE parents SET budget=?,paused=? WHERE id=1').bind(settings.budget,settings.paused).run()
  }
  await db.exec('CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)')
  if (data.action==='revoke') await db.exec('DELETE FROM devices')
  const devices=await db.prepare('SELECT count(*) AS total FROM devices WHERE expires>unixepoch()').first()
  const {results}=await db.prepare(`SELECT stamp,state,pr,error,game,title,author,kind,input,cached,output,usd
    FROM jobs LEFT JOIN charges USING(id) ORDER BY stamp DESC`).all()
  return reply({...await overview(db),rows:results.map(guidance),devices:devices.total,paused:!!settings.paused,budget:settings.budget})
}
