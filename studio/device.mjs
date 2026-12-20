import { seen } from './activity.mjs'
import { invitation } from './family.mjs'
const name = '__Host-studio'
const lifetime = 90 * 86400
const encoder = new TextEncoder()

// Store only a keyed fingerprint. Changing the parent password invalidates old devices.
export async function fingerprint(secret, value) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const result = await crypto.subtle.sign('HMAC',key,encoder.encode(value))
  return btoa(String.fromCharCode(...new Uint8Array(result)))
}

function cookie(token) {
  return { 'Set-Cookie':name+'='+token+'; Max-Age='+(token?lifetime:0)+'; Path=/; Secure; HttpOnly; SameSite=Strict' }
}

export async function authorize(request, env, route, key, reply, label) {
  const db=env.DB
  const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-studio=([a-f0-9]{64})(?:;|$)/)?.[1]
  const hash=token && await fingerprint(env.PARENT_KEY,token)
  if (hash || route==='/trust') {
    await db.exec('CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)')
  }
  if (route==='/forget') {
    if (hash) await db.prepare('DELETE FROM devices WHERE hash=?').bind(hash).run()
    return reply({trusted:false},200,cookie(''))
  }
  const trusted=!!hash && !!await db.prepare('SELECT 1 FROM devices WHERE hash=? AND expires>unixepoch()').bind(hash).first()
  if (trusted && ['/session','/build','/album-pass'].includes(route)) await seen(db,hash,route==='/session'?undefined:label)
  if (route==='/album-pass') return trusted ? invitation(env,hash,reply) : reply({error:'Trust this browser first.'},403)
  if (route==='/session') return reply({trusted})
  if (route==='/build' && trusted) return null
  if (!key || typeof key!=='string') return reply({error:'Enter the parent password.'},403)
  const source=await fingerprint(env.PARENT_KEY,'ip:'+request.headers.get('CF-Connecting-IP'))
  await db.exec('CREATE TABLE IF NOT EXISTS attempts (source TEXT PRIMARY KEY, tries INTEGER, until INTEGER)')
  await db.prepare('DELETE FROM attempts WHERE until<=unixepoch()').run()
  const attempt=await db.prepare(`INSERT INTO attempts VALUES (?,1,unixepoch()+600)
    ON CONFLICT(source) DO UPDATE SET tries=tries+1 WHERE tries<5 RETURNING tries`).bind(source).first()
  if (!attempt) return reply({error:'Too many tries. Wait 10 minutes.'},429)
  if (key!==env.PARENT_KEY) return reply({error:'Check the parent password.'},403)
  await db.prepare('DELETE FROM attempts WHERE source=?').bind(source).run()
  if (route==='/build' || route==='/parent-setup') return null
  const fresh=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
  await db.prepare('DELETE FROM devices WHERE expires<=unixepoch() OR hash=?').bind(hash||'').run()
  await db.prepare('INSERT INTO devices VALUES (?,unixepoch()+?)').bind(await fingerprint(env.PARENT_KEY,fresh),lifetime).run()
  await seen(db,await fingerprint(env.PARENT_KEY,fresh),label)
  return reply({trusted:true},200,cookie(fresh))
}
