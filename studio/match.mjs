import { nickname } from './nickname.mjs'
import { initial, buy, play, store, winner } from '../src/games/game-one/game.ts'
import { fingerprint } from './device.mjs'

const validIndex=n=>Number.isInteger(n)&&n>=0&&n<5
const validItem=s=>typeof s==='string' && Object.hasOwn(store,s)
const schema='CREATE TABLE IF NOT EXISTS matches (code TEXT PRIMARY KEY,purple TEXT NOT NULL,red TEXT,rev INTEGER DEFAULT 0,expires INTEGER,state TEXT,hit TEXT,again TEXT)'

function view(row,side,rev) {
  if (row.rev===rev) return {unchanged:true}
  return {code:row.code,side,ready:!!row.red,rev:row.rev,game:JSON.parse(row.state),hit:JSON.parse(row.hit),again:row.again}
}

export async function allowLobby(env,request){
    const db=env.DB
    const source=await fingerprint(env.PARENT_KEY,'lobby:'+request.headers.get('CF-Connecting-IP'))
    await db.exec('CREATE TABLE IF NOT EXISTS attempts (source TEXT PRIMARY KEY, tries INTEGER, until INTEGER)')
    await db.prepare('DELETE FROM attempts WHERE until<=unixepoch()').run()
    return await db.prepare(`INSERT INTO attempts VALUES (?,1,unixepoch()+60)
      ON CONFLICT(source) DO UPDATE SET tries=tries+1 WHERE tries<12 RETURNING tries`).bind(source).first()
}

// Four digits only claim the second seat. Subsequent reads and moves require
// the private random seat token. Never send player tokens or IPs to the peer.
export async function match(request,env,reply) {
  const origin=request.headers.get('Origin')
  if(origin!=='https://zb-game-hub.pages.dev' && origin!=='https://steele22374.github.io') return reply({},403)
  const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type'}
  const send=(body,status=200)=>reply(body,status,cors)
  if(request.method==='OPTIONS') return send({})
  if(request.method!=='POST'||!(Number(request.headers.get('Content-Length'))<=1024))return send({},400)
  const db=env.DB
  let data
  try{data=await request.json()}catch{return send({},400)}
  const {action,code,token,rev,item,move,target}=data||{}
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token) ||
     (action!=='host' && (typeof code!=='string'||!/^\d{4}$/.test(code)))) return send({error:'Enter four digits.'},400)
  const key=await fingerprint(env.PARENT_KEY,'pvr:'+token)
  if(action==='host'||action==='join'){
    const label=nickname(data.nickname)
    const allowed=await allowLobby(env,request)
    if(!allowed)return send({error:'Wait a minute before trying again.'},429)
    await db.exec(schema)
    await db.prepare('DELETE FROM matches WHERE expires<=unixepoch()').run()
    if(action==='host'){
      for(let i=0;i<8;i++){
        const number=String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0')
        const row=await db.prepare('INSERT OR IGNORE INTO matches(code,purple,expires,state) VALUES (?,?,unixepoch()+600,?) RETURNING *')
          .bind(number,key,JSON.stringify({...initial,players:{purple:label}})).first()
        if(row)return send(view(row,'purple'))
      }
      return send({error:'No free rooms. Try again later.'},503)
    }
    const joined=await db.prepare(`UPDATE matches SET red=?,state=json_set(state,'$.players.red',?),rev=rev+1,expires=unixepoch()+3600
      WHERE code=? AND red IS NULL AND purple<>? AND expires>unixepoch() RETURNING *`).bind(key,label,code,key).first()
    if(!joined){
      const existing=await db.prepare('SELECT * FROM matches WHERE code=? AND red=? AND expires>unixepoch()').bind(code,key).first()
      if(existing)return send(view(existing,'red'))
      return send({error:'That code is full or expired. Check the four digits.'},404)
    }
    return send(view(joined,'red'))
  }
  const row=await db.prepare('SELECT * FROM matches WHERE code=? AND expires>unixepoch()').bind(code).first()
  const side=row?.purple===key?'purple':row?.red===key?'red':null
  if(!side)return send({error:'The other player left or the room expired.'},410)
  if(action==='sync')return send(view(row,side,rev))
  if(action==='leave'){
    await db.prepare('DELETE FROM matches WHERE code=? AND purple=?').bind(code,row.purple).run()
    return send({left:true})
  }
  if(!row.red||row.rev!==rev)return send({error:'Refresh the match.'},409)
  const game=JSON.parse(row.state)
  let next=game,hit=null,again=null
  if(action==='again' && winner(game)){
    if(row.again && row.again!==side) next={...initial,players:game.players}
    else again=side
  }else if(!winner(game)&&game.active===side){
    if(action==='buy' && validItem(item))next=buy(game,item)
    if(action==='attack'&&validIndex(target)&&move){
      let choice
      if(validIndex(move.fighter))choice={fighter:move.fighter}
      else if(validItem(move.item))choice=move.item==='freezy'&&move.double===true?{item:'freezy',double:true}:{item:move.item}
      if(choice){
        next=play(game,choice,target)
        hit={move:choice,target,side,reward:next[side].diamonds-game[side].diamonds}
      }
    }
  }
  if(next===game && !again)return send({error:'Move unavailable.'},409)
  const updated=await db.prepare(`UPDATE matches SET state=?,hit=?,again=?,rev=rev+1,expires=unixepoch()+3600
    WHERE code=? AND purple=? AND rev=? RETURNING *`).bind(JSON.stringify(next),JSON.stringify(hit),again,code,row.purple,rev).first()
  return updated?send(view(updated,side)):send({error:'Refresh the match.'},409)
}
