import { balls, shades, type Paint, type Outfit } from './snow'

const ink = '#302b59'
const honey = '#ffcd48'
const rose = '#ff547f'
const star = 'M0 -12L4 -4L13 -3L6 4L8 12L0 8L-8 12L-6 4L-13 -3L-4 -4Z'
const heart = 'M0 10C-24 -5 -7 -15 0 -6C7 -15 24 -5 0 10Z'
const sides = [-1, 1]

export function Ball({ r }: { r: number }) {
  return <g strokeWidth="0">
    <circle r={r} fill="#c3deff" stroke="#515486" strokeWidth="3"/>
    <circle r={r*.91} cy={-r*.07} cx={-r*.04} fill="#f8fdff"/>
    <path d={`M${-r*.7} ${-r*.36}q${r*.14} ${-r*.3} ${r*.52} ${-r*.42}`} fill="none" stroke="white" strokeWidth={r*.1}/>
    <circle cx={r*.56} cy={r*.45} r={r*.055} fill="#d6eaff"/>
    <circle cx={r*.43} cy={r*.55} r={r*.03} fill="#d6eaff"/>
  </g>
}

function Hat({ n, color }: { n: number, color: string }) {
  if (!n) return null
  if (n === 3) return <g transform="translate(205 44) rotate(10)">
    <path d="M-29 4L-37 -25L-14 -13L0 -36L14 -13L37 -25L29 4Z" fill={color}/>
    <path d={heart} fill={rose} transform="translate(0 -9) scale(.7)"/>
  </g>
  if (n === 4) return <g fill={color}>
    <path d="M149 86C143 7 257 7 251 86" strokeWidth="9" fill="none"/>
    {[153,247].map(x => <ellipse key={x} cx={x} cy="85" rx="14" ry="20"/>)}
  </g>
  return <g transform="translate(200 60) rotate(-7)" fill={color}>
    {n === 1 && <circle cy="-40" r="13" fill="white"/>}
    {sides.map(s => <g key={s} transform={`scale(${s} 1)`}>
      {n === 2 && <path d="M17 -29Q49 -65 43 -6L22 -8Z"/>}
      {n === 5 && <ellipse cx="18" cy="-37" rx="10" ry="24" fill="white" transform="rotate(14 18 -37)"/>}
    </g>)}
    <path d="M-43 -6C-41 -54 41 -54 43 -6Z"/>
    <path d="M-30 -15Q-22 -24 -14 -15T2 -15T18 -15T34 -15" fill="none" stroke="white" strokeWidth="5"/>
    <rect x="-48" y="-9" width="96" height="17" rx="8"/>
    <path d={star} fill={honey} transform="translate(22 -1) scale(.72)" strokeWidth="2"/>
  </g>
}

function Face({ Eyes: eyes, Nose: nose, Smile: smile, tint }: Outfit & { tint: Paint }) {
  return <g transform="translate(200 85)" fill={tint.Eyes} stroke={tint.Eyes} strokeWidth="3">
    {sides.map(s => <g key={s} transform={`translate(${s*20} 0)`}>
      <ellipse cy="11" cx={s*6} rx="9" ry="5" fill="#ffb4c2" stroke="none"/>
      {eyes === 1 || (eyes === 2 && s === 1) ? <path d="M-6 1Q0 -9 6 1" fill="none"/> :
        eyes === 3 ? <path d={heart} fill={tint.Eyes} transform="scale(.76)" stroke="none"/> :
          <g stroke="none"><ellipse rx="5" ry="7"/><circle cx="-1" cy="-3" r="2.2" fill="white"/></g>}
      {eyes === 4 && <circle r="14" fill="none"/>}
      {eyes === 5 && <path d="M-16 -7H16Q15 13 0 11Q-15 13 -16 -7"/>}
      {eyes === 5 && <path d="M-9 2L-4 -3" stroke="white"/>}
    </g>)}
    {eyes >= 4 && <path d="M-6 -3H6"/>}
    <g transform="translate(0 5)" stroke={ink} strokeWidth="2">
      {nose === 1 && <path d="M-3 -4Q-10 1 -3 6L16 1Z" fill={tint.Nose}/>}
      {(nose === 2 || nose === 4) && <circle r="6" fill={tint.Nose}/>}
      {(nose === 3 || nose === 5) && <path d={nose === 3 ? heart : star} transform="scale(.62)" fill={tint.Nose}/>}
    </g>
    <g transform="translate(0 19)" fill="none" stroke={smile === 2 ? ink : tint.Smile}>
      {smile === 1 && <path d="M-10 -1Q0 10 10 -1"/>}
      {smile === 2 && <path d="M-11 -2Q0 1 11 -2Q0 20 -11 -2" fill={tint.Smile}/>}
      {smile === 3 && <path d="M-10 0Q-6 8 0 0Q6 8 10 0"/>}
      {smile === 4 && <circle r="5" fill={tint.Smile}/>}
      {smile === 5 && [-2,-1,0,1,2].map(x => <circle key={x} cx={x*7} cy={5-x*x*2} r="1" fill={tint.Smile}/>)}
    </g>
  </g>
}

