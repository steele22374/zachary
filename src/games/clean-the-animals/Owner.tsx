import type {checkout} from './salon'

type Mood=ReturnType<typeof checkout>['mood']
export const reactions={
  thrilled:'So cute! Worth every penny!',
  happy:'What a sweetheart! Thank you!',
  unsure:'Cute, but a bit pricey.',
  sad:'Oh dear! I hoped for more.'
}
export function Owner({id,mood}:{id:number,mood:Mood}){
  const skin=['#fac597','#aa6047','#f4a880','#794534'][id%4]
  const hair=['#673b43','#362234','#a7442a','#3a2339','#75473a'][id%5]
  const shirt=['#77e2d1','#ffa743','#baa6fa','#ff98b4'][id%4]
  const happy=mood==='happy'||mood==='thrilled'
  return <div className={'ca-owner '+mood} aria-hidden="true">
    <svg viewBox="0 0 220 280" stroke="#512f54" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M35 281Q31 178 98 169Q183 157 184 281" fill={shirt}/>
      <path d="M84 166Q107 216 135 166" fill={skin}/>
      <g className="ca-face">
        <rect x="31" y="28" width="152" height="144" rx="62" fill={hair}/>
        {id%2===0&&<circle cx="141" cy="32" r="26" fill={hair}/>}
        <circle cx="45" cy="116" r="15" fill={skin}/><circle cx="170" cy="116" r="15" fill={skin}/>
        <rect x="43" y="42" width="129" height="137" rx="61" fill={skin}/>
        <path d={id%2?'M40 99Q12 21 102 20Q184 18 175 92Q144 85 121 57Q83 88 40 99Z':'M40 96Q18 32 83 22Q167 6 177 85Q124 85 87 52Q78 81 40 96Z'} fill={hair}/>
        <g fill="#ff838d" stroke="none"><ellipse cx="68" cy="129" rx="13" ry="7"/><ellipse cx="149" cy="129" rx="13" ry="7"/></g>
        {mood==='thrilled'?<path d="M65 112Q77 92 88 112M126 112Q138 92 149 112" fill="none" strokeWidth="6"/>:<>
          <circle cx="78" cy="111" r="6" fill="#38213b"/><circle cx="137" cy="111" r="6" fill="#38213b"/>
          {!happy&&<path d="M64 97L88 89M127 89L151 97"/>}
        </>}
        {id%3===1&&<g fill="none"><circle cx="78" cy="111" r="21"/><circle cx="137" cy="111" r="21"/><path d="M99 110H116"/></g>}
        <path d={mood==='thrilled'?'M86 133H130Q109 174 86 133Z':happy?'M89 133Q108 154 127 133':mood==='sad'?'M90 147Q108 126 126 147':'M94 141L121 136'} fill={mood==='thrilled'?'#ff7386':'none'}/>
      </g>
      <g className="ca-pay">
        <rect x="102" y="204" width="108" height="51" rx="8" fill="#7edd93"/>
        <circle cx="156" cy="230" r="20" fill="#fff7c4"/>
        <text x="156" y="240" fontSize="29" textAnchor="middle" fill="#347256" stroke="none">$</text>
        <rect x="85" y="218" width="37" height="29" rx="14" fill={skin}/>
      </g>
    </svg>
    <span>{mood==='thrilled'?'💕':happy?'💗':mood==='sad'?'💧':'💭'}</span>
  </div>
}
