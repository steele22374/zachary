import { fingerprint } from './device.mjs'
import { nickname } from './nickname.mjs'

// A direct invitation grants only picture-book access. The sentinel cannot
// match a Studio fingerprint. Existing registrations keep their original expiry.
export const activeReaders=`SELECT r.owner,r.device,d.expires FROM readers r
  LEFT JOIN devices d ON d.hash=r.device WHERE r.device='parent' OR d.expires>unixepoch()`

export async function familyTables(db){
  await db.exec('CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)')
  await db.exec('CREATE TABLE IF NOT EXISTS invitations (code TEXT PRIMARY KEY,device TEXT,expires INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS book_links (digest TEXT PRIMARY KEY,issuer TEXT UNIQUE,device TEXT,expires INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS readers (owner TEXT PRIMARY KEY,device TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS gallery (id TEXT PRIMARY KEY,game TEXT,owner TEXT,signature TEXT,author TEXT,picture TEXT,UNIQUE(game,owner,signature))')
  await db.exec('CREATE TABLE IF NOT EXISTS family_labels (identity TEXT PRIMARY KEY,ref TEXT UNIQUE,alias TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS parent_invites (ref TEXT PRIMARY KEY,digest TEXT UNIQUE,alias TEXT,expires INTEGER)')
}

export async function acceptDirect(env,code,owner){
  const db=env.DB
  const link=await db.prepare('DELETE FROM parent_invites WHERE digest=? AND expires>unixepoch() RETURNING alias')
    .bind(await fingerprint(env.PARENT_KEY,'parent-invite:'+code)).first()
  if(!link)return false
  await db.prepare("INSERT OR REPLACE INTO readers VALUES (?,'parent')").bind(owner).run()
  await db.prepare('INSERT OR REPLACE INTO family_labels VALUES (?,?,?)').bind(owner,crypto.randomUUID(),link.alias).run()
  return true
}

const activeLinks=`SELECT b.* FROM book_links b JOIN (${activeReaders}) a
  ON a.owner=b.issuer AND a.device=b.device WHERE b.expires>unixepoch()`

export async function roster(db){
  await familyTables(db)
  await db.exec('CREATE TABLE IF NOT EXISTS profiles (identity TEXT PRIMARY KEY,label TEXT,seen INTEGER)')
  const active=`SELECT hash FROM devices WHERE expires>unixepoch() UNION SELECT owner FROM (${activeReaders})`
  await db.prepare(`DELETE FROM profiles WHERE identity NOT IN (${active})`).run()
  // Expose only random management references, never device or link digests.
  const targets=active+' UNION SELECT digest FROM ('+activeLinks+')'
  await db.prepare(`DELETE FROM family_labels WHERE identity NOT IN (${targets})`).run()
  await db.prepare(`INSERT OR IGNORE INTO family_labels(identity,ref) SELECT hash,lower(hex(randomblob(16))) FROM (${targets})`).run()
  const all=async sql=>(await db.prepare(sql).all()).results
  const members=await all(`SELECT l.ref,l.alias,coalesce(nullif(p.label,''),(SELECT author FROM gallery WHERE owner=r.owner ORDER BY rowid DESC LIMIT 1)) AS label,
    p.seen,r.expires,(SELECT count(*) FROM gallery WHERE owner=r.owner) AS pictures,
    coalesce(b.alias,bp.label) AS builder FROM (${activeReaders}) r
    JOIN family_labels l ON l.identity=r.owner LEFT JOIN profiles p ON p.identity=r.owner
    LEFT JOIN family_labels b ON b.identity=r.device LEFT JOIN profiles bp ON bp.identity=r.device
    ORDER BY p.seen DESC,l.ref`)
  const trusted=await all(`SELECT l.ref,l.alias,p.label,p.seen,d.expires,(SELECT count(*) FROM readers WHERE device=d.hash) AS linked
    FROM devices d JOIN family_labels l ON l.identity=d.hash LEFT JOIN profiles p ON p.identity=d.hash
    WHERE d.expires>unixepoch() ORDER BY d.expires DESC`)
  const pending=await all(`SELECT ref,alias,expires,'parent' AS source FROM parent_invites WHERE expires>unixepoch()
    UNION ALL SELECT l.ref,coalesce(i.alias,p.label),b.expires,'book' FROM (${activeLinks}) b
    JOIN family_labels l ON l.identity=b.digest LEFT JOIN family_labels i ON i.identity=b.issuer
    LEFT JOIN profiles p ON p.identity=b.issuer ORDER BY expires`)
  return {members,trusted,pending}
}

export async function manageFamily(env,data,reply){
  const db=env.DB
  const {action,target}=data
  if(action==='family-list'){
    const list=await roster(db)
    return reply({...list,devices:list.trusted.length})
  }
  await familyTables(db)
  const alias=nickname(data.label)
  if(['family-invite','family-name'].includes(action)&&data.label!==''&&!alias)
    return reply({error:'Use a nickname of up to 20 characters, starting with a letter or number.'},400)
  if(action==='family-invite'){
    const pass=crypto.randomUUID().replaceAll('-',''),ref=crypto.randomUUID()
    await db.prepare('DELETE FROM parent_invites WHERE expires<=unixepoch()').run()
    const {expires}=await db.prepare('INSERT INTO parent_invites VALUES (?,?,?,unixepoch()+86400) RETURNING expires')
      .bind(ref,await fingerprint(env.PARENT_KEY,'parent-invite:'+pass),alias||null).first()
    return reply({pass,ref,expires})
  }
  if(typeof target!=='string'||!target)return reply({error:'Select a browser or invitation.'},400)
  const ref='(SELECT identity FROM family_labels WHERE ref=?)'
  let changed
  if(action==='family-cancel'){
    changed=await db.prepare('DELETE FROM parent_invites WHERE ref=? RETURNING ref').bind(target).first()
      ||await db.prepare('DELETE FROM book_links WHERE digest='+ref+' RETURNING issuer').bind(target).first()
  }else if(action==='family-name'){
    changed=await db.prepare('UPDATE family_labels SET alias=? WHERE ref=? RETURNING ref').bind(alias||null,target).first()
  }else if(action==='family-remove'){
    changed=await db.prepare('DELETE FROM readers WHERE owner='+ref+' RETURNING owner').bind(target).first()
    if(changed)await db.prepare('DELETE FROM book_links WHERE issuer=?').bind(changed.owner).run()
  }else if(action==='family-forget'){
    changed=await db.prepare('DELETE FROM devices WHERE hash='+ref+' RETURNING hash').bind(target).first()
  }
  return changed?reply({saved:true}):reply({error:'This entry has changed. Refresh your family list.'},409)
}
