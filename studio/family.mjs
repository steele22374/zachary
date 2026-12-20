import { seen } from './activity.mjs'
import { nickname } from './nickname.mjs'
import { fingerprint } from './device.mjs'

const hub='https://steele22374.github.io'
const games=['dream-house','frosty']
const random=()=>crypto.randomUUID().replaceAll('-','')
function check(ok) { if(!ok) throw Error('Invalid picture') }
function index(n,max){check(Number.isInteger(n)&&n>=0&&n<max);return n}
function color(c){check(typeof c==='string' && /^#[a-f0-9]{6}$/i.test(c));return c}
function room(r){
  check(typeof r.name==='string' && r.name.length<=32 && Array.isArray(r.items) && r.items.length<=500)
  return {name:r.name,wall:index(r.wall,12),floor:index(r.floor,12),pattern:index(r.pattern,6),
    items:r.items.map(({kind,x,y,size,color,flip})=>{
      check(typeof kind==='string' && /^[A-Za-z ]{1,24}$/.test(kind) && typeof flip==='boolean')
      return {kind,x:index(x,301),y:index(y,201),size:index(size,201),color:index(color,12),flip}
    })}
}

// Whitelist the fields needed for display. Never store an editable copy of a hidden room.
export function clean(game,p){
  const taken=p.taken
  check(Number.isSafeInteger(taken) && taken>0 && taken<8640000000000000)
  if(game==='frosty'){
    check(Array.isArray(p.radii)&&p.radii.length===3&&p.radii.every(n=>Number.isFinite(n)&&n>=19&&n<=65))
    const outfit={},tints={}
    for(const k of ['Hats','Eyes','Nose','Smile','Scarf','Buttons','Arms']){
      outfit[k]=index(p.outfit[k],6)
      if(p.tints?.[k]!=null)tints[k]=color(p.tints[k])
    }
    return {taken,radii:p.radii,outfit,tints,color:p.color===undefined?undefined:color(p.color)}
  }
  const h=p.house
  const yard=index(h.yard,3)
  if(p.room){
    const [x,y]=p.room
    return {taken,room:[0,0],house:{yard,columns:[[room(h.columns[index(x,3)][index(y,4)])],[],[]],
      outside:false,roof:0,siding:0,door:0,roofStyle:0,windows:0}}
  }
  check(typeof h.outside==='boolean'&&Array.isArray(h.columns)&&h.columns.length===3&&h.columns.some(c=>c.length))
  const columns=h.columns.map(c=>{
    check(Array.isArray(c)&&c.length<=4)
    return c.map(r=>h.outside?{name:'Empty room',wall:0,floor:0,pattern:0,items:[]}:room(r))
  })
  return {taken,house:{yard,columns,outside:h.outside,siding:index(h.siding,12),roof:index(h.roof,12),
    door:index(h.door,12),roofStyle:index(h.roofStyle,3),windows:index(h.windows,3)}}
}

async function tables(db){
  await db.exec('CREATE TABLE IF NOT EXISTS invitations (code TEXT PRIMARY KEY,device TEXT,expires INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS book_links (digest TEXT PRIMARY KEY,issuer TEXT UNIQUE,device TEXT,expires INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS readers (owner TEXT PRIMARY KEY,device TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS gallery (id TEXT PRIMARY KEY,game TEXT,owner TEXT,signature TEXT,author TEXT,picture TEXT,UNIQUE(game,owner,signature))')
}

// Only a browser already trusted on the Studio origin can mint a short-lived album pass.
export async function invitation(env,device,reply){
  const db=env.DB
  await tables(db)
  const code=random().slice(0,12)
  await db.prepare('DELETE FROM invitations WHERE expires<=unixepoch() OR device=?').bind(device).run()
  await db.prepare('INSERT INTO invitations VALUES (?,?,unixepoch()+300)').bind(await fingerprint(env.PARENT_KEY,'invite:'+code),device).run()
  return reply({code})
}

export async function family(request,env,reply){
  if(request.headers.get('Origin')!==hub) return reply({},403)
  const cors={'Access-Control-Allow-Origin':hub,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'}
  if(request.method==='OPTIONS') return reply({},200,cors)
  const send=(data,status=200)=>reply(data,status,cors)
  if(request.method!=='POST'||request.headers.get('Content-Type')!=='application/json'||
      !(Number(request.headers.get('Content-Length'))<=96000 && Number(request.headers.get('Content-Length'))>0))return send({error:'Picture too large or missing.'},400)
  try{
    const db=env.DB
    const {secret,code,game,action,photo,author,id,before,label}=await request.json()
    check(typeof secret==='string'&&/^[0-9a-f]{64}$/.test(secret)&&games.includes(game))
    const owner=await fingerprint(env.PARENT_KEY,'album:'+secret)
    await tables(db)
    if(action==='connect'){
      check(typeof code==='string'&&/^[0-9a-f]{12}$/.test(code))
      const link=await db.prepare('DELETE FROM invitations WHERE code=? AND expires>unixepoch() RETURNING device')
        .bind(await fingerprint(env.PARENT_KEY,'invite:'+code)).first()
      if(!link)return send({error:'Get a fresh code from Game Studio.'},403)
      await db.prepare('INSERT OR REPLACE INTO readers VALUES (?,?)').bind(owner,link.device).run()
    }
    const member=await db.prepare('SELECT device,expires FROM readers JOIN devices ON device=hash WHERE owner=? AND expires>unixepoch()').bind(owner).first()
    if(member)await seen(db,owner,label)
    if(action==='accept'){
      check(typeof code==='string'&&/^[0-9a-f]{32}$/.test(code))
      if(member)return send({connected:true,already:true})
      // Only the first explicit acceptance wins. The existing Studio trust is
      // checked again, but no Studio cookie or build capability is issued.
      const link=await db.prepare(`DELETE FROM book_links WHERE digest=? AND expires>unixepoch()
        AND EXISTS (SELECT 1 FROM devices JOIN readers ON readers.device=devices.hash
          WHERE devices.hash=book_links.device AND readers.owner=book_links.issuer AND devices.expires>unixepoch())
        RETURNING device`).bind(await fingerprint(env.PARENT_KEY,'book-link:'+code)).first()
      if(!link)return send({error:'This link was used, expired or canceled. Ask for a new one.'},410)
      await db.prepare('INSERT OR REPLACE INTO readers VALUES (?,?)').bind(owner,link.device).run()
      await seen(db,owner,label)
      return send({connected:true})
    }
    if(!member)return send({error:'Connect this browser to the family book.'},401)
    if(action==='connect')return send({connected:true})
    if(action==='invite'){
      const pass=random()
      const expires=Math.min(member.expires,Math.floor(Date.now()/1000)+86400)
      await db.prepare('DELETE FROM book_links WHERE expires<=unixepoch()').run()
      await db.prepare('INSERT OR REPLACE INTO book_links VALUES (?,?,?,?)')
        .bind(await fingerprint(env.PARENT_KEY,'book-link:'+pass),owner,member.device,expires).run()
      return send({pass,expires})
    }
    if(action==='cancelInvite'){
      await db.prepare('DELETE FROM book_links WHERE issuer=?').bind(owner).run()
      return send({canceled:true})
    }
    if(action==='share'){
      check(nickname(author))
      const snapshot=clean(game,photo)
      const signature=await fingerprint(env.PARENT_KEY,JSON.stringify({...snapshot,taken:0}))
      const insert=await db.prepare('INSERT OR IGNORE INTO gallery VALUES (?,?,?,?,?,?) RETURNING id')
        .bind(random(),game,owner,signature,nickname(author),JSON.stringify(snapshot)).first()
      return send({added:!!insert})
    }
    if(action==='remove'){
      const removed=await db.prepare('DELETE FROM gallery WHERE owner=? AND game=? AND id=? RETURNING id').bind(owner,game,id).first()
      return removed?send({removed:true}):send({error:'Only the sharing browser can remove this picture.'},403)
    }
    check(action==='list' && (!before || Number.isSafeInteger(before)))
    const {results}=await db.prepare('SELECT rowid AS cursor,id,author,picture,owner=? AS mine FROM gallery WHERE game=? AND rowid<? ORDER BY rowid DESC LIMIT 7')
      .bind(owner,game,before||Number.MAX_SAFE_INTEGER).all()
    return send({more:results.length>6,entries:results.slice(0,6).map(({picture,...r})=>({...r,photo:JSON.parse(picture)}))})
  }catch{return send({error:'Could not open this picture. Try again.'},400)}
}
