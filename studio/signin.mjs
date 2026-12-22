import { createRemoteJWKSet, jwtVerify } from 'jose'
import { authorize, fingerprint } from './device.mjs'

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const random=()=>crypto.randomUUID().replaceAll('-','')
const cookie=(name,value,age)=>({'Set-Cookie':'__Host-'+name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age})

async function digest(request,env,name){
  const token=request.headers.get('Cookie')?.split(/;\s*/).find(c=>c.startsWith('__Host-'+name+'='))?.split('=')[1]
  return token ? fingerprint(env.PARENT_KEY,name+':'+token) : ''
}

async function checkPin(db,env,settings,pin,reply){
  if(!settings||typeof pin!=='string'||!/^\d{6}$/.test(pin))return reply({error:'Check the six-digit PIN.'},403)
  await db.exec('CREATE TABLE IF NOT EXISTS attempts (source TEXT PRIMARY KEY, tries INTEGER, until INTEGER)')
  const allowed=await db.prepare(`INSERT INTO attempts VALUES ('dashboard',1,unixepoch()+900)
    ON CONFLICT(source) DO UPDATE SET tries=CASE WHEN until<=unixepoch() THEN 1 ELSE tries+1 END,
    until=CASE WHEN until<=unixepoch() THEN unixepoch()+900 ELSE until END
    WHERE tries<5 OR until<=unixepoch() RETURNING tries`).first()
  if(!allowed)return reply({error:'Too many tries. Wait 15 minutes or reset the PIN with the parent key.'},429)
  if(settings.verifier!==await fingerprint(env.PARENT_KEY,'parent-pin:'+pin))return reply({error:'Check the six-digit PIN.'},403)
  await db.prepare("DELETE FROM attempts WHERE source='dashboard'").run()
}

async function login(env,epoch,remember,reply){
  const db=env.DB, token=random()+random(), age=remember?30*86400:300
  await db.prepare('DELETE FROM parent_sessions WHERE expires<=unixepoch() OR epoch<>?').bind(epoch).run()
  await db.prepare('INSERT INTO parent_sessions VALUES(?,?,unixepoch()+?,?)')
    .bind(await fingerprint(env.PARENT_KEY,'parent:'+token),epoch,age,Number(remember)).run()
  return reply({signedIn:true},200,cookie('parent',token,age))
}

async function finish(env,challenge,credential,reply){
  const denied=()=>reply({error:'Google sign-in failed. Use the linked account or sign in with your PIN.'},403)
  if(!challenge||typeof credential!=='string')return denied()
  const {client,nonce,linking,remember,epoch}=challenge
  let claims
  try{
    const result=await jwtVerify(credential,keys,{
      algorithms:['RS256'],issuer:['https://accounts.google.com','accounts.google.com'],
      audience:client,requiredClaims:['sub','exp','iat','nonce'],maxTokenAge:300,clockTolerance:5
    })
    claims=result.payload
  }catch{return denied()}
  if(claims.nonce!==nonce||claims.aud!==client||!claims.sub||typeof claims.sub!=='string'||
    claims.email_verified!==true||typeof claims.email!=='string')return denied()
  const subject=await fingerprint(env.PARENT_KEY,'google-subject:'+claims.sub)
  const db=env.DB
  // An entirely new sign-in can never enroll an account. Only a PIN-authorized
  // challenge for this browser can write the first subject, once per epoch.
  const match=linking
    ?await db.prepare('UPDATE parent_auth SET client=?,subject=?,email=? WHERE id=1 AND epoch=? AND subject IS NULL RETURNING id')
      .bind(client,subject,claims.email,epoch).first()
    :await db.prepare('SELECT id FROM parent_auth WHERE id=1 AND epoch=? AND client=? AND subject=?')
      .bind(epoch,client,subject).first()
  return match?login(env,epoch,remember,reply):denied()
}

