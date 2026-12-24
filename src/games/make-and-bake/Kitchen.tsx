import { Drawing, IngredientArt, Treat } from './Food'
import type { Batch } from './game'

export function Guest({ guest, happy = false }: {guest: number, happy?: boolean}) {
  const fur = ['#ffc380','#fff9e9','#ffad62','#f6d4a2','#f9da9d','#f8cbcd','#b8b5c8','#ffedd8'][guest]
  const accent = ['#fa6485','#a695f9','#5cceb5','#7ec8ff'][guest%4]
  const bunny = guest%4 === 1
  const cat = guest%4 === 2
  const dog = guest%4 === 3
  return <Drawing viewBox="0 0 200 194" className="mb-guest">
    <path fill={fur} d="M40 191Q46 118 100 120Q154 118 160 191"/>
    {[0,1].map(side => <g key={side} transform={side ? 'translate(200 0) scale(-1 1)' : ''}>
      {bunny ? <>
        <path fill={fur} d="M48 80C-23-7 61-39 83 68Z"/>
        <path stroke="#ffb1b5" strokeWidth="16" d="M60 62Q50 29 39 23"/>
      </> : cat ? <><path fill={fur} d="M24 94L28 31Q32 19 44 26L87 54Z"/><path fill="#ff9390" stroke="none" d="M38 69L40 39L66 56Z"/></>
      : dog ? <path fill="#b47140" d="M47 151C-28 157 6 29 62 52Z"/>
      : <><circle cx="44" cy="60" r="32" fill={fur}/><circle cx="44" cy="60" r="17" fill="#ff9981" strokeWidth="3"/></>}
    </g>)}
    <path fill={fur} d="M18 111C22 21 178 21 182 111C192 189 8 189 18 111Z"/>
    {cat && <path d="M28 115l-21-3m21 12l-19 4m163-13l21-3m-21 12l19 4M100 50v12M83 52l2 8m32-8l-2 8"/>}
    <ellipse cx="100" cy="128" rx="30" ry="22" fill="#fff4d9" stroke="none"/>
    {[64,136].map(x => <g key={x}>
      <ellipse cx={x === 64 ? 48 : 152} cy="125" rx="13" ry="8" fill="#ff8a8c" stroke="none"/>
      {happy ? <path d={`M${x-9} 108q8-16 18 0`} strokeWidth="6"/> : <g className="mb-eyes">
        <ellipse cx={x} cy="104" rx="9" ry="12" fill="#48211d" stroke="none"/>
        <circle cx={x-2} cy="100" r="3.7" fill="white" stroke="none"/>
      </g>}
    </g>)}
    <path fill="#532622" d="M94 117q6-4 12 0q-6 10-12 0Z"/>
    {happy && <path fill="#fd7583" d="M88 129H112Q100 154 88 129Z"/>}
    <path d="M86 125q6 10 14-1q8 11 14 1"/>
    <g transform="translate(148 59) rotate(20)" fill={accent}>
      <path d="M0-5Q-34-34-28 2Q-27 25 0 6Q31 26 28-5Q27-26 0-5Z"/>
      <circle r="10"/><path stroke="#fff" d="M-20-9l4 2"/>
    </g>
    <path fill={accent} d="M60 161Q99 176 140 161V191H60Z"/>
    {[47,153].map(x => <g key={x} transform={`translate(${x} 179)`}>
      <rect x="-23" y="-14" width="46" height="26" rx="13" fill={fur}/><path d="M-7 11v-6M6 11v-6" strokeWidth="3"/>
    </g>)}
  </Drawing>
}

