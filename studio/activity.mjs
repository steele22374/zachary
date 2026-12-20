import { fingerprint } from './device.mjs'
import { nickname } from './nickname.mjs'

const hub='https://steele22374.github.io'
const original=['game-one','restaurant','feed-the-animals','easter-eggs','frosty','dream-house']

const profiles='CREATE TABLE IF NOT EXISTS profiles (identity TEXT PRIMARY KEY,label TEXT,seen INTEGER)'
async function schema(db){
  await db.exec('CREATE TABLE IF NOT EXISTS opens (day TEXT,game TEXT,n INTEGER,latest INTEGER,PRIMARY KEY(day,game))')
}

export async function seen(db,identity,label){
  await db.exec(profiles)
  await db.prepare(`INSERT INTO profiles VALUES (?,?,unixepoch()) ON CONFLICT(identity)
    DO UPDATE SET label=coalesce(excluded.label,label),seen=unixepoch()`)
    .bind(identity,label===undefined?null:nickname(label)).run()
}

export async function activity(request,env,reply){
  if(request.headers.get('Origin')!==hub)return reply({},403)
  const headers={'Access-Control-Allow-Origin':hub,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'}
  const send=status=>reply({},status,headers)
  if(request.method==='OPTIONS')return send(200)
  const size=Number(request.headers.get('Content-Length'))
  if(request.method!=='POST'||request.headers.get('Content-Type')!=='application/json'||!(size>0&&size<=512))return send(400)
  try{
    const {game,secret,label}=await request.json()
    const db=env.DB
    if(game!==undefined&&!original.includes(game)){
      if(typeof game!=='string'||!/^game-[a-f0-9]{12}$/.test(game)||
        !await db.prepare("SELECT 1 FROM charges WHERE game=? AND kind='New'").bind(game).first())return send(400)
    }
    if(!game&&!secret)return send(400)
    const source=await fingerprint(env.PARENT_KEY,'opens:'+request.headers.get('CF-Connecting-IP'))
    await db.exec('CREATE TABLE IF NOT EXISTS attempts (source TEXT PRIMARY KEY, tries INTEGER, until INTEGER)')
    await db.prepare('DELETE FROM attempts WHERE until<=unixepoch()').run()
    if(!await db.prepare(`INSERT INTO attempts VALUES (?,1,unixepoch()+60)
      ON CONFLICT(source) DO UPDATE SET tries=tries+1 WHERE tries<90 RETURNING tries`).bind(source).first())return send(429)
    if(game){
      await schema(db)
      await db.prepare(`INSERT INTO opens VALUES(date('now'),?,1,unixepoch())
        ON CONFLICT(day,game) DO UPDATE SET n=n+1,latest=unixepoch()`).bind(game).run()
    }
    // No persistent identifier for visitors outside the family books.
    if(typeof secret==='string'&&/^[a-f0-9]{64}$/.test(secret)){
      const owner=await fingerprint(env.PARENT_KEY,'album:'+secret)
      if(await db.prepare('SELECT 1 FROM readers JOIN devices ON hash=device WHERE owner=? AND expires>unixepoch()').bind(owner).first()){
        await seen(db,owner,label)
      }
    }
    return send(200)
  }catch{return send(400)}
}

// Only called after the parent PIN check. Never return access tokens or hashes.
export async function overview(db){
  await db.exec(profiles)
  await schema(db)
  await db.exec('CREATE TABLE IF NOT EXISTS readers (owner TEXT PRIMARY KEY,device TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS gallery (id TEXT PRIMARY KEY,game TEXT,owner TEXT,signature TEXT,author TEXT,picture TEXT,UNIQUE(game,owner,signature))')
  await db.prepare('DELETE FROM profiles WHERE identity NOT IN (SELECT hash FROM devices WHERE expires>unixepoch() UNION SELECT owner FROM readers JOIN devices ON hash=device WHERE expires>unixepoch())').run()
  const all=async sql=>(await db.prepare(sql).all()).results
  const members=await all(`SELECT coalesce(p.label,(SELECT author FROM gallery WHERE owner=r.owner ORDER BY rowid DESC LIMIT 1)) AS label,
    p.seen,d.expires,(SELECT count(*) FROM gallery WHERE owner=r.owner) AS pictures
    FROM readers r JOIN devices d ON d.hash=r.device LEFT JOIN profiles p ON p.identity=r.owner
    WHERE d.expires>unixepoch() ORDER BY p.seen DESC,r.rowid`)
  const trusted=await all(`SELECT label,seen,expires,(SELECT count(*) FROM readers WHERE device=hash) AS linked
    FROM devices LEFT JOIN profiles ON identity=hash WHERE expires>unixepoch() ORDER BY expires DESC`)
  const opens=await all(`SELECT day,game,n,latest FROM opens ORDER BY day DESC`)
  const catalog=await all("SELECT DISTINCT game,title FROM charges WHERE kind='New' AND title<>''")
  return {members,trusted,opens,catalog}
}
