import { Dancer, skinTones, hairColors, outfits, type Look } from './Dancer'

type Props={
  player:number, name:string, look:Look, editing:boolean,
  rename:(name:string)=>void, change:(look:Look)=>void, done:()=>void, back:()=>void
}

export function DressingRoom({player,name,look,editing,rename,change,done,back}:Props){
  function select(key:keyof Look,i:number){
    if(look[key]===i)return
    if(key==='character'){
      change({...look,character:i,style:i?3:player,skirt:i?3:0,accessory:i?3:0})
    }else change({...look,[key]:i})
  }
  function options(key:keyof Look,title:string,items:string[],colors?:string[]){
    return <div className="bt-options" role="group" aria-label={title}>
      <strong>{title}</strong>
      <div>{items.map((item,i)=><button key={item} aria-label={item} aria-pressed={look[key]===i}
        style={colors?{background:colors[i]}:undefined} onClick={()=>select(key,i)}>
        {colors?(look[key]===i?'✓':''):item}
      </button>)}</div>
    </div>
  }

  return <section className="bt-room">
    <div className="bt-mirror">
      <h2>Player {player+1}</h2>
      <svg viewBox="-70 -6 140 210" aria-label={look.character===1?'Boy dancer preview':'Girl dancer preview'}>
        <ellipse cy="186" rx="52" ry="9" fill="#ac5c9555"/>
        <Dancer player={player} look={look}/>
      </svg>
      <strong>{name.trim()||'Your dancer'}</strong>
    </div>
    <div className="bt-wardrobe" key={player}>
      <h2>Dress up!</h2>
      {options('character','Choose your dancer',['Girl','Boy'])}
      <label>Dancer’s name
        <input aria-label={`Player ${player+1} name`} maxLength={12} value={name} placeholder={`Player ${player+1}`}
          autoComplete="off" enterKeyHint="done" onChange={e=>rename(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
      </label>
      {options('skin','Skin tone',skinTones.map((_,i)=>'Tone '+(i+1)),skinTones)}
      {options('style','Hairstyle',['Bun','Curls','Twin buns','Short'])}
      {options('hair','Hair color',['Black','Brown','Red','Blonde','Pink','Purple'],hairColors)}
      {options('skirt','Outfit',['Tutu','Starlight','Petals','Suit'])}
      {options('dress','Outfit color',['Rose','Aqua','Violet','Mint','Gold','Cherry'],outfits.map(colors=>colors[0]))}
      {options('accessory','Headpiece',['Tiara','Bow','Flower','None'])}
    </div>
    <footer>
      {!editing&&player===1&&<button onClick={back}>← Back</button>}
      <button onClick={done}>{editing?'Done':player?'Start dancing!':'Next • Player 2'} ▶</button>
    </footer>
  </section>
}
