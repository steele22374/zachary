import { fingerprint } from './device.mjs'
import { activeReaders } from './household.mjs'
import { nickname } from './nickname.mjs'
import { seen } from './activity.mjs'

const invalid='Use a nickname and a four-digit family PIN.'
const conflict='Choose a different family name. This name is already in use.'
const expired='This invitation was used, expired or canceled. Ask for a new one.'
const random=()=>crypto.randomUUID().replaceAll('-','')

export async function memberTables(db){
  await db.exec('CREATE TABLE IF NOT EXISTS family_accounts (owner TEXT PRIMARY KEY,login TEXT UNIQUE,name TEXT,proof TEXT,registration TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS family_sessions (digest TEXT PRIMARY KEY,owner TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS family_limits (bucket TEXT PRIMARY KEY,tries INTEGER,until INTEGER)')
}

// Every login gets its own random browser credential. Photo and race ownership
// stay on the original reader, whose access is checked on every request.
export async function reader(db,digest){
  const session=await db.prepare('SELECT owner FROM family_sessions WHERE digest=?').bind(digest).first()
  return session?.owner??digest
}

async function allowed(env,bucket,limit,seconds){
  const key=await fingerprint(env.PARENT_KEY,'family-limit:'+bucket)
  return env.DB.prepare(`INSERT INTO family_limits VALUES (?,1,unixepoch()+?)
    ON CONFLICT(bucket) DO UPDATE SET tries=tries+1 WHERE tries<? RETURNING tries`).bind(key,seconds,limit).first()
}

export async function account(request,env,{action,code,label,pin},owner,member,send){
  const db=env.DB
  const name=nickname(label)
  if(!name||typeof pin!=='string'||!/^\d{4}$/.test(pin))return send({error:invalid},400)
  const login=name.normalize('NFKC').toLowerCase().replace(/\s+/g,' ')
  const proofFor=id=>fingerprint(env.PARENT_KEY,'family-pin:'+id+':'+pin)
  if(action==='login'){
    await db.prepare('DELETE FROM family_limits WHERE until<=unixepoch()').run()
    if(!await allowed(env,'ip:'+request.headers.get('CF-Connecting-IP'),25,900)||
       !await allowed(env,'name:'+login,5,900)||
       !await allowed(env,'day:'+login,15,86400))
      return send({error:'Too many tries. Take a break and try again later.'},429)
    const row=await db.prepare(`SELECT a.owner,a.name,a.proof FROM family_accounts a
      JOIN (${activeReaders}) r ON r.owner=a.owner WHERE a.login=?`).bind(login).first()
    const proof=await proofFor(row?.owner??'missing')
    if(!row||row.proof!==proof)return send({error:'Check your family name and PIN or ask for a new invite.'},403)
    const secret=random()+random()
    const digest=await fingerprint(env.PARENT_KEY,'album:'+secret)
    await db.prepare('INSERT INTO family_sessions VALUES (?,?)').bind(digest,row.owner).run()
    for(const key of ['name:'+login,'day:'+login]){
      await db.prepare('DELETE FROM family_limits WHERE bucket=?').bind(await fingerprint(env.PARENT_KEY,'family-limit:'+key)).run()
    }
    await seen(db,row.owner,row.name)
    return send({connected:true,secret,name:row.name})
  }
  const proof=await proofFor(owner)
  const registration=random()
  if(action==='enroll'){
    if(!member)return send({error:'Open a family invitation to join first.'},401)
    const saved=await db.prepare('INSERT OR IGNORE INTO family_accounts VALUES (?,?,?,?,?) RETURNING owner')
      .bind(owner,login,name,proof,registration).first()
    if(!saved)return send({error:conflict},409)
  }else{
    if(typeof code!=='string'||!/^[a-f0-9]{32}$/.test(code))return send({error:expired},410)
    const direct=await fingerprint(env.PARENT_KEY,'parent-invite:'+code)
    const book=await fingerprint(env.PARENT_KEY,'book-link:'+code)
    const source=`SELECT 'parent' AS device,alias FROM parent_invites WHERE digest=? AND expires>unixepoch()
      UNION ALL SELECT b.device,NULL FROM book_links b JOIN (${activeReaders}) r
      ON r.owner=b.issuer AND r.device=b.device WHERE b.digest=? AND b.expires>unixepoch()`
    // Bind all changes to this attempt. Duplicate names leave the invitation
    // usable, and simultaneous scans cannot redeem it twice.
    const created='EXISTS (SELECT 1 FROM family_accounts WHERE owner=? AND registration=?)'
    const [valid,insert]=await db.batch([
      db.prepare(source).bind(direct,book),
      db.prepare(`INSERT OR IGNORE INTO family_accounts SELECT ?,?,?,?,? FROM (${source}) RETURNING owner`)
        .bind(owner,login,name,proof,registration,direct,book),
      db.prepare(`INSERT OR REPLACE INTO readers SELECT ?,device FROM (${source}) WHERE ${created}`)
        .bind(owner,direct,book,owner,registration),
      db.prepare(`INSERT OR REPLACE INTO family_labels SELECT ?,?,alias FROM parent_invites WHERE digest=? AND ${created}`)
        .bind(owner,crypto.randomUUID(),direct,owner,registration),
      db.prepare(`DELETE FROM parent_invites WHERE digest=? AND ${created}`).bind(direct,owner,registration),
      db.prepare(`DELETE FROM book_links WHERE digest=? AND ${created}`).bind(book,owner,registration)
    ])
    if(!valid.results.length)return send({error:expired},410)
    if(!insert.results.length)return send({error:conflict},409)
  }
  await seen(db,owner,name)
  return send({connected:true,name})
}
