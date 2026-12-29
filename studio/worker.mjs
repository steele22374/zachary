export { Town } from './town.mjs'
import { townRoute } from './town.mjs'
import { syncPages } from './publish.mjs'
import { rooms } from './rooms.mjs'
import { blockedReason, canStart, canSubmit, inLine, order, place, running } from './queue.mjs'
import { chooser } from './google.mjs'
import { describe, diagnosticTables } from './diagnostics.mjs'
import { concern, logPrompt, sender, warning } from './audit.mjs'
import { activity } from './activity.mjs'
import { match } from './match.mjs'
import { family } from './family.mjs'
import { guidance, ledger, parent, preferences, limitError } from './parents.mjs'
import { dashboard } from './dashboard.mjs'
import { authorize } from './device.mjs'
import { build, check, validate, github } from './agent.mjs'
import { page } from './page.mjs'

const schema = `CREATE TABLE IF NOT EXISTS jobs (
 id TEXT PRIMARY KEY, stamp INTEGER DEFAULT (unixepoch()), state TEXT DEFAULT 'Queued',
 payload TEXT, pr INTEGER, sha TEXT, base TEXT, error TEXT
)`

export async function enqueue(db, draft, id, who={source:'Studio'}) {
  await db.exec(schema.replace(/\n/g,' '))
  await ledger(db)
  const clean=validate(draft)
  const flag=concern(clean.title+' '+clean.idea)
  if(!await logPrompt(db,id,clean,who,flag))return null
  if(flag)return {id,flagged:true}
  // Capture the parent choice at submission, ignoring any client-supplied settings.
  clean.ai=(await preferences(db))[clean.game?'edit':'create']
  // One atomic statement prevents simultaneous submissions bypassing quotas.
  const queued=await db.prepare(`INSERT INTO jobs(id,payload) SELECT ?,?
    WHERE ${canSubmit}
    ON CONFLICT(id) DO NOTHING RETURNING id`).bind(id,JSON.stringify(clean)).first()
  if (queued) {
    const game=clean.game||'game-'+id.slice(0,12)
    await db.prepare('INSERT INTO charges(id,game,title,author,kind) VALUES (?,?,?,?,?)')
      .bind(id,game,clean.title,clean.author,clean.game?'Edit':'New').run()
  }
  return queued
}

export async function processNext(env) {
  const db=env.DB
  await db.exec(schema.replace(/\n/g,' '))
  await diagnosticTables(db)
  await db.prepare('DELETE FROM saved_edits WHERE expires<=unixepoch()').run()
  const job=await db.prepare(`SELECT jobs.*,stage,restarted FROM jobs LEFT JOIN build_steps USING(id) WHERE ${inLine} ORDER BY ${order} LIMIT 1`).first()
  if (!job) return
  let next
  try {
    if(job.state==='Queued'||job.state==='Resuming'){
      job.reuse=job.state==='Resuming'
      // A parent may have opened, edited or reordered this request since the
      // SELECT. Only claim the exact payload we read, while still first.
      const claim=await db.prepare(`UPDATE jobs SET state='Building',payload=NULL
        WHERE id=? AND state=? AND payload IS ? AND ${canStart}
        AND NOT EXISTS (SELECT 1 FROM jobs WHERE ${running})
        AND id=(SELECT id FROM jobs WHERE ${inLine} ORDER BY ${order} LIMIT 1)
        RETURNING id`).bind(job.id,job.state,job.payload).first()
      if(!claim)return
      job.state='Building'
      job.stage=job.reuse?'Load saved changes':'Prepare request'
      await db.prepare(`INSERT INTO build_steps(id,stage,updated,restarted,resumes)
        VALUES (?,?,unixepoch(),unixepoch(),?) ON CONFLICT(id) DO UPDATE SET
        stage=excluded.stage,updated=unixepoch(),run=NULL,restarted=unixepoch(),resumes=resumes+excluded.resumes`)
        .bind(job.id,job.stage,Number(job.reuse)).run()
      next=await build(env,job)
      if(next.pr)await db.prepare('DELETE FROM saved_edits WHERE id=?').bind(job.id).run()
    } else if(Date.now()/1000-(job.restarted||job.stamp)>1800){
      next={state:'Timed out',error:'Timed out during '+(job.stage||job.state)}
    } else if (job.state!=='Building'){
      job.stage=job.state==='Testing'?'Run GitHub checks':'Deploy GitHub Pages'
      next=await check(env,job)
    }
  } catch (e) {
    const limited=e.message?.startsWith('OpenAI 429')&&limitError({code:e.message.split(' ')[2]})===e.message
    next={state:'Needs attention', error:limited||/^OpenAI \d{3}$/.test(e.message)?e.message:describe(e,job.stage||job.state)}
  }
  if (!next) return
  if(next.state==='Flagged')await db.prepare("UPDATE prompt_log SET flag='AI safety review' WHERE id=?").bind(job.id).run()
  await db.prepare('UPDATE jobs SET state=?,payload=NULL,pr=?,sha=?,base=?,error=? WHERE id=? AND state=?')
    .bind(next.state,next.pr??job.pr,next.sha??job.sha,next.base??job.base,next.error??null,job.id,job.state).run()
}

