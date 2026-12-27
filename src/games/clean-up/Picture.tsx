import type {JobsFor} from './chores'

const themes={
  bath:['#aae5fa','A sparkling bathtub full of bubbles'],
  away:['#ffdc9e','Folded clothes in a dresser'],
  pairs:['#d3c0ff','Matching shoes on a shoe rack'],
  dishes:['#9ce3ef','Washing dishes in a bubbly sink'],
  mirror:['#dbbfff','Polishing a bathroom mirror'],
  rug:['#ffdda3','Vacuuming a striped rug'],
  leaves:['#b6e992','Sweeping leaves into a pile']
}

function Dishes(){
  return <>
    <path d="M0 77H300M0 144H300M59 0V144M150 0V144M241 0V144" stroke="white" opacity=".6"/>
    <path d="M61 168V79C61 20 151 20 151 75V89" strokeWidth="24" fill="none"/>
    <path d="M61 168V79C61 20 151 20 151 75V89" strokeWidth="14" stroke="#e8f4ff" fill="none"/>
    <path d="M151 104V150" stroke="#209ce2" strokeWidth="10" strokeDasharray="7 13"/>
    <rect x="212" y="82" width="48" height="94" rx="15" fill="#ff8da9"/>
    <path d="M236 82V57H212" fill="none"/>
    <path d="M0 160H300V300H0Z" fill="#eda16a"/>
    <path d="M15 169H285L256 274H44Z" fill="#58bfde"/>
    <circle cx="131" cy="181" r="76" fill="#fffdf3"/>
    <circle cx="131" cy="181" r="55" fill="#e2faff" stroke="#51b6db"/>
    <g transform="rotate(-25 174 193)">
      <rect x="128" y="166" width="96" height="58" rx="16" fill="#59c492"/>
      <rect x="128" y="154" width="96" height="54" rx="16" fill="#ffe656"/>
      <path d="M153 177v4m44 -4v4m-32 5q10 13 20 0" fill="none"/>
    </g>
    {[43,76,115,150,189,223,256].map((x,i)=><circle key={x} cx={x} cy={245-i%3*6} r={17+i%3*4} fill="white" stroke="#62cbe6"/>)}
  </>
}

function Mirror(){
  return <>
    <rect x="39" y="22" width="222" height="240" rx="86" fill="#ff8db1"/>
    <rect x="51" y="35" width="198" height="214" rx="75" fill="#93e5ff"/>
    <path d="M72 158L177 53M94 184L220 58M125 221L230 116" stroke="white" strokeWidth="14" opacity=".78"/>
    <rect x="15" y="255" width="270" height="24" rx="10" fill="#fff5da"/>
    <path d="M42 254V190L57 165H88L102 192V254Z" fill="#5bc9ad"/>
    <path d="M61 165V131H115V145H86V165ZM91 147L108 165" fill="#f56e99"/>
    <path d="M125 138L147 129M126 151L151 154" stroke="#fff"/>
    <path d="M135 236Q163 187 168 153L233 142L267 226Q226 259 135 236Z" fill="#ffe05b"/>
    <path d="M171 224L193 177M217 194L229 229" stroke="#e99944"/>
  </>
}

function Rug(){
  return <>
    <path d="M0 56H300M0 112H300M0 168H300M0 224H300M0 280H300" stroke="#e3ad76"/>
    <rect x="18" y="87" width="264" height="174" rx="31" fill="#fb8399"/>
    <rect x="34" y="104" width="232" height="139" rx="21" fill="#fff0b6"/>
    {[60,106,152,198,244].map(x=><path key={x} d={'M'+x+' 117v113'} stroke="#ff9a96" strokeWidth="21"/>)}
    <path d="M82 148Q-2 15 106 40T204 102" strokeWidth="14" fill="none"/>
    <rect x="37" y="99" width="95" height="93" rx="33" fill="#78d9f4"/>
    <circle cx="66" cy="182" r="21" fill="#9272d9"/>
    <circle cx="109" cy="182" r="21" fill="#9272d9"/>
    <rect x="65" y="118" width="40" height="14" rx="7" fill="#fff"/>
    <path d="M227 67L179 199" strokeWidth="21"/>
    <path d="M227 67L179 199" stroke="#c9efff" strokeWidth="11"/>
    <path d="M215 91L236 44H264" strokeWidth="16" fill="none"/>
    <rect x="134" y="192" width="105" height="38" rx="13" fill="#7adee4"/>
    <path d="M145 214H226" stroke="#3597b7"/>
  </>
}

function Leaves(){
  return <>
    <path d="M0 95H300V218H0Z" fill="#ffedbf"/>
    {[20,72,124,176,228,280].map(x=><path key={x} d={'M'+(x-20)+' 192V86l20 -20 20 20V192Z'} fill="#fff6df" stroke="#d2955d"/>)}
    <path d="M0 190Q86 159 172 185T300 174V300H0Z" fill="#7acd85"/>
    <path d="M68 32L173 187" strokeWidth="21"/>
    <path d="M68 32L173 187" stroke="#e39a52" strokeWidth="11"/>
    <g transform="rotate(-34 171 188)">
      <path d="M146 171H195L219 246H119Z" fill="#ffce53"/>
      <path d="M152 208L144 241M172 204V241M190 208L198 241" stroke="#e98545"/>
      <rect x="142" y="164" width="57" height="24" rx="7" fill="#fc777f"/>
    </g>
    {[[34,216],[69,248],[102,222],[137,248],[66,203],[241,155],[269,212]].map(([x,y],i)=>
      <g key={x} transform={'translate('+x+' '+y+') rotate('+(i%2?36:-44)+')'}>
        <path d="M0 -28Q34 2 0 21Q-34 2 0 -28Z" fill={['#ff7647','#ffce45','#e55961'][i%3]} strokeWidth="3"/>
        <path d="M0 -7V28" strokeWidth="3"/>
      </g>)}
  </>
}