function Wrap({ n, color }: { n: number, color: string }) {
  if (!n) return null
  return <g transform="translate(200 125)" fill={color}>
    {n === 4 && <path d="M-36 0Q-70 29 -67 72Q-16 51 0 8Q16 51 67 72Q70 29 36 0Z"/>}
    {n === 2 || n === 5 ? <>
      {n === 5 && <path d="M-6 0L-37 39L-20 36L-14 46L0 8L14 46L20 36L37 39L6 0Z"/>}
      <path d="M0 3Q-43 -27 -31 19Q-26 26 0 9Q26 26 31 19Q43 -27 0 3Z"/>
      <circle cy="6" r="9" fill={honey}/>
    </> : <>
      {n !== 4 && <g transform="rotate(-14 26 4)">
        <rect x="17" y="5" width="21" height="54" rx="5"/>
        <path d="M19 39H36M19 49H36" stroke="white" strokeWidth="5"/>
      </g>}
      <path d="M-40 -6Q0 4 40 -6Q53 -3 44 10Q0 25 -44 10Q-53 -3 -40 -6Z"/>
      {[-30,-15,0,15,30].map(x => <g key={x} transform={`translate(${x} ${8-x*x*.004})`}>
        {n === 1 ? <path d="M-2 -6L2 6" stroke="white" strokeWidth="6"/> : <circle r="3" fill="white" stroke="none"/>}
      </g>)}
    </>}
  </g>
}

function Arms({ n, color }: { n: number, color: string }) {
  if (!n) return null
  return <g fill={color}>
    {n >= 3 && <path d="M295 139L318 65" strokeWidth="4"/>}
    {sides.map(s => <g key={s} transform={`translate(200 165) scale(${s} 1)`}>
      {n === 1 ? <path d="M41 0L80 -18L99 -46M80 -18L111 -22" fill="none" stroke={color} strokeWidth="7"/> :
        <>
          <path d="M41 0L86 -21" fill="none" stroke="#734765" strokeWidth="7"/>
          <g transform="translate(80 -18) rotate(55)">
            <path d="M-10 0L-18 -12Q-23 -23 -12 -20V-26C-12 -43 13 -43 13 -26Q15 -10 9 0Z"/>
            <rect x="-13" y="-4" width="26" height="10" rx="4" fill="white"/>
          </g>
        </>}
    </g>)}
    {n === 3 && <path d={star} transform="translate(319 61) scale(1.75)" fill={honey} strokeWidth="2"/>}
    {n === 4 && <g transform="translate(318 47) rotate(12)"><ellipse rx="24" ry="32"/><path d="M-13 -11L-10 -16" stroke="white" strokeWidth="6"/></g>}
    {n === 5 && <path d="M316 63L358 88L309 93Z"/>}
  </g>
}

export function Snowman({ count, outfit, color, tints, stack = balls }: {
  count: number, outfit: Outfit, color?: string, tints?: Paint, stack?: typeof balls
}) {
  const attach = (i: number) =>
    `translate(200 ${stack[i].y}) scale(${stack[i].r / balls[i].r}) translate(-200 ${-balls[i].y})`
  const tint = shades(outfit, tints, color)
  const n = outfit.Buttons
  return <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    {count === 3 && <g transform={attach(1)}><Arms n={outfit.Arms} color={tint.Arms}/></g>}
    {stack.slice(0,count).map(({ y, r }) => <g key={y} transform={`translate(200 ${y})`}><Ball r={r}/></g>)}
    {count === 3 && <>
      {n > 0 && [162,191,230,263].map(y => <g key={y} transform={attach(y < 220 ? 1 : 0)}>
        <g transform={`translate(200 ${y}) scale(.8)`} fill={tint.Buttons}>
        {n === 1 ? <circle r="9"/> : n === 4 ? <>
          <circle r="11"/><path d="M-5 -6L5 6M-5 6L5 -6" stroke="white"/>
        </> : <path d={n === 2 ? heart : n === 3 ? star : 'M0 -12L10 0L0 12L-10 0Z'}/>}
        </g>
      </g>)}
      <g transform={`translate(200 ${stack[2].y + stack[2].r*.76}) scale(${Math.min(stack[2].r, stack[1].r)/49}) translate(-200 -125)`}>
        <Wrap n={outfit.Scarf} color={tint.Scarf}/>
      </g>
      <g transform={attach(2)}>
        <Face {...outfit} tint={tint}/>
        <Hat n={outfit.Hats} color={tint.Hats}/>
      </g>
    </>}
  </g>
}
