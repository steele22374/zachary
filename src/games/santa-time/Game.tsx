import {useState,useEffect} from 'react'
import {SoundButton} from '../../shared/SoundButton'
import type {GameControls} from '../../shared/types'
import {note,chime} from '../../shared/audio'
import {person,read,fresh,presents,groups,stages,toys,type State,type Cookie,type Person} from './model'
import {Doll,Biscuit,Toy,skin,hair,colors,extras,shapes,icing} from './Art'
import './style.css'

const ingredients=['🌾 Flour','🧈 Butter','🥚 Eggs','🍚 Sugar','🍦 Vanilla','🧂 Salt']
const locations=['Tree','Window','Fireplace']
const draft={shape:0,icing:1,topping:0,dough:0}
const bit=(mask:number,i:number)=>Boolean(mask&(1<<i))
function Options({labels,value,onPick,swatches,title}:{labels:string[],value:number,onPick:(i:number)=>void,swatches?:string[],title:string}){
 return <div className="st-choice"><strong>{title}</strong><div className="st-row">{labels.map((label,i)=><button key={i} aria-label={title+' '+label} aria-pressed={value===i} className={swatches?'st-swatch':''} style={{backgroundColor:swatches?.[i]}} onClick={()=>onPick(i)}>{swatches?value===i?'✓':'':label}</button>)}</div></div>
}
export default function Game(props:GameControls){
 const [s,set]=useState(read)
 const [who,select]=useState(0),[tab,edit]=useState(0),[category,browse]=useState(0)
 const [cookie,change]=useState<Cookie>(draft)
 const [baking,bake]=useState(false),[spot,look]=useState(-1),[gift,pick]=useState(-1),[wrap,peel]=useState(0)
 const [hint,tell]=useState(''),[reset,confirm]=useState(false),[view,show]=useState(-1)
 const {stage,family,cookies,gifts}=s
 const p=family[who],g=gifts[gift],total=(1<<family.length)-1
 const remaining=gifts.filter(x=>!x.opened).length
 const patch=(v:Partial<State>)=>set(old=>({...old,...v}))
 const update=(v:Partial<Person>)=>patch({family:family.map((x,i)=>i===who?{...x,...v}:x)})
 function go(next:number){patch({stage:next});tell('');select(0);chime(1)}
 function restart(){set(fresh(family));select(0);edit(0);look(-1);pick(-1);peel(0);change(draft);bake(false);confirm(false);show(-1);tell('')}
 useEffect(()=>{try{localStorage.setItem('santa-time-v1',JSON.stringify(s))}catch{/* Device storage unavailable */}},[s])
 useEffect(()=>{
  if(!baking)return
  const t=setTimeout(()=>{bake(false);patch({stage:4});chime(2)},2600)
  return ()=>clearTimeout(t)
 },[baking])
 function choose(i:number){
  if(stage===0){select(i);tell('');return}
  if(stage===5){patch({asleep:s.asleep^(1<<i)});return}
  if(stage===7&&g&&wrap===0){
   if(i!==g.owner){tell('Look for '+nameAt(g.owner)+'!');return}
   tell('');peel(1);chime(1)
  }
 }
 const nameAt=(i:number)=>family.some((x,j)=>j!==i&&x.name===family[i].name)?family[i].name+' '+(i+1):family[i].name
 const cast=<div className="st-cast" style={{maxWidth:family.length>4?'95%':'94%'}}>
  {family.map((x,i)=><button key={i} aria-label={(stage===5?'Tuck in ':'Select ')+x.name} aria-pressed={stage===0?i===who:stage===5?bit(s.asleep,i):undefined}
   style={{width:family.length>4?'23%':family.length===4?'24%':'30%'}} disabled={stage===8} onClick={()=>choose(i)}>
   <div style={{width:[72,87,100][x.size]+'%'}}><Doll p={x} sleep={stage===5&&bit(s.asleep,i)}/></div>
   <span>{stage===5&&bit(s.asleep,i)?'💤 ':''}{nameAt(i)||'?'}</span>
  </button>)}
 </div>
 const trays=(n:number)=><div className="st-tray">{cookies.slice(0,n).map((c,i)=><Biscuit key={i} c={c}/>)}</div>
 const next=(label:string,action=()=>go(stage+1),disabled=false)=><button className="st-next" disabled={disabled} onClick={action}>{label} <span>➜</span></button>
 const options=(title:string,labels:string[],key:keyof Omit<Person,'name'>,palette?:string[])=><Options title={title} labels={labels} value={p[key]} swatches={palette} onPick={i=>update({[key]:i})}/>
 function unwrap(){
  peel(wrap+1)
  if(wrap===2)chime(2)
 }
 const title=['Meet your family','Cookie kitchen','Cookie studio','Into the oven','A treat for Santa','Sweet dreams','A special visitor','Christmas morning','Our toy box'][stage]
 const count=(i:number)=>gifts.filter(x=>x.spot===i&&!x.opened).length
 const hide=()=>{pick(-1);peel(0);tell('')}
 return <div className={'st-app st-step'+stage} onClickCapture={()=>{if(!props.muted)note(530,810,.065,0,.032)}}>
  <header><a href="#hub" aria-label="Home">⌂</a><div>Santa Time<small>By Becca &amp; Rose</small></div>
   <button aria-label="Start a new Christmas" onClick={()=>confirm(true)}>↻</button><SoundButton {...props}/></header>
  <main>
   <div className="st-scene">
    {stage===0&&cast}
    {stage===1&&<div className="st-mixing">
     <div key={s.stirs+s.ingredients} className="st-ingredients">{ingredients.map((x,i)=>bit(s.ingredients,i)&&<span key={i}>{x.split(' ')[0]}</span>)}</div>
     <button aria-label="Stir bowl" disabled={s.ingredients!==63||s.stirs>=5} onClick={()=>patch({stirs:s.stirs+1})}>🥣</button>
    </div>}
    {stage===2&&<div className="st-board"><Biscuit c={cookie}/>{trays(cookies.length)}</div>}
    {stage===3&&<div className={'st-oven '+(baking?'st-hot':'')}><div>●　●　 ●</div>{trays(cookies.length)}<b>{baking?'♨ ♨ ♨':'350°F'}</b></div>}
    {stage===4&&<div className="st-table">{trays(s.plate)}{s.milk>0&&<span style={{opacity:.45+.18*s.milk}}>🥛</span>}</div>}
    {stage===5&&cast}
    {stage===6&&<div className="st-santa"><span>🎅🏻</span><b>🍪 🥛</b><div>🎁 🎁 🎁</div></div>}
    {stage===7&&(!g?<div className="st-spots">{locations.map((name,i)=><button key={i} disabled={!count(i)} onClick={()=>look(i)} aria-pressed={spot===i}><span>{count(i)?'🎁':'✓'}</span>{name} · {count(i)}</button>)}</div>:wrap===0?cast:wrap===3?<div className="st-reveal"><Toy id={g.toy}/><strong>{toys[g.toy]}</strong></div>:<button className={'st-parcel st-wrap'+wrap} aria-label={wrap===1?'Untie bow':'Lift lid'} onClick={unwrap}><span>{wrap===1?'🎀':''}</span></button>)}
    {stage===8&&(view<0?cast:<button className="st-reveal" onClick={()=>show(-1)}><Toy id={view}/><strong>{toys[view]} ×</strong></button>)}
   </div>
   <section className="st-paper" key={stage}>
    <div className="st-heading"><small>{stage<7?'DEC 24':'DEC 25'}　✦　{stages[stage]}</small><h1>{title}</h1></div>
    <div className="st-content" key={stage===7?gift+'-'+wrap:tab}>
    {stage===0&&<>
     <div className="st-row st-name"><input aria-label="Family member name" value={p.name} maxLength={15} placeholder="Name" onChange={e=>update({name:e.target.value})}/>
     <button disabled={family.length===8} onClick={()=>{patch({family:[...family,person(family.length)]});select(family.length);edit(0)}}>＋ Add</button>
     <button disabled={family.length===1} aria-label="Remove this person" onClick={()=>{patch({family:family.filter((_,i)=>i!==who)});select(Math.max(0,who-1))}}>−</button></div>
     <div className="st-row st-tabs">{['Looks','PJs & hats','Wish list'].map((x,i)=><button key={i} aria-pressed={tab===i} onClick={()=>edit(i)}>{x}</button>)}</div>
     {tab===0&&<>
      {options('Size',['Baby','Kid','Grown-up'],'size')}
      {options('Skin',['Ivory','Peach','Honey','Tan','Brown','Deep'],'skin',skin)}
      {options('Hair',['Bald','Short','Long','Pigtails','Curls','Bun','Tuft'],'style')}
      {options('Hair color',['Black','Brown','Red','Blond','Pink','Silver','Purple'],'hair',hair)}
     </>}
     {tab===1&&<>{options('Pajamas',['Red','Purple','Blue','Mint','Navy','Orange','Pink','Green'],'pjs',colors)}{options('Accessories',extras,'extra')}</>}
     {tab===2&&<>
      <button className="st-wish" onClick={()=>update({wish:-1})}>{p.wish<0?'🎁 Surprise me!':'★ '+toys[p.wish]+'　×'}</button>
      <select aria-label="Toy category" value={category} onChange={e=>browse(+e.target.value)}>{groups.map((x,i)=><option key={i} value={i}>{x}</option>)}</select>
      <div className="st-grid">{toys.slice(category*6,category*6+6).map((x,i)=>{const id=category*6+i;return <button key={id} aria-pressed={p.wish===id} onClick={()=>update({wish:id})}><Toy id={id}/>{x}</button>})}</div>
     </>}
    </>}
    {stage===1&&<>
     <p>{s.ingredients!==63?'Tap each ingredient to add it to the bowl.':'Stir the dough five times!'}</p>
     <div className="st-grid">{ingredients.map((x,i)=><button key={i} disabled={bit(s.ingredients,i)} onClick={()=>patch({ingredients:s.ingredients|(1<<i)})}><big>{x.split(' ')[0]}</big>{x.split(' ')[1]} {bit(s.ingredients,i)?'✓':''}</button>)}</div>
     {s.ingredients===63&&<button className="st-wide" disabled={s.stirs===5} onClick={()=>patch({stirs:s.stirs+1})}>🥄 Stir · {s.stirs} / 5</button>}
    </>}
    {stage===2&&<>
     <Options title="Dough" labels={['Sugar','Ginger','Chocolate']} value={cookie.dough} onPick={dough=>change({...cookie,dough})}/>
     <Options title="Cookie cutter" labels={shapes} value={cookie.shape} onPick={shape=>change({...cookie,shape})}/>
     <Options title="Icing" labels={['Vanilla','Pink','Green','Blue','Purple','Chocolate','Yellow']} value={cookie.icing} swatches={icing} onPick={icing=>change({...cookie,icing})}/>
     <Options title="Toppings" labels={['Sprinkles','Zigzag','Snow','Smile','Chips','Plain']} value={cookie.topping} onPick={topping=>change({...cookie,topping})}/>
     <div className="st-row"><button disabled={cookies.length===6} onClick={()=>{patch({cookies:[...cookies,cookie]});change({...cookie,shape:(cookie.shape+1)%6,icing:(cookie.icing+1)%7})}}>＋ Add to tray · {cookies.length}/6</button>
     <button disabled={!cookies.length} onClick={()=>{change(cookies[cookies.length-1]);patch({cookies:cookies.slice(0,-1)})}}>Undo</button></div>
    </>}
    {stage===3&&<><p>{baking?'Watch them turn golden…':'Ready to bake your cookies?'}</p>{baking?<div className="st-timer"/>:<button onClick={()=>go(2)}>← Decorate more</button>}</>}
    {stage===4&&<><p>Set the table by the tree. Leave all your cookies and a full glass of milk.</p>
     <div className="st-row"><button disabled={s.plate===cookies.length} onClick={()=>patch({plate:s.plate+1})}><big>🍪</big>Plate · {s.plate}/{cookies.length}</button>
     <button disabled={s.milk===3} onClick={()=>patch({milk:s.milk+1})}><big>🥛</big>Pour · {s.milk}/3</button></div></>}
    {stage===5&&<><p>Tap everyone to tuck them in.</p><div className="st-row">{family.map((x,i)=><button key={i} aria-pressed={bit(s.asleep,i)} onClick={()=>choose(i)}>{bit(s.asleep,i)?'💤':'🌙'} {x.name}</button>)}</div></>}
    {stage===6&&<><p>“Ho ho ho! These are the best cookies I’ve had all night!”</p><p>Santa takes a last sip of milk and hides three presents for everyone.</p></>}
    {stage===7&&(!g?<><p>{spot<0?'Where did Santa hide the presents? Tap a spot in the room.':locations[spot]+' · Pick a present!'}</p>
     {spot<0?<div className="st-row">{locations.map((x,i)=><button key={i} disabled={!count(i)} onClick={()=>look(i)}>{['🎄','🪟','🔥'][i]} {x} ({count(i)})</button>)}</div>:
     <div className="st-grid">{gifts.map((x,i)=>x.spot===spot&&!x.opened&&<button key={i} aria-label={'Present '+(i+1)} onClick={()=>pick(i)}><big style={{filter:'hue-rotate('+i*53+'deg)'}}>🎁</big>?</button>)}</div>}
     <p>{remaining} left to open</p></>:<>
     <h2>For {nameAt(g.owner)}</h2>
     {wrap===0&&<><p>{hint||'Tap the right person to deliver this gift.'}</p><div className="st-row">{family.map((x,i)=><button key={i} onClick={()=>choose(i)}><Doll p={x}/>{nameAt(i)}</button>)}</div></>}
     {wrap>0&&wrap<3&&<p>{wrap===1?'Pull the ribbon!':'Lift the lid!'}</p>}
     {wrap===3&&<><p>{nameAt(g.owner)} got a {toys[g.toy]}!</p><div className="st-row">{gifts.filter(x=>x.owner===g.owner&&(x.opened||x===g)).map(x=><Toy key={x.toy} id={x.toy}/>)}</div></>}
    </>)}
    {stage===8&&<>{family.map((_,i)=><div key={i} className="st-collection"><strong>{nameAt(i)}</strong><div className="st-grid">{gifts.filter(v=>v.owner===i).map(v=><button key={v.toy} onClick={()=>show(v.toy)}><Toy id={v.toy}/>{toys[v.toy]}</button>)}</div></div>)}</>}
    </div>
    <footer>
     {stage===0&&next(family.some(x=>!x.name.trim())?'Name everyone':'Make cookies',()=>{patch({family:family.map(x=>({...x,name:x.name.trim()}))});go(1)},family.some(x=>!x.name.trim()))}
     {stage===1&&next('Decorate',undefined,s.stirs!==5)}
     {stage===2&&next(cookies.length<3?'Make at least 3':'To the oven',undefined,cookies.length<3)}
     {stage===3&&next(baking?'Baking…':'Bake!',()=>bake(true),baking)}
     {stage===4&&next('Go to bed',undefined,s.plate!==cookies.length||s.milk!==3)}
     {stage===5&&next('Lights out',undefined,s.asleep!==total)}
     {stage===6&&next('Wake up!',()=>{patch({gifts:presents(family)});go(7)})}
     {stage===7&&g&&wrap>0&&wrap<3&&next(wrap===1?'Untie bow':'Lift lid',unwrap)}
     {stage===7&&g&&wrap===3&&next(remaining===1?'See all toys':'Find another',()=>{patch({gifts:gifts.map((x,i)=>i===gift?{...x,opened:true}:x)});hide();if(count(spot)===1)look(-1);if(remaining===1)go(8)})}
     {stage===8&&next('Play again',restart)}
    </footer>
   </section>
  </main>
  {reset&&<div className="st-overlay"><div role="dialog" aria-label="New Christmas"><h2>Start a new Christmas?</h2><p>Keep your family and wishes. Clear the cookies and presents.</p><div className="st-row"><button onClick={()=>confirm(false)}>Keep playing</button><button onClick={restart}>Start over</button></div></div></div>}
 </div>
}
