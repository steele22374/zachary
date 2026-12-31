import {starter,extras,loadBike,type Bike} from './bike'
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {chime,note} from '../../shared/audio'
import type {GameControls} from '../../shared/types'
import {Icon,type SymbolName} from './icons'
import {connect,credential,type Log,type Scope} from './session'
import {editRoom,floorCount,roomAt,type Room,buildings,scenery,furniture,hobbies,jobs,moods,makeTile,newPerson,palette,read,wet,type Change,seed,type Person,type Tile,type Kind} from './town'
import {propIcon,styleIcon,petIcon,lookIcon,createRenderer,thumbnail,type Renderer} from './render'
import {brushes,paintSquares,type Brush} from './brushes'
import {equipment,type Action,type Ride} from './play'
import {Activities} from './Activities'
import {games,loadPocket,menus,pocket,type Pocket} from './role'
import './town.css'

const nav=['Build','Streets','Parks','People','Sky'] as const
type Panel=typeof nav[number]|'Look'|'Lot'|'Paint'|'Room'|'Dress'|'Follow'|'Direct'|'Move'|'Play'|'Visit'|'Bike'
const styles=['Gable','Flat','Storybook','Modern'],trims=['Plain','Flowers','Fence','Lanterns','Vines','Balloons']
const wear={
 hairStyle:['Crop','Bob','Buns','Spikes','Curls','Ponytail'],hatStyle:['None','Cap','Beret','Crown','Bunny','Beanie'],
 outfit:['Tee','Overalls','Dress','Stripes','Hoodie','Bow tie'],face:['Grin','Freckles','Glasses','Wink','Sunnies','Gasp'],pet:['None','Puppy','Kitten','Bunny','Duck','Panda','Monkey']
}
const outfits={shirt:'Shirt',pet:'Pet',pants:'Bottoms',shoes:'Shoes',skin:'Skin',hair:'Hair',hat:'Hat',hairStyle:'Cut',hatStyle:'Hats',outfit:'Style',face:'Face',job:'Work',hobby:'Hobby',personality:'Mood',home:'Home'}
const surfaces={wall:'Walls',roof:'Roof',door:'Door',trim:'Trim',style:'Style',decor:'Extras'}
const lookSymbols:Record<keyof typeof outfits,SymbolName>={shirt:'Dress',pet:'Pet',pants:'Pants',shoes:'Shoe',skin:'People',hair:'Hair',hat:'Hat',hairStyle:'Cut',hatStyle:'Hat',outfit:'Dress',face:'Look',job:'Work',hobby:'Heart',personality:'People',home:'Home'}
const paintSymbols:Record<keyof typeof surfaces,SymbolName>={wall:'Walls',roof:'Roof',door:'Room',trim:'Trim',style:'Home',decor:'Extras'}
const houses=(t:Tile)=>buildings.some(k=>k===t.kind)
const titles={family:'Family Town',mine:'My Town',guest:'Guest Town'}
const streets=['Road','Bridge','Path'] as const
const available=scenery.filter(k=>!streets.some(r=>r===k))
function Button({icon,label,act,active=false,small=false,disabled=false}:{icon:SymbolName,label?:string,act:()=>void,active?:boolean,small?:boolean,disabled?:boolean}){
 return <button type="button" className={'lt-btn lt-'+icon} title={label||icon} aria-label={label||icon} data-on={active} disabled={disabled} onClick={act}><Icon name={icon}/>{!small&&(label||icon)}</button>
}
function Row({children}:{children:ReactNode}){
 const row=useRef<HTMLDivElement>(null)
 useEffect(()=>{
   const el=row.current!
   const reveal=()=>{
     if(el.scrollWidth<=el.clientWidth)return
     const selected=el.querySelector<HTMLElement>('button[data-on="true"]')
     if(!selected)return
     const outer=el.getBoundingClientRect(), inner=selected.getBoundingClientRect()
     el.scrollLeft+=Math.min(0,inner.left-outer.left-2)+Math.max(0,inner.right-outer.right+2)
   }
   const observer=new ResizeObserver(reveal)
   observer.observe(el)
   reveal()
   return ()=>observer.disconnect()
 },[children])
 return <div ref={row} className="lt-row" onWheel={e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))e.currentTarget.scrollLeft+=e.deltaY}}>{children}</div>
}
function Options({list,value,pick,icon}:{icon?:(i:number)=>ReactNode,list:readonly string[],value:string,pick:(s:string)=>void}){
 return <Row>{list.map((x,i)=><button key={x} className={icon?'lt-option':''} data-on={value===x} onClick={()=>pick(x)}>{icon?.(i)}{x}</button>)}</Row>
}
function Picture({code,make}:{code:string,make:()=>string}){
 const [src,set]=useState('')
 useEffect(()=>{
   const frame=requestAnimationFrame(()=>set(make()))
   return ()=>cancelAnimationFrame(frame)
 },[code])
 return src?<img alt="" src={src} draggable={false}/>:<Icon name="Extras"/>
}
function Swatches({value,pick}:{value:string,pick:(hex:string)=>void}){
 return <div className="lt-swatches">{palette.map(hex=><button key={hex} aria-label={'Paint '+hex} style={{background:hex}} onClick={()=>pick(hex)}>{hex===value&&<Icon name="Done"/>}</button>)}
 <label title="Custom paint"><input type="color" defaultValue={value} key={value} ref={el=>{if(el)el.onchange=()=>pick(el.value)}}/><Icon name="Plus"/></label></div>
}
function Place({n,t,home,go}:{n:number,t:Tile,home:boolean,go:()=>void}){
 const ref=useRef<HTMLButtonElement>(null)
 const [visible,show]=useState(false)
 useEffect(()=>{
   const observer=new IntersectionObserver(entries=>{
     if(entries.some(entry=>entry.isIntersecting)){show(true);observer.disconnect()}
   })
   observer.observe(ref.current!)
   return ()=>observer.disconnect()
 },[])
 return <button ref={ref} onClick={go}>{visible?<Thumb kind={t.kind}/>:<Icon name="Home"/>}{t.name||t.kind}<small>{home?'My home':(n%32+1)+', '+(Math.floor(n/32)+1)}</small></button>
}
function Thumb({kind}:{kind:Kind}){
 const [url,show]=useState('')
 useEffect(()=>{let frame=requestAnimationFrame(()=>show(thumbnail(kind)));return ()=>cancelAnimationFrame(frame)},[kind])
 return url?<img draggable={false} alt="" src={url}/>:<Icon name="Build"/>
}
export default function Game(props:GameControls){
 const [scope,choose]=useState<Scope>(()=>{
   if(!credential())return 'guest'
   try{if(localStorage.getItem('lt-last-town')==='mine')return 'mine'}catch{}
   return 'family'
 })
 return <Play key={scope} scope={scope} choose={choose} {...props}/>
}
function Play({scope,choose,muted,toggleSound}:GameControls&{scope:Scope,choose:(s:Scope)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Renderer|null>(null),session=useRef<ReturnType<typeof connect>|null>(null)
 const [world,setWorld]=useState(seed),[log,setLog]=useState<Log[]>([])
 const [status,setStatus]=useState('Connecting…'),[notice,tell]=useState(''),[activity,say]=useState('')
 const [panel,panelTo]=useState<Panel>('Look'),[lot,setLot]=useState(-1),[who,setWho]=useState('p0')
 const [modal,dialog]=useState<''|'town'|'map'|'erase'|'remove'|'household'|'moveIn'|'name'|'help'|'places'|'rides'|'play'|'shop'|'bag'>(''),[name,rename]=useState('')
 const [part,paintPart]=useState<keyof typeof surfaces>('wall'),[wearing,dressPart]=useState<keyof typeof outfits>('shirt')
 const [tool,setTool]=useState<Brush|null>(null)
 const [erase,confirmErase]=useState<Change[]>([])
 const [kind,brush]=useState<Kind>('House'),[item,furnish]=useState<typeof furniture[number]|null>(null)
 const [slot,setSlot]=useState(-1),[wall,setWall]=useState<'inside'|'floor'|'item'|'add'>('add')
 const [season,seasonTo]=useState(0),[hour,hourTo]=useState<number|null>(11),[sky,skyTo]=useState<'sun'|'rain'|'snow'>('sun')
 const [loaded,ready]=useState(false),[failed,fail]=useState(false)
 const [playground,choosePlayground]=useState(-1)
 const [action,acting]=useState<{n:number,kind:Action}|null>(null)
 const [hero,setHero]=useState('')
 const [wallet,pack]=useState(pocket)
 const restored=useRef(false)
 const town=world.tiles[lot],person=world.people[who]
 const [level,changeLevel]=useState(1)
 const upper=town?floorCount(town):1
 const floor=level>upper||level===0&&!town?.levels?.[0]?1:level
 const room=town&&roomAt(town,floor)
 const placed=room?.items[slot]
 const self=session.current?.actor,locked=town?.locked&&town.owner!==self
 const [bike,setBike]=useState(starter)
 const [partBike,paintBike]=useState<'frame'|'rims'|'extra'>('frame')
 const personal=panel==='Bike'||panel==='Dress'||panel==='Follow'||panel==='Direct'
 const build=panel==='Build'||panel==='Parks'||panel==='Streets'
 const profile='lt-role-v1-'+scope+'-'+self
 const playing=panel==='Play'||panel==='Visit'
 const timer=useRef(0)
 function message(text:string){tell(text);clearTimeout(timer.current);timer.current=window.setTimeout(()=>tell(''),2900)}
 function sound(n=540){if(!muted)note(n,n*1.5,.12)}
 function open(p:Panel){
   panelTo(p);setTool(null);sound()
   if(p==='Build'||p==='Streets'||p==='Parks')brush(p==='Build'?'House':p==='Streets'?'Road':'Tree')
   if(p==='Room'){changeLevel(1);setSlot(-1);setWall('add');furnish(null)}
   if(p==='Paint')paintPart(town&&houses(town)?'wall':'door')
   if(p==='Look')setLot(-1)
 }
 function change(updates:Record<string,Tile|Person|null>){
   const s=session.current
   if(!s)return false
   const ok=s.commit(Object.entries(updates).map(([key,after])=>({key,after,before:read(s.world,key)})))
   if(ok)sound(720)
   return ok
 }
 function edit(values:Partial<Tile>){if(town)change({[lot]:{...town,...values}})}
 function switchFloor(n:number){
   const existing=n===0?town.levels?.[0]:n<=upper
   if(!existing&&!change({[lot]:editRoom(town,n,{})}))return
   setSlot(-1);setWall('add');furnish(null);changeLevel(n);sound()
   if(!existing)message(n?'New floor!':'New basement!')
 }
 function remodel(patch:Partial<Room>){change({[lot]:editRoom(town,floor,patch)})}
 function dress(values:Partial<Person>){if(person)change({[who]:{...person,...values}})}
 function decorate(values:Partial<Tile['items'][string]>){
   if(placed)remodel({items:{...room.items,[slot]:{...placed,...values}}})
 }
 function meet(id:string){setWho(id);open('Follow')}
 function road(path:number[]){
   if(tool){
     const edits=paintSquares(world,path,tool)
     if(!edits.length){
       message(tool==='Erase'?'Drag across unlocked lots':tool==='Land'||tool==='Water'?'Paint empty squares only':'Drag across roads')
     }else if(edits.length>128||JSON.stringify(edits).length>79500){
       message('Select a smaller area')
     }else if(tool==='Erase'){
       confirmErase(edits);dialog('erase')
     }else if(session.current?.commit(edits))sound(720)
     return
   }
   const changes:Record<string,Tile>={}
   for(const n of path){
     const old=world.tiles[n]
     if(old&&!streets.some(s=>s===old.kind))continue
     const watery=wet(world,n%32,Math.floor(n/32))
     const k=watery?'Bridge':kind==='Path'?'Path':'Road'
     if(old?.kind!==k)changes[n]={...makeTile(k),owner:old?.owner??self??''}
   }
   if(Object.keys(changes).length)change(changes)
   else message('Draw across open land or water')
 }
 function direct(id:string,n:number,ride?:Ride){
   if(!engine.current?.send(id,n,ride)){message('Connect this spot with a road or path');return false}
   message(world.people[id].name+' → '+(world.tiles[n].name||world.tiles[n].kind))
   return true
 }
 function customize(edit:Partial<Bike>){
   const next={...bike,...edit}
   setBike(next)
   try{localStorage.setItem(profile+'-'+hero+'-bike',JSON.stringify(next))}catch{message('Bike not saved')}
 }
 function start(id:string){
   if(!world.people[id])return
   setBike(starter)
   let saved=null
   try{
     localStorage.setItem(profile,id)
     setBike(loadBike(localStorage.getItem(profile+'-'+id+'-bike')))
     saved=localStorage.getItem(profile+'-'+id)
   }catch{message('Playing without saving')}
   pack(loadPocket(saved))
   engine.current?.control(id)
   setHero(id);setWho(id);setLot(-1);say('');open('Play')
 }
 function release(){
   try{localStorage.removeItem(profile)}catch{message('Device storage unavailable')}
   engine.current?.control(null)
   setHero('');say('')
   if(panel==='Visit'&&town&&!locked){panelTo('Room');setSlot(-1);setWall('add');furnish(null)}
   else{open('Look');engine.current?.zoom(.72)}
 }
 function leave(){
   engine.current?.leave()
   setLot(-1);say('');open('Play')
 }
 function travel(n:number,ride?:Ride){
   if(!ride&&world.tiles[n]?.kind==='Playground'){
     choosePlayground(n);dialog('rides');return
   }
   dialog('')
   if(!world.tiles[n])return message('Tap a road or a building')
   setSlot(-1)
   if(direct(hero,n,ride))engine.current?.follow(hero)
 }
 function finish(next:Pocket,label:string){
   pack(next)
   try{localStorage.setItem(profile+'-'+hero,JSON.stringify(next))}catch{label+=' · Not saved'}
   dialog('');message(label);engine.current?.cheer()
   if(!muted)chime(1)
 }
 function pick(n:number,id?:string,double=false,ride?:Ride){
   if(panel==='Play'){
     if(id===hero&&double){dressPart('shirt');open('Dress')}
     else if(id)message('Hello, '+world.people[id].name+'!')
     else travel(n,ride)
     return
   }
   if(panel==='Visit'){
     if(n<0||!town)return
     const furniture=room.items[n]
     if(engine.current?.useFurniture(n)){sound(440);return}
     if(!furniture||furniture.kind==='Rug')engine.current?.walk(n)
     else{
       engine.current?.cheer()
       message(({TV:'Movie time!',Piano:'Time to play!',Kitchen:'Yum!',Bath:'Splish splash!',Books:'Story time!' } as Record<string,string>)[furniture.kind]||furniture.kind+'!')
       sound(660)
     }
     return
   }
   if(panel==='Room'){
     if(!town||n<0)return
     setSlot(n)
     if(item&&!room.items[n]){
       remodel({items:{...room.items,[n]:{kind:item,color:palette[(n+1)%14],rotation:0}}})
       furnish(null);setWall('item')
     }else if(room.items[n]){setWall('item');furnish(null)}
     else setWall('add')
     return
   }
   if(panel==='Streets'){road([n]);return}
   if(id&&!build&&panel!=='Move'){
     setWho(id)
     if(double){dressPart('shirt');open('Dress')}
     else open('Direct')
     return
   }
   if(person&&(panel==='Direct'||panel==='Follow')&&world.tiles[n]){
     if(direct(who,n)){open('Follow');engine.current?.follow(who)}
     return
   }
   if(n<0)return
   if(build||panel==='Move'){
     if(world.tiles[n]){message('Pick an empty square');return}
     const next=panel==='Move'?town:{...makeTile(kind),owner:self||''}
     if(!next)return
     const updates:Record<string,Tile|Person|null>={[n]:next}
     if(panel==='Move'){
       updates[lot]=null
       for(const p of Object.values(world.people))if(p.home===lot)updates[p.id]={...p,home:n}
     }
     if(change(updates)){
       if(!muted)chime(1)
       if(panel==='Move'||houses(next)){setLot(n);open('Lot')}
     }
     return
   }
   setLot(n)
   if(world.tiles[n])open('Lot')
   else{open('Look');message('Pick Build, Streets or Parks below')}
 }
 const callbacks=useRef({pick,road})
 callbacks.current={pick,road}
 useEffect(()=>{
   let r:Renderer
   try{
     r=createRenderer(canvas.current!,{action:acting,pick:(n,id,double,ride)=>callbacks.current.pick(n,id,double,ride),stroke:p=>callbacks.current.road(p),activity:say,cursor:i=>session.current?.cursor(i)})
   }catch(err){console.error(err);fail(true);return}
   engine.current=r
   function signOut(){choose('guest')}
   const s=connect(scope,{world:w=>{setWorld(w);ready(true)},status:setStatus,notice:message,log:setLog,cursor:r.cursor,signOut})
   session.current=s
   function switched(){if(location.hash.startsWith('#little-town')&&scope!=='guest')location.reload()}
   function storage(e:StorageEvent){if(e.key==='family-books-v1')switched()}
   window.addEventListener('storage',storage)
   return ()=>{window.removeEventListener('storage',storage);clearTimeout(timer.current);s.close();r.dispose();session.current=null;engine.current=null}
 },[scope,choose])
 useEffect(()=>{if(loaded)engine.current?.sync(world)},[world,loaded])
 useEffect(()=>{
   const r=engine.current
   if(!r||!loaded)return
   if((['Lot','Room','Paint','Move'].includes(panel)&&!world.tiles[lot])||(personal&&!world.people[who])){panelTo('Look');return}
   const room=panel==='Room'||panel==='Visit'
   r.preview(null);r.drawRoad(panel==='Streets',tool==='Erase')
   const closet=panel==='Dress'||panel==='Bike'
   r.bike(bike,panel==='Bike')
   r.view(room?'room':closet?'closet':'town',room?lot:-1,closet?who:undefined,room?floor:1)
   r.follow(panel==='Follow'||panel==='Play'?who:null)
   r.highlight(panel==='Direct'||panel==='Play'?who:null)
   const inspect=panel==='Lot'||panel==='Paint'
   r.select(room?slot<0?null:slot:inspect?lot:null)
   if(inspect)r.focus(lot)
   if(panel==='Move'||panel==='Parks'||panel==='Build')r.preview(panel==='Move'?world.tiles[lot]:makeTile(kind))
 },[panel,kind,lot,slot,who,floor,loaded,!!town,!!person,tool,bike])
 useEffect(()=>{
   if(!loaded||restored.current||!self)return
   restored.current=true
   try{
     const id=localStorage.getItem(profile)
     if(id&&world.people[id])start(id)
   }catch{}
 },[loaded,self])
 useEffect(()=>{
   if(!hero)return
   if(!world.people[hero]){dialog('');release();return}
   if(panel==='Visit'&&(!town||!houses(town))){dialog('');leave();return}
   if(panel!=='Play')return
   const timer=window.setInterval(()=>{
     const n=engine.current?.location(hero)
     if(n!=null&&world.tiles[n]&&houses(world.tiles[n])){
       dialog('');setLot(n);setSlot(-1);changeLevel(1);tell('');open('Visit')
     }
   },120)
   return ()=>clearInterval(timer)
 },[hero,panel,world,lot])
 useEffect(()=>{
   if(modal!=='erase')return
   engine.current?.previewErase(erase.filter(e=>!e.after).map(e=>Number(e.key)))
   return ()=>engine.current?.previewErase([])
 },[modal,erase])
 useEffect(()=>{engine.current?.climate(hour,sky,season)},[hour,sky,season])
 function done(){
   if(hero&&(panel==='Dress'||panel==='Bike')){open('Play');return}
   if(panel==='Visit'){leave();return}
   if(panel==='Play'){release();return}
   if(panel==='Room'||panel==='Paint'||panel==='Move')open('Lot')
   else if(panel==='Dress')open('Follow')
   else{if(panel==='Lot'||panel==='Follow')engine.current?.zoom(.45);open('Look')}
 }
 function nameIt(){rename(personal?person.name:town.name||town.kind);dialog('name')}
 const clock=['Live','Morning','Noon','Sunset','Night']
 const times=[null,8,11,18,23]
 const homes=Object.entries(world.tiles).filter(([,t])=>houses(t))
 const here=engine.current?.location(who)
 const household=Object.values(world.people).filter(p=>p.home===lot)
 const residences=homes.filter(([,t])=>['House','Cottage','Treehouse','Apartments'].includes(t.kind))
 function freeHome(skip=-1){
   const options=residences.filter(([n])=>+n!==skip)
   const count=(n:string)=>Object.values(world.people).filter(p=>p.home===+n).length
   return Number(options.sort(([a],[b])=>count(a)-count(b))[0]?.[0]??0)
 }
 function wardrobe(){
   if(wearing in wear){
     const k=wearing as keyof typeof wear
     return <Options icon={i=>k==='pet'&&!i?<Icon name="Close"/>:<Picture code={k+i} make={()=>k==='pet'?petIcon(i):lookIcon(k,i)}/>} list={wear[k]} value={wear[k][person[k]]} pick={v=>dress({[k]:wear[k].indexOf(v)})}/>
   }
   if(wearing==='home')return <Row>{[...residences,...homes.filter(h=>!residences.includes(h))].map(([n,t])=><button key={n} className="lt-option" data-on={person.home===+n} onClick={()=>dress({home:+n})}><Thumb kind={t.kind}/>{t.name||t.kind} · {+n%32+1}, {Math.floor(+n/32)+1}</button>)}</Row>
   if(wearing==='job'||wearing==='hobby'||wearing==='personality')return <Options icon={()=> <Icon name={lookSymbols[wearing]}/>} list={wearing==='job'?jobs:wearing==='hobby'?hobbies:moods} value={person[wearing]} pick={v=>dress({[wearing]:v})}/>
   return <Swatches value={String(person[wearing])} pick={v=>dress({[wearing]:v})}/>
 }
 function controls(){
   if(panel==='Bike')return <>
     <Row>
       <Button icon="Bike" label="Ride" active={bike.riding} act={()=>{customize({riding:true});open('Play')}}/>
       <Button icon="Shoe" label="Walk" active={!bike.riding} act={()=>{customize({riding:false});open('Play')}}/>
       <Button icon="Paint" label="Frame" active={partBike==='frame'} act={()=>paintBike('frame')}/>
       <Button icon="Rotate" label="Rims" active={partBike==='rims'} act={()=>paintBike('rims')}/>
       <Button icon="Extras" active={partBike==='extra'} act={()=>paintBike('extra')}/>
     </Row>
     {partBike==='extra'?<Row>{extras.map(extra=><Button key={extra} icon={extra==='Flowers'?'Flower':extra==='Plain'?'Close':extra} label={extra} active={bike.extra===extra} act={()=>customize({extra})}/>)}</Row>:<Swatches value={bike[partBike]} pick={c=>customize({[partBike]:c})}/>}
   </>
   if(playing&&person){
     const job=town&&games[town.kind as keyof typeof games]
     return <>
       <div className="lt-hero"><span>{person.name} · {panel==='Visit'?(town?.name||town?.kind):activity||'Tap a place to go'}</span><Icon name="Coin"/>{wallet.coins}<Icon name="Star"/>{wallet.stars}</div>
       <Row key={action?.kind||'free'}>
       {action&&<Button icon="Move" label={action.kind==='Bed'?'Wake up':action.kind==='Slide'||action.kind==='Swing'?'Hop off':'Stand up'} act={()=>engine.current?.stop()}/>}
       {panel==='Play'&&action&&world.tiles[action.n]?.kind==='Playground'&&<Button icon="Parks" label={action.kind==='Slide'?'Swing':'Slide'} act={()=>travel(action.n,action.kind==='Slide'?'Swing':'Slide')}/>}
       {panel==='Visit'&&town?<>
         {menus[town.kind]&&<Button icon="Bag" label="Buy" act={()=>dialog('shop')}/>}
         <Button icon={job?.[1]||'Book'} label={job?.[0]||'Math class'} act={()=>dialog('play')}/>
         <Button icon="Bag" label="My bag" act={()=>dialog('bag')}/>
       </>:<>
         <Button icon="Bike" active={bike.riding} act={()=>open('Bike')}/>
         <Button icon="Streets" label="Go to" act={()=>dialog('places')}/>
         <Button icon="Home" act={()=>{
           if(world.tiles[person.home]&&houses(world.tiles[person.home]))travel(person.home)
           else{dressPart('home');open('Dress');message('Choose a home')}
         }}/>
         <Button icon="Bag" label="My bag" act={()=>dialog('bag')}/>
         <Button icon="Dress" act={()=>{dressPart('shirt');open('Dress')}}/>
         <Button icon="Follow" act={()=>engine.current?.follow(hero)}/>
       </>}</Row>
     </>
   }
   if(panel==='Streets')return <>
    <b>{tool==='Erase'?'Drag across lots to remove • Locked lots stay':tool==='Water'||tool==='Land'?'Drag across empty squares':tool?'Drag across roads':'Drag to build • Water becomes a bridge'}</b>
    <Row>{streets.map(k=><button key={k} className="lt-tile" data-on={!tool&&kind===k} onClick={()=>{setTool(null);brush(k)}}><Thumb kind={k}/>{k}</button>)}</Row>
    <Row>{brushes.map(k=><Button key={k} icon={k==='Erase'?'Delete':k==='Water'?'Water':k==='Land'?'Tree':k==='Crosswalk'?'Crosswalk':'Unmark'} label={k} active={tool===k} act={()=>setTool(k)}/>)}</Row>
   </>
   if(build)return <>
    <b>{'Tap an empty square to place a '+kind.toLowerCase()}</b>
    <Row key={panel}>{(panel==='Build'?buildings:available).map(k=><button className="lt-tile" key={k} data-on={kind===k} onClick={()=>brush(k)}><Thumb kind={k}/>{k}</button>)}</Row>
   </>
   if(panel==='People')return <><b>Meet your neighbors · {Object.keys(world.people).length}</b><Row>
    {Object.keys(world.people).length<60&&<Button icon="Plus" label="New friend" act={()=>{
      let i=0;while(world.people['p'+i])i++
      const p=newPerson(i,freeHome())
      if(change({[p.id]:p})){setWho(p.id);open('Dress')}
    }}/>}
    {Object.values(world.people).map(p=><button className="lt-friend" key={p.id} onClick={()=>meet(p.id)}><span style={{background:p.skin,borderColor:p.hair,boxShadow:'0 6px '+p.shirt}}/>{p.name}</button>)}
   </Row></>
   if(panel==='Sky')return <>
    <Options list={clock} value={clock[times.indexOf(hour)]} pick={k=>hourTo(times[clock.indexOf(k)])}/>
    <Row>{['Spring','Summer','Autumn','Winter'].map((k,i)=><button key={k} data-on={season===i} onClick={()=>seasonTo(i)}>{k}</button>)}
    {(['sun','rain','snow'] as const).map(k=><button key={k} data-on={sky===k} onClick={()=>skyTo(k)}>{k}</button>)}</Row>
   </>
   if((panel==='Follow'||panel==='Direct')&&person)return <><b>{person.name} · {panel==='Direct'?'Tap a place to go':activity||person.hobby}</b><Row>
    <Button icon="Control" label="Take Control" act={()=>start(who)}/>
    {here!=null&&world.tiles[here]&&(!world.tiles[here].locked||world.tiles[here].owner===self)&&<Button icon="Room" label="Inside" act={()=>{setLot(here);open('Room')}}/>}
    <Button icon="Home" label="Set home" act={()=>{dressPart('home');open('Dress')}}/>
    <Button icon="Dress" act={()=>{dressPart('shirt');open('Dress')}}/><Button icon="Pet" label="Pets" act={()=>{dressPart('pet');open('Dress')}}/><Button icon="Name" act={nameIt}/>
    <Button icon="Follow" act={()=>{open('Follow');engine.current?.follow(who)}}/><Button icon="People" act={()=>open('People')}/>
    <Button icon="Home" act={()=>{
      const home=world.tiles[person.home]
      if(!home||!houses(home)){dressPart('home');open('Dress');message('Choose a home');return}
      setLot(person.home);open('Lot')
    }}/>
   </Row></>
   if(panel==='Dress'&&person)return <>
    <Row><Button icon="Name" label={person.name} act={nameIt}/>{(Object.keys(outfits) as (keyof typeof outfits)[]).map(k=><button data-on={wearing===k} key={k} onClick={()=>dressPart(k)}><Icon name={lookSymbols[k]}/>{outfits[k]}</button>)}</Row>
    {wardrobe()}
   </>
   if(panel==='Move')return <b>Tap an empty spot for {town?.name||town?.kind}</b>
   if(panel==='Lot'&&town)return <>
    <b>{town.name||town.kind} · {lot%32+1}, {Math.floor(lot/32)+1}{town.owner===self?' · Yours':''}</b>
    {locked?<span>Protected by its builder</span>:<Row>
     {houses(town)?<Button icon="Paint" act={()=>open('Paint')}/>:!['Road','Tree','Palm','Pine','Hedge','Lamp','Bridge','Path'].includes(town.kind)&&<Button icon="Paint" act={()=>open('Paint')}/>}{houses(town)&&<Button icon="Room" label="Inside" act={()=>open('Room')}/>}
     {!streets.some(s=>s===town.kind)&&<Button icon="Rotate" act={()=>edit({rotation:(town.rotation+1)%4})}/>}<Button icon="Move" act={()=>open('Move')}/>
     <Button icon="Name" act={nameIt}/>
     {(!town.owner||town.owner===self)&&<Button icon={town.locked?'Unlock':'Lock'} act={()=>edit({owner:self!,locked:!town.locked})}/>}
     <Button icon="Delete" act={()=>dialog('remove')}/>
    </Row>}
   </>
   if(panel==='Paint'&&town)return <>
    {!houses(town)?<b>Paint {town.kind}</b>:<Row>{(Object.keys(surfaces) as (keyof typeof surfaces)[]).map(k=><button data-on={part===k} key={k} onClick={()=>paintPart(k)}><Icon name={paintSymbols[k]}/>{surfaces[k]}</button>)}</Row>}
    {part==='style'||part==='decor'?<Options icon={i=><Picture code={part+i} make={()=>styleIcon(part==='style'?i:0,part==='decor'?i:0)}/>} list={part==='style'?styles:trims} value={(part==='style'?styles:trims)[town[part]]} pick={s=>edit({[part]:(part==='style'?styles:trims).indexOf(s)})}/>:<Swatches value={town[part]} pick={hex=>edit(houses(town)?{[part]:hex}:{wall:hex,roof:hex,door:hex,trim:hex})}/>}
   </>
   if(panel==='Room'&&town)return <>
    <Row>
     {(household.length>0||residences.some(([n])=>+n===lot))&&<Button icon="People" label={'Family · '+household.length} act={()=>dialog('household')}/>}
     <button data-on={wall==='add'} onClick={()=>setWall('add')}><Icon name="Furniture"/>Furniture</button>
     <button data-on={wall==='inside'} onClick={()=>setWall('inside')}><Icon name="Walls"/>Walls</button>
     <button data-on={wall==='floor'} onClick={()=>setWall('floor')}><Icon name="Floor"/>Floor</button>
     {placed&&<><button data-on={wall==='item'} onClick={()=>setWall('item')}><Icon name="Paint"/>{placed.kind}</button>
     <Button small icon="Rotate" act={()=>decorate({rotation:(placed.rotation+1)%4})}/>
     <Button small icon="Delete" act={()=>{const items={...room.items};delete items[slot];remodel({items});setWall('add')}}/></>}
    </Row>
    {wall==='add'||(wall==='item'&&!placed)?<Row>{furniture.map(f=><button className="lt-option" data-on={item===f} key={f} onClick={()=>{furnish(f);message('Tap an empty floor square')}}><Picture code={f} make={()=>propIcon(f)}/>{f}</button>)}</Row>:
     <Swatches value={wall==='item'?placed.color:room[wall]} pick={hex=>wall==='item'?decorate({color:hex}):remodel({[wall]:hex})}/>}
   </>
   return null
 }
 function switchTown(next:Scope){
   if(session.current?.busy)return message('Wait for the save to finish')
   try{if(next!=='guest')localStorage.setItem('lt-last-town',next)}catch{}
   dialog('');choose(next)
 }
 const undo=session.current
 return <main className="lt">
   <header>
    <a className="lt-home" href="#hub" aria-label="Game Hub"><Icon name="Home"/></a>
    <h1>Little <em>Town</em></h1>
    <button className="lt-switch" onClick={()=>dialog('town')}><span>{titles[scope]}<small>{status}</small></span><Icon name="Down"/></button>
    <button aria-label="Help" className="lt-help" onClick={()=>dialog('help')}>?</button>
    <Button icon={muted?'Quiet':'Sound'} small label="Sound" act={toggleSound}/>
   </header>
   <div className="lt-scene">
    <canvas ref={canvas} aria-label="Little Town. Drag to explore, pinch to zoom and tap to decorate."/>
    {failed?<div className="lt-wait">This town needs WebGL 2. Try reopening in Safari or Chrome.</div>:!loaded?<div className="lt-wait"><b>Opening {titles[scope]}…</b><button onClick={()=>choose('guest')}>Play on this device</button></div>:<>
     <aside className="lt-tools">
      {!playing&&panel!=='Room'&&panel!=='Dress'&&panel!=='Bike'&&<Button icon="Follow" small label="Town map" act={()=>dialog('map')}/>}
      <Button icon="Plus" small label="Zoom in"  act={()=>engine.current?.zoom(1.4)}/>
      <Button icon="Minus" small label="Zoom out" act={()=>engine.current?.zoom(.72)}/>
      <Button icon="Rotate" small label="Turn camera" act={()=>engine.current?.rotate(1)}/>
     </aside>
     {town&&(panel==='Room'||(panel==='Visit'&&(upper>1||town.levels?.[0])))&&<aside className="lt-levels"  aria-label="Building floors">
       {[3,2,1,0].filter(n=>panel==='Room'?n<=upper+1:n===0?!!town.levels?.[0]:n<=upper).map(n=>{
         const add=n===0?!town.levels?.[0]:n>upper
         const label=(add?'Add ':'')+(n?'Floor '+n:'Basement')
         return <button key={n} title={label} aria-label={label} data-on={floor===n} onClick={()=>switchFloor(n)}>
           <Icon name={add?'Plus':'Levels'}/>{n||'B'}
         </button>
       })}
     </aside>}
     {panel==='Visit'&&<aside className="lt-history lt-release"><Button icon="Control" label="Release" act={release}/></aside>}
     {!hero&&<aside className="lt-history">
      <Button icon="Undo" small disabled={!undo?.undoable} act={()=>undo?.undo()}/>
      <Button icon="Redo" small disabled={!undo?.redoable} act={()=>undo?.undo(true)}/>
     </aside>}
     <div role="status" className="lt-notice">{notice||(!['Saved','On device'].includes(status)?status:panel==='Look'?'Tap a building or a neighbor':null)}</div>
    </>}
   </div>
   {loaded&&<footer>
    {panel!=='Look'&&<div className="lt-drawer"><div className="lt-content" key={panel} data-panel={panel}>{controls()}</div>
      {playing?<Button icon="Exit" label={panel==='Visit'?'Leave':'Release'} act={done}/>:<Button icon="Done" label="Done" small act={done}/>}</div>}
    {(['Look','Build','Streets','Parks','People','Sky'] as Panel[]).includes(panel)&&<nav>
      {nav.map(p=><Button key={p} icon={p} active={panel===p} act={()=>open(panel===p?'Look':p)}/>)}
    </nav>}
   </footer>}
   {modal&&<div className="lt-mask" data-erase={modal==='erase'} onClick={()=>dialog('')}><section role="dialog" aria-modal="true" aria-label="Town options" onClick={e=>e.stopPropagation()}>
     <Button icon="Close" small act={()=>dialog('')}/>
     {(modal==='shop'||modal==='play'||modal==='bag')&&<Activities kind={town?.kind||'House'} page={modal} pocket={wallet} finish={finish}/>}
     {modal==='rides'&&<>
       <h2>Pick a ride</h2>
       <div className="lt-places" style={{gridTemplateColumns:'1fr 1fr'}}>
        <button onClick={()=>travel(playground,'Swing')}><Thumb kind="Swing"/>Swing</button>
        <button onClick={()=>travel(playground,'Slide')}><Thumb kind="Playground"/>Slide</button>
       </div>
     </>}
     {modal==='places'&&<>
       <h2>Where to?</h2>
       <div className="lt-places">{Object.entries(world.tiles).filter(([,t])=>houses(t)||equipment(t.kind)).sort(([,a],[,b])=>Number(!!equipment(b.kind))-Number(!!equipment(a.kind))||a.kind.localeCompare(b.kind)).map(([n,t])=>
         <Place key={n} n={+n} t={t} home={+n===person?.home} go={()=>travel(+n)}/>)}</div>
     </>}
     {modal==='household'&&<>
       <h2>Who lives here?</h2>
       <p>{household.length?'Meet everyone on the first floor.':'Nobody lives here yet.'}</p>
       <button className="lt-choice" onClick={()=>dialog('moveIn')}><Icon name="Plus"/>Move in</button>
       {household.map(p=>{
         const home=engine.current?.atHome(p.id,lot)
         return <button key={p.id} className="lt-choice" onClick={()=>{
           dialog('')
           if(home){setWho(p.id);dressPart('shirt');open('Dress')}
           else if(direct(p.id,lot))switchFloor(1)
         }}><Icon name={home?'Dress':'Home'}/>{p.name} · {home?'At home — Dress':'Call home'}</button>
       })}
     </>}
     {modal==='moveIn'&&town&&<>
       <h2>Move into {town.name||town.kind}</h2>
       {Object.values(world.people).filter(p=>p.home!==lot).map(p=>
         <button key={p.id} className="lt-choice" onClick={()=>{
           if(change({[p.id]:{...p,home:lot}})){dialog('');switchFloor(1);message(p.name+' moved in!')}
         }}><Icon name="Home"/>{p.name}</button>)}
     </>}
     {modal==='map'&&<>
       <h2>Let's go!</h2>
       {([['Town center',16,15],['Open meadows',13,5],['Mountain train & airport',17,1],['Beach & sailboats',15,28],['River crossing',5,16],['Funfair',18,17]] as const).map(([label,x,z])=>
         <button key={label} className="lt-choice" onClick={()=>{dialog('');open('Look');engine.current?.focus(z*32+x);engine.current?.zoom(.54)}}>{label}</button>)}
     </>}
     {modal==='town'&&<>
       <h2>Your towns</h2>
       {credential()&&scope!=='guest'?<>
         <button className="lt-choice" data-on={scope==='family'} onClick={()=>switchTown('family')}><Icon name="People"/>Family Town<small>Everyone builds here</small></button>
         <button className="lt-choice" data-on={scope==='mine'} onClick={()=>switchTown('mine')}><Icon name="Home"/>My Town<small>Only you can build here</small></button>
         <h3>Recent changes</h3>
         {log.length?log.slice(0,12).map((l,i)=><p key={i}>{l.by} · {l.what} <small>{new Date(l.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</small></p>):<p>Make the first change!</p>}
       </>:<><p>This guest town saves on this device. Sign in from the hub to visit Family Town and My Town.</p><a href="#hub">Open Game Hub</a></>}
     </>}
     {modal==='name'&&<form onSubmit={e=>{e.preventDefault();if(!name.trim())return;if(personal)dress({name:name.trim()});else edit({name:name.trim()});dialog('')}}>
       <h2>Choose a name</h2><input aria-label="Name" autoFocus maxLength={24} value={name} onChange={e=>rename(e.target.value)}/><button className="lt-choice">Save</button>
     </form>}
     {modal==='erase'&&<>
       <h2>Remove {erase.filter(e=>!e.after).length} lots?</h2>
       <p>{erase.filter(e=>e.after).length>0?'Residents will move to remaining homes where available. ':''}Undo brings everything back.</p>
       <button className="lt-choice lt-Delete" onClick={()=>{if(session.current?.commit(erase))sound(320);dialog('')}}><Icon name="Delete"/>Remove selected</button>
       <button className="lt-choice" onClick={()=>dialog('')}>Cancel</button>
     </>}
     {modal==='remove'&&<><h2>Remove {town?.name||town?.kind}?</h2><p>You can undo this change.</p><button className="lt-choice" onClick={()=>{const updates:Record<string,Person|null>={[lot]:null}
       for(const p of household)updates[p.id]={...p,home:freeHome(lot)}
       if(change(updates))done();dialog('')}}>Remove</button></>}
     {modal==='help'&&<>
       <h2>Welcome to Little Town</h2>
       <p>Drag to explore. Pinch to zoom or twist with two fingers to turn.</p>
       <p><Icon name="Build"/> Choose a building and tap an empty spot. Everything is free!</p>
       <p><Icon name="Streets"/> Drag a street across empty squares. Cross the river to make a bridge.</p>
       <p><Icon name="Crosswalk"/> In Streets, drag to add or remove crossings, paint land or water, or erase several lots. Use two fingers to move the map.</p>
       <p><Icon name="Paint"/> Tap a building to paint it, furnish it or lock it. Tap Done to go back.</p>
       <p><Icon name="Levels"/> Inside a building, tap +2 or +3 for another floor. Tap +B for a basement.</p>
       <p><Icon name="People"/> Double tap a neighbor to dress them. Tap once, then tap a place to send them there.</p>
       <p><Icon name="Control"/> Choose Take Control. Use Bike to decorate your wheels and choose Ride or Walk. Tap a building or Go to. Play inside for coins, shop and use your bag. Leave walks outside. Release goes back to building.</p>
       <p><Icon name="Parks"/> While in control, tap a swing, slide or bench. Inside, tap a chair or sofa to sit, or a bed for a nap. Tap the floor to get up.</p>
       <p><Icon name="Home"/> Choose Home, then Inside. Tap Family to call someone home.</p>
       <p><Icon name="Sky"/> Choose Live for a 12-minute day. Weather and lighting are yours to change.</p>
       <p>Use the town name at the top to switch towns and see who built what.</p>
     </>}
   </section></div>}
 </main>
}