export function Bowl({ batch }: {batch: Batch}) {
  return <Drawing viewBox="0 0 240 190" className="mb-bowl">
    <ellipse cx="120" cy="169" rx="98" ry="15" fill="#ae4e232e" stroke="none"/>
    <rect x="70" y="150" width="100" height="26" rx="11" fill="var(--bowl)"/>
    <ellipse cx="120" cy="91" rx="104" ry="30" fill="var(--bowl)"/>
    <ellipse cx="120" cy="91" rx="98" ry="25" fill="#592d2544" stroke="none"/>
    <g className="mb-whisk" key={batch.stirs}>
      <g transform="translate(152 68) rotate(41)">
        <path fill="#ff8da1" d="M-9-4V-65a9 9 0 0 1 18 0V-4Z"/><path stroke="#ffece9" d="M-3-62v25"/>
        <rect x="-10" y="-13" width="20" height="15" rx="4" fill="#ffe17c"/>
        <path d="M0 2C-66 49-13 77 0 65C31 71 48 38 0 2C-16 25-11 61 0 65Q21 58 0 2Z" fill="#fffbec90"/>
      </g>
    </g>
    {!batch.baking && batch.added.length > 0 && <ellipse cx="120" cy="99" rx="93" ry={17+batch.stirs*3} fill="#ffe197" stroke="#c68b50"/>}
    {!batch.stirs && batch.added.map((item,i) =>
      <g key={item} transform={`translate(${[69,132,41,105,152,82][i]} ${[56,56,66,49,65,44][i]}) scale(.48)`}>
        <g className="mb-drop"><IngredientArt nested item={item}/></g>
      </g>)}
    <path d="M16 91Q25 172 120 170Q215 172 224 91Q120 126 16 91Z" fill="var(--bowl)"/>
    <path d="M22 106Q56 168 163 158Q203 153 219 108Q204 169 120 168Q36 168 22 106" fill="#872f301f" stroke="none"/>
    <path fill="var(--bowl)" d="M16 82C34 109 206 109 224 82Q237 89 222 101C184 122 56 122 18 101Q3 89 16 82Z"/>
    <path stroke="#fff" strokeWidth="6" d="M29 94l13 5M51 101l2 1M47 119l8 10"/>
    <g stroke="none" fill="#512825"><ellipse cx="92" cy="135" rx="5" ry="7"/><ellipse cx="148" cy="135" rx="5" ry="7"/></g>
    <path d="M111 137q9 13 18 0"/><path stroke="#fb8394" strokeWidth="8" d="M77 143h8m70 0h8"/>
  </Drawing>
}

export function Oven({ batch, ready }: {batch: Batch, ready: boolean}) {
  return <Drawing viewBox="0 0 270 232" className="mb-oven">
    <ellipse cx="135" cy="216" rx="132" ry="13" stroke="none" fill="#ae4e2338"/>
    <path fill="#955140" d="M29 192H67V221H29ZM203 192H241V221H203Z"/>
    <rect x="7" y="13" width="256" height="199" rx="34" fill="var(--icing)"/>
    <path d="M11 166Q12 197 49 197H220Q255 197 259 167Q264 210 227 210H43Q8 208 11 166" stroke="none" fill="#ad325938"/>
    <path stroke="white" strokeWidth="6" d="M20 42Q24 25 42 25H63M74 25h3"/>
    <rect x="25" y="76" width="220" height="113" rx="23" fill="#fff4d7"/>
    <rect x="36" y="87" width="198" height="90" rx="16" fill={batch.baking ? ready ? '#ffe879' : '#ffa45a' : '#654047'}/>
    <path stroke="#ffdac255" d="M52 105L89 105M45 158H225M45 166H225"/>
    <path fill="#fff2dc22" stroke="none" d="M97 90L48 173H79L130 90ZM144 90L93 173H106L159 90Z"/>
    <rect x="58" y="66" width="154" height="18" rx="9" fill="#ffd476"/>
    <path stroke="#fff4c4" d="M69 72h123"/>
    {[62,208].map(x => <g key={x}><circle cx={x} cy="46" r="17" fill="#ffefcb"/><path d={`M${x} 37l-2 8`}/></g>)}
    <rect x="99" y="29" width="72" height="31" rx="12" fill="#64373d"/>
    {[116,135,154].map((x,i) => <circle key={x} cx={x} cy="44" r="5" stroke="none" fill={ready ? '#8aff88' : ['#ff7b83','#ffcd51','#fff0ad'][i]}/>)}
    {batch.baking ? <g transform="translate(98 90) scale(.76)"><g className="mb-rise"><Treat nested id={batch.order.id}/></g></g> :
      <g transform="translate(135 131)"><path fill="var(--icing)" stroke="#ffdbc5" d="M0 21C-48-9-15-31 0-11C15-31 48-9 0 21Z"/><path stroke="#ffe6a8" d="M-45-10v11m-5-6h10m88 8v12m-5-6h10"/></g>}
  </Drawing>
}

export function Coin() {
  return <Drawing className="mb-coin"><circle cx="50" cy="50" r="45" fill="#ffc027" strokeWidth="8"/>
    <circle cx="50" cy="50" r="32" fill="#ffda46" stroke="#e99015" strokeWidth="6"/>
    <path fill="#ffa31c" stroke="#ef9012" d="M50 26l8 15 16 2-12 12 3 16-15-8-15 8 3-16-12-12 16-2Z"/>
    <path stroke="#fff7be" strokeWidth="7" d="M23 31l9-9"/></Drawing>
}

export function Book() {
  return <Drawing><path fill="#ff96ac" d="M7 22Q28 14 50 29Q72 14 93 22V86Q71 78 50 90Q29 78 7 86Z"/>
    <path fill="#fffae6" d="M14 12Q37 8 50 23Q63 8 86 12V73Q62 68 50 82Q38 68 14 73Z"/>
    <path d="M50 23V82M60 34h16M60 45h16M60 56h10"/><path fill="#ff7794" d="M32 55Q10 30 32 36Q54 30 32 55Z"/></Drawing>
}