const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
export default {
  scheduled(event,env,ctx) {
    ctx.waitUntil(processNext(env))
    if(Math.floor(event.scheduledTime/60000)%5===0)ctx.waitUntil(syncPages(env))
  },
  async fetch(request,env) {
    const url=new URL(request.url)
    if(url.pathname==='/town')return townRoute(request,env)
    // A notification can only reconcile the tested mirror. Never take a branch,
    // hook URL or deployment payload from the caller.
    const release = /^\/publish\/([a-f0-9]{40})$/.exec(url.pathname)
    if (request.method === 'POST' && release) {
      try {
        const live = await syncPages(env, release[1])
        return Response.json({live}, {status: live ? 200 : 202})
      } catch {
        return Response.json({live:false}, {status:503})
      }
    }
    const reply=(body,status=200,extra={})=>Response.json(body,{status,headers:{...headers,...extra}})
    if (request.method==='GET' && url.pathname==='/parent/google') return chooser(headers)
    if (request.method==='GET' && ['/','/parent','/parent/','/parents'].includes(url.pathname)) return new Response(url.pathname==='/'?page:dashboard,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
    if (url.pathname==='/rooms' && env.DB && env.PARENT_KEY) return rooms(request,env,reply)
    if (url.pathname==='/pvr' && env.DB && env.PARENT_KEY) return match(request,env,reply)
    if (!env.DB || !env.OPENAI_API_KEY || !env.GITHUB_TOKEN || !(env.PARENT_KEY?.length>=12)) return reply({error:'Setup incomplete'},503)
    if (url.pathname==='/activity') return activity(request,env,reply)
    if (url.pathname==='/albums') return family(request,env,reply)
    if (request.method!=='POST' || request.headers.get('Origin')!==url.origin ||
        request.headers.get('Content-Type')!=='application/json' ||
        !(Number(request.headers.get('Content-Length'))>0 && Number(request.headers.get('Content-Length'))<=10000)) return reply({},403)
    try {
      const data=await request.json()
      if (url.pathname.startsWith('/parent-')) {
        await env.DB.exec(schema.replace(/\n/g,' '))
        return await parent(request,env,url.pathname,data,reply,enqueue,github)
      }
      const {key,draft,id}=data
      if (['/album-pass','/session','/forget','/trust','/build'].includes(url.pathname)) {
        const response=await authorize(request,env,url.pathname,key,reply,data.label)
        if (response) return response
      }
      if (!/^[0-9a-f]{32}$/.test(id)) return reply({},400)
      if (url.pathname==='/status') {
        await ledger(env.DB)
        const audit=await env.DB.prepare('SELECT flag,decision FROM prompt_log WHERE id=?').bind(id).first()
        if(audit?.flag)return reply(audit.decision&&audit.decision!=='Reviewing'?{state:audit.decision}:{state:'Flagged',message:warning})
        const job=await env.DB.prepare('SELECT state,pr,error,kind,stage,run FROM jobs LEFT JOIN charges USING(id) LEFT JOIN build_steps USING(id) WHERE id=?').bind(id).first()
        if(!job)return reply({},404)
        if(job.state==='Canceled')return reply({state:'Canceled',message:'A parent canceled this request.'})
        if(job.state==='Queued'||job.state==='Resuming'){
          const position=await place(env.DB,id)
          return reply({state:job.state,kind:job.kind,...position})
        }
        return reply(guidance(job))
      }
      if (url.pathname!=='/build') return reply({},404)
      const queued=await enqueue(env.DB,draft,id,await sender(request,env,data.label))
      if(queued?.flagged)return reply({state:'Flagged',message:warning},202)
      if(queued)return reply({state:'Queued',...await place(env.DB,id)},202)
      return reply({error:await blockedReason(env.DB)},429)
    } catch { return reply({error:'Check the game name and idea, then try again.'},400) }
  }
}