function Bath(){
  return <>
    <path d="M0 80H300M0 152H300M74 0V170M150 0V170M226 0V170" stroke="white"/>
    <path d="M0 230H300V300H0Z" fill="#66c2d2" stroke="none"/>
    <path d="M55 168V84Q55 51 87 51Q118 51 118 84" fill="none" strokeWidth="19"/>
    <path d="M55 168V84Q55 51 87 51Q118 51 118 84" fill="none" stroke="#fff" strokeWidth="10"/>
    <path d="M118 95V160" stroke="#479ace" strokeWidth="10" strokeDasharray="6 13"/>
    <path d="M71 235L63 262M229 235L237 262" strokeWidth="17"/>
    <rect x="46" y="250" width="207" height="31" rx="15" fill="#ff9cba"/>
    <path d="M27 162Q40 251 85 251H215Q260 251 273 162Z" fill="#fff9ef"/>
    {[[77,140,23],[108,140,33],[144,126,27],[198,146,36],[248,148,23],[185,69,14],[226,96,9]].map(([x,y,r])=>
      <circle key={x} cx={x} cy={y} r={r} fill="white" stroke="#64bfdf" strokeWidth="4"/>)}
    <path d="M150 132Q125 87 168 87Q193 87 186 122L226 112Q225 167 156 161Z" fill="#ffde50"/>
    <path d="M146 108L127 115L148 121Z" fill="#ff963c"/>
    <circle cx="159" cy="104" r="4" fill="#513047" stroke="none"/>
    <rect x="16" y="156" width="268" height="24" rx="12" fill="white"/>
    <rect x="169" y="165" width="66" height="65" rx="9" fill="#ff96bc"/>
    <path d="M174 215H230" stroke="#fff2ab" strokeWidth="8"/>
  </>
}

function Clothes(){
  return <>
    <rect x="38" y="74" width="224" height="200" rx="14" fill="#b87658"/>
    <rect x="28" y="63" width="244" height="26" rx="10" fill="#f2ab74"/>
    {[0,1].map(i=><g key={i} transform={'translate(0 '+i*50+')'}>
      <rect x="52" y="99" width="196" height="43" rx="9" fill="#fff0ba"/>
      <circle cx="150" cy="120" r="9" fill="#ff9855"/>
    </g>)}
    <path d="M54 201H246L278 237H22Z" fill="#71405e"/>
    {[0,1,2].map(i=><g key={i} transform={'translate('+ (51+i*68)+' 0)'}>
      <rect y="203" width="62" height="28" rx="8" fill={['#5adbd2','#fe92ad','#ffcb52'][i]}/>
      <rect y="188" width="62" height="21" rx="8" fill={['#ffcb52','#5adbd2','#c19aff'][i]}/>
    </g>)}
    <rect x="22" y="228" width="256" height="54" rx="11" fill="#ffb47b"/>
    <rect x="118" y="245" width="64" height="14" rx="7" fill="#ffe669"/>
    <path d="M86 53L101 21L131 14Q150 42 169 14L199 21L214 53L182 60V77H118V60Z" fill="#ed7b9d"/>
    <path d="M143 55H157M150 48V62" stroke="white" strokeWidth="8"/>
  </>
}

function Shoes(){
  return <>
    <rect x="26" y="48" width="248" height="226" rx="14" fill="#be7b57"/>
    {['#fa7889','#62d2cc'].map((color,row)=><g key={color} transform={'translate(0 '+row*105+')'}>
      <rect x="39" y="60" width="222" height="93" rx="10" fill="#ffe2bf"/>
      {[0,1].map(i=><g key={i} transform={i?'translate(300 0) scale(-1 1)':''}>
        <path d="M52 131V79Q71 92 92 74L111 103Q144 105 141 131Z" fill={color}/>
        <path d="M88 90L101 86M94 102L108 97" stroke="white" strokeWidth="6"/>
        <rect x="51" y="124" width="90" height="16" rx="7" fill="white"/>
        <circle cx="70" cy="106" r="8" fill="#ffeb7c"/>
      </g>)}
    </g>)}
    <rect x="17" y="35" width="266" height="24" rx="10" fill="#fab578"/>
  </>
}

export const scenes={bath:Bath,away:Clothes,pairs:Shoes,dishes:Dishes,mirror:Mirror,rug:Rug,leaves:Leaves}

export function Picture({job}:{job:JobsFor<'match'|'memory'>}){
  const [sky,name]=themes[job]
  const Scene=scenes[job]
  return <svg className="cu-picture" role="img" aria-label={name} viewBox="0 0 300 300" stroke="#513047" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <rect width="300" height="300" fill={sky} stroke="none"/>
    <Scene/>
    {[[33,46],[245,34],[265,125],[114,83]].map(([x,y],i)=>
      <path key={x} transform={'translate('+x+' '+y+') scale('+(i%2?.75:1)+')'} d="M0 -21L5 -5 19 0 5 5 0 21 -5 5 -19 0 -5 -5Z" fill="#fff58b" strokeWidth="3"/>)}
  </svg>
}