export async function signIn(request,env,route,data,reply,settings){
  const db=env.DB
  await db.exec('CREATE TABLE IF NOT EXISTS parent_auth (id INTEGER PRIMARY KEY,epoch TEXT,client TEXT,subject TEXT,email TEXT)')
  await db.exec('CREATE TABLE IF NOT EXISTS parent_sessions (digest TEXT PRIMARY KEY,epoch TEXT,expires INTEGER,remember INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS google_requests (digest TEXT PRIMARY KEY,epoch TEXT,expires INTEGER,nonce TEXT,client TEXT,linking INTEGER,remember INTEGER)')
  let auth=await db.prepare('SELECT * FROM parent_auth WHERE id=1').first()
  if(!auth){
    await db.prepare('INSERT OR IGNORE INTO parent_auth(id,epoch) VALUES (1,?)').bind(random()).run()
    auth=await db.prepare('SELECT * FROM parent_auth WHERE id=1').first()
  }
  const hash=await digest(request,env,'parent')
  const session=hash&&await db.prepare('SELECT expires,remember FROM parent_sessions WHERE digest=? AND epoch=? AND expires>unixepoch()').bind(hash,auth.epoch).first()
  const clear=()=>reply({signedIn:false},200,cookie('parent','',0))
  if(route==='/parent-info')return reply({configured:!!settings,google:!!auth.client,signedIn:!!session})
  if(route==='/parent-logout'){
    const pending=await digest(request,env,'google')
    if(pending)await db.prepare('DELETE FROM google_requests WHERE digest=?').bind(pending).run()
    await db.prepare('DELETE FROM parent_sessions WHERE digest=?').bind(hash).run()
    return clear()
  }
  if(route==='/parent-setup'){
    if(typeof data.pin!=='string'||!/^\d{6}$/.test(data.pin))return reply({error:'Enter six digits.'},400)
    const error=await authorize(request,env,route,data.key,reply)
    if(error)return error
    await db.prepare('INSERT INTO parents(id,verifier) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET verifier=excluded.verifier')
      .bind(await fingerprint(env.PARENT_KEY,'parent-pin:'+data.pin)).run()
    await db.prepare("DELETE FROM attempts WHERE source='dashboard'").run()
    // Parent key recovery also removes the previous sign-in method.
    await db.prepare('UPDATE parent_auth SET epoch=?,client=NULL,subject=NULL,email=NULL WHERE id=1').bind(random()).run()
    return clear()
  }
  if(!settings)return reply({error:'Set a parent PIN first.'},403)
  const pin=()=>checkPin(db,env,settings,data.pin,reply)
  const remember=data.remember===true
  if(route==='/parent-login')return await pin()||login(env,auth.epoch,remember,reply)
  if(route==='/parent-start'){
    const linking=data.link===true
    if(linking){
      const error=await pin()
      if(error)return error
      if(auth.client)return reply({error:'Disconnect Google before linking another account.'},409)
    }
    const client=linking?data.client:auth.client
    if(typeof client!=='string'||!/^\d+-[a-zA-Z0-9_-]{1,180}\.apps\.googleusercontent\.com$/.test(client))
      return reply({error:'Enter the Web application client ID from Google Cloud.'},400)
    const token=random()
    await db.prepare('DELETE FROM google_requests WHERE expires<=unixepoch()').run()
    await db.prepare('INSERT INTO google_requests VALUES (?,?,unixepoch()+300,?,?,?,?)')
      .bind(await fingerprint(env.PARENT_KEY,'google:'+token),auth.epoch,random(),client,Number(linking),Number(remember)).run()
    return reply({ready:true},200,cookie('google',token,300))
  }
  if(route==='/parent-challenge'||route==='/parent-finish'){
    const where=' WHERE digest=? AND epoch=? AND expires>unixepoch()'
    const sql=route==='/parent-challenge'?'SELECT nonce,client,linking FROM google_requests'+where:'DELETE FROM google_requests'+where+' RETURNING *'
    const challenge=await db.prepare(sql).bind(await digest(request,env,'google'),auth.epoch).first()
    if(!challenge)return reply({error:'Sign-in expired. Return to Parent Hub and try again.'},403)
    return route==='/parent-challenge'?reply(challenge):finish(env,challenge,data.credential,reply)
  }
  if(route==='/parent-unlink'){
    const error=await pin()
    if(error)return error
    await db.prepare('UPDATE parent_auth SET epoch=?,client=NULL,subject=NULL,email=NULL WHERE id=1').bind(random()).run()
    return clear()
  }
  if(!session&&data.pin===undefined)return reply({error:'Your parent session ended. Sign in again.'},403)
  if(data.pin!==undefined){
    const error=await pin()
    if(error)return error
  }
  if(route==='/parent-logout-all'){
    await db.prepare('UPDATE parent_auth SET epoch=? WHERE id=1').bind(random()).run()
    return clear()
  }
  if(route!=='/parent-data')return reply({},404)
  return {email:auth.email,remember:!!session?.remember,expires:session?.expires}
}
