import { fingerprint } from './device.mjs'
import { opening, perform } from '../src/games/ballerina-test/round.ts'
import { goal } from '../src/games/ballerina-test/dance.ts'
import { allowLobby } from './match.mjs'

const schema='CREATE TABLE IF NOT EXISTS play_rooms (code TEXT PRIMARY KEY, game TEXT, host TEXT, guest TEXT, rev INTEGER DEFAULT 0, expires INTEGER, state TEXT, turn INTEGER DEFAULT 0)'
function view(row,side,rev){
  if(row.rev===rev)return {unchanged:true}
  return {code:row.code,side,ready:!!row.guest,rev:row.rev,state:JSON.parse(row.state),turn:row.turn}
}
export async function rooms(request,env,reply){
  const origin=request.headers.get('Origin')
  if(origin!=='https://zb-game-hub.pages.dev' && origin!=='https://steele22374.github.io')return reply({},403)
  const send=(data,status=200)=>reply(data,status,{'Access-Control-Allow-Origin':origin})
  if(request.method!=='POST'||!(Number(request.headers.get('Content-Length'))<=16384))return send({},400)
  const {action,game,token,code,rev,move,turn,state}=await request.json().catch(()=>null)??{}
  const ballet=game==='ballerina-test'
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token)||typeof game!=='string'||
    (!ballet&&!/^game-[a-f0-9]{12}$/.test(game))||
    (action!=='host'&&(typeof code!=='string'||!/^\d{4}$/.test(code))))return send({},400)
  const db=env.DB
  const key=await fingerprint(env.PARENT_KEY,'room:'+game+':'+token)
  if(action==='host'||action==='join'){
    if(!await allowLobby(env,request))return send({error:'Wait a minute before trying again.'},429)
    await db.exec(schema)
    await db.prepare('DELETE FROM play_rooms WHERE expires<=unixepoch()').run()
    if(action==='host'){
      const initial=JSON.stringify(ballet?opening():state)
      if(!initial)return send({},400)
      for(let i=0;i<8;i++){
        const digits=String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0')
        const row=await db.prepare('INSERT OR IGNORE INTO play_rooms(code,game,host,expires,state) VALUES (?,?,?,unixepoch()+600,?) RETURNING *')
          .bind(digits,game,key,initial).first()
        if(row)return send(view(row,0))
      }
      return send({error:'Try another room.'},503)
    }
    const joined=await db.prepare('UPDATE play_rooms SET guest=?,rev=rev+1,expires=unixepoch()+3600 WHERE game=? AND code=? AND guest IS NULL AND host<>? AND expires>unixepoch() RETURNING *')
      .bind(key,game,code,key).first()
    if(joined)return send(view(joined,1))
  }
  const row=await db.prepare('SELECT * FROM play_rooms WHERE game=? AND code=? AND expires>unixepoch()').bind(game,code).first()
  const side=row?.host===key?0:row?.guest===key?1:null
  if(action==='join')return side===1?send(view(row,side)):send({error:'Room full or expired. Check the code.'},404)
  if(side===null)return send({error:'Your partner left or the room expired.'},410)
  if(action==='sync')return send(view(row,side,rev))
  if(action==='leave'){
    await db.prepare('DELETE FROM play_rooms WHERE code=? AND host=?').bind(code,row.host).run()
    return send({left:true})
  }
  const retry=()=>send({error:'The game changed. Try again.'},409)
  if(action!=='play'||!row.guest)return retry()
  let current=row
  // Both outfits or replay votes may arrive at once. Merge only independent
  // choices and never replay a stale dance or advance into the next turn.
  for(let attempt=0;attempt<2;attempt++){
    if(!current)return retry()
    const previous=JSON.parse(current.state)
    const independent=ballet&&(move?.kind==='dress'&&!previous.ready[side]||
      move?.kind==='next'&&previous.stars.includes(goal)&&previous.again[1-side])
    if(current.rev!==rev&&!(independent&&current.rev===rev+1))return retry()
    const next=ballet?perform(previous,side,move):side===current.turn&&(turn===0||turn===1)?state:null
    if(next==null)return retry()
    const updated=await db.prepare('UPDATE play_rooms SET state=?,turn=?,rev=rev+1,expires=unixepoch()+3600 WHERE code=? AND host=? AND rev=? RETURNING *')
      .bind(JSON.stringify(next),ballet?0:turn,code,current.host,current.rev).first()
    if(updated)return send(view(updated,side))
    if(!ballet)break
    current=await db.prepare('SELECT * FROM play_rooms WHERE code=? AND host=? AND guest=?').bind(code,row.host,row.guest).first()
  }
  return retry()
}
