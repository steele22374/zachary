import { diagnosticTables, resume } from './diagnostics.mjs'
import { auditSchema, review } from './audit.mjs'
import { overview } from './activity.mjs'
import { authorize, fingerprint } from './device.mjs'

const models=['gpt-6.3-astra','gpt-6.1-terra']
const efforts=['low','medium','high','xhigh','max']
const valid=choice=>models.includes(choice?.model)&&efforts.includes(choice?.effort)
const standard={model:models[0],effort:'medium'}
export async function preferences(db){
  const row=await db.prepare('SELECT choices FROM ai_settings WHERE id=1').first()
  return row?JSON.parse(row.choices):{create:standard,edit:standard}
}

// Independent tables keep existing jobs and trusted devices intact.
export async function ledger(db) {
  await diagnosticTables(db)
  await auditSchema(db)
  await db.exec('CREATE TABLE IF NOT EXISTS ai_settings (id INTEGER PRIMARY KEY,choices TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS ai_runs (id TEXT PRIMARY KEY,model TEXT,effort TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS charges (id TEXT PRIMARY KEY, game TEXT, title TEXT, author TEXT, kind TEXT, input INTEGER, cached INTEGER, output INTEGER, usd REAL)')
  await db.exec('CREATE TABLE IF NOT EXISTS parents (id INTEGER PRIMARY KEY, verifier TEXT, budget REAL DEFAULT 50, paused INTEGER DEFAULT 0)')
}

export async function record(db,id,usage,model) {
  if (!usage) return
  const {input_tokens:input,output_tokens:output}=usage
  const cached=usage.input_tokens_details?.cached_tokens??0
  const writes=usage.input_tokens_details?.cache_write_tokens??0
  if (![input,output,cached,writes].every(n=>Number.isSafeInteger(n)&&n>=0) || cached+writes>input) return
  // Standard USD rates per million tokens. Both models use the same cache multipliers.
  const rate=model==='gpt-6.3-astra'?8:1
  const long=input>272000
  const usd=rate*((input-cached-writes+cached*0.05+writes*1.25)*(long?2:1)+output*(long?7.5:5))/1e6
  await db.prepare('UPDATE charges SET input=?,cached=?,output=?,usd=? WHERE id=?')
    .bind(input,cached,output,usd,id).run()
}

const limits={
  rate_limit_exceeded:'The API request or token rate was too high. Wait before retrying. If it repeats, check the model’s rate limits.',
  slow_down:'OpenAI requested slower traffic. Wait before submitting another build.',
  credit_balance_exhausted:'The API credit balance is exhausted. Check the linked organization’s API billing before retrying.',
  project_spend_limit_exceeded:'The OpenAI project reached its spending limit. Review its limits before retrying.',
  organization_spend_limit_exceeded:'The OpenAI organization reached its spending limit. Review its limits before retrying.',
  insufficient_quota:'Check the API credit balance and project and organization spending limits before retrying.'
}
export function limitError(error){
  const code=[error?.code,error?.type].find(v=>typeof v==='string'&&Object.hasOwn(limits,v))
  return code?'OpenAI 429 '+code:'OpenAI 429'
}

export function guidance(row) {
  if(row.error?.startsWith('OpenAI 429')){
    const code=row.error.split(' ')[2]
    const help=Object.hasOwn(limits,code)?limits[code]:'OpenAI did not accept the request. The exact reason was not recorded. Check API billing, spending limits and model rate limits before retrying.'
    return {...row,help}
  }
  if(row.state!=='Needs attention'||row.error!=='OpenAI 404'||row.pr)return row
  const start=row.kind==='Edit'?'Open the game and tap the wand':'Open Create a Game'
  return {...row,help:'The AI model was unavailable. Nothing was published. '+start+' in the original browser, then choose Saved ideas on this device → your idea → Review & build. A new build uses API credits. If this happens again, check project access to the model selected in Parent Hub.'}
}

export async function parent(request,env,route,data,reply,enqueue) {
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
  if(data.action==='resume')return resume(db,data.target,reply)
  if(['approve','decline','retry'].includes(data.action))return review(db,data,enqueue,reply)
  if(data.action==='ai'){
    if(!valid(data.ai?.create)||!valid(data.ai?.edit))return reply({error:'Choose a supported model and reasoning effort.'},400)
    const pick=({model,effort})=>({model,effort})
    await db.prepare('INSERT OR REPLACE INTO ai_settings VALUES(1,?)')
      .bind(JSON.stringify({create:pick(data.ai.create),edit:pick(data.ai.edit)})).run()
  }
  if (data.action==='limits') {
    if (!Number.isFinite(data.budget) || data.budget<0.01 || data.budget>10000 || typeof data.paused!=='boolean') return reply({error:'Check the monthly limit.'},400)
    settings.budget=data.budget
    settings.paused=Number(data.paused)
    await db.prepare('UPDATE parents SET budget=?,paused=? WHERE id=1').bind(settings.budget,settings.paused).run()
  }
  await db.exec('CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)')
  if (data.action==='revoke') await db.exec('DELETE FROM devices')
  const devices=await db.prepare('SELECT count(*) AS total FROM devices WHERE expires>unixepoch()').first()
  const {results}=await db.prepare(`SELECT stamp,state,pr,error,game,title,author,kind,input,cached,output,usd,model,effort,stage,run,resumes
    FROM jobs LEFT JOIN charges USING(id) LEFT JOIN ai_runs USING(id) LEFT JOIN build_steps USING(id) ORDER BY stamp DESC`).all()
  const {results:prompts}=await db.prepare(`SELECT p.*,j.state,j.pr,j.error,b.stage,b.run,b.resumes,s.expires AS savedUntil FROM prompt_log p
    LEFT JOIN jobs j USING(id) LEFT JOIN build_steps b USING(id) LEFT JOIN saved_edits s ON s.id=p.id AND s.expires>unixepoch() ORDER BY p.stamp DESC,p.rowid DESC`).all()
  return reply({...await overview(db),prompts,ai:await preferences(db),models,efforts,rows:results.map(guidance),devices:devices.total,paused:!!settings.paused,budget:settings.budget})
}
