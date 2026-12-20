import { palette, type Kind } from './house'

const ink = '#493052'
const wood = '#c78055'
const gold = '#ffd45b'
const white = '#fff9ec'
const pink = '#ff789e'
const mint = '#4cdac3'
const sky = '#80dcff'
const star = 'M50 11L62 36L90 41L69 61L74 89L50 76L26 89L31 61L10 41L38 36Z'

function drawing(kind: Kind, c: string) {
  const box = (x:number,y:number,w:number,h:number,fill=c,r=5) =>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill}/>
  const dot = (x:number,y:number,r:number,fill=c) => <circle cx={x} cy={y} r={r} fill={fill}/>
  const path = (d:string,fill='none') => <path d={d} fill={fill}/>
  const legs = path('M18 74V91M82 74V91')
  const feet = <g strokeWidth="6">{legs}</g>
  const starlet = <path d={star} fill={gold} transform="translate(35 30) scale(.3)"/>
  const eyes = <g fill={ink} stroke="none">
    <ellipse cx="36" cy="52" rx="4" ry="5"/><ellipse cx="64" cy="52" rx="4" ry="5"/>
    {dot(28,59,4,'#ffa3ad')}{dot(72,59,4,'#ffa3ad')}
    <path d="M45 59Q50 66 55 59" stroke={ink} fill="none"/>
  </g>
  const bed = <>{box(5,41,12,47,wood)}{box(14,52,34,13,white)}{box(9,62,86,21)}{box(40,57,54,21)}{path('M51 59V77',white)}</>
  switch(kind) {
    case 'Sofa':
    case 'Chair': return <g transform={kind==='Chair' ? 'translate(14 -15) scale(.72 1.18)' : ''}>
      {feet}{box(10,28,80,51,c,15)}{box(16,36,34,28,white,9)}{box(50,36,34,28,white,9)}
      {box(7,62,86,22)}{box(3,51,16,31,c,8)}{box(81,51,16,31,c,8)}
      {path('M22 72H78')}
    </g>
    case 'Bed': return <>{feet}{bed}</>
    case 'Bunk beds': return <>{feet}{bed}<g transform="translate(0 -42)">{bed}</g>{path('M10 30V68M90 30V68M60 40V93M75 40V93M60 53H75M60 68H75M60 83H75')}</>
    case 'Table':
    case 'Desk': return <>{box(11,55,10,38,wood)}{box(79,55,10,38,wood)}{box(4,45,92,13)}
      {kind==='Desk' && <>{box(52,58,37,23)}{dot(71,69,3,gold)}</>}</>
    case 'Lamp': return <>{box(46,36,8,51,wood)}{box(27,83,46,9)}{path('M15 51L30 12H70L85 51Z',c)}{path('M67 51V64')}{dot(67,65,4,gold)}</>
    case 'Rug': return <><ellipse cx="50" cy="76" rx="47" ry="18" fill={c}/><ellipse cx="50" cy="76" rx="36" ry="12" fill="none" stroke={white} strokeDasharray="5 4"/></>
    case 'Books': return <>{box(13,9,74,84)}{[16,40,65].map(y=><g key={y}>
      {box(19,y,62,19,white,1)}{[pink,mint,gold,sky,c].map((f,i)=><rect key={i} x={20+i*10} y={y+i%2*4} width="10" height={19-i%2*4} fill={f} strokeWidth="2"/>)}</g>)}</>
    case 'Wardrobe':
    case 'Fridge': return <>{box(19,7,62,86,c,9)}{kind==='Fridge' ? <>{path('M19 37H81M29 22V29M29 45V60')}{dot(62,19,6,gold)}</> :
      <>{path('M50 8V91')}{dot(42,48,3,gold)}{dot(58,48,3,gold)}{box(14,5,72,9)}</>}</>
    case 'Stove': return <>{box(12,28,76,63)}{box(22,51,56,30,ink)}{path('M17 27V22H39V27M61 27V22H83V27')}{[26,41,72].map(x=><circle key={x} cx={x} cy="39" r="4" fill={white}/>)}</>
    case 'Bath': return <>{feet}{path('M15 49V23Q15 8 31 21L31 26')}{path('M9 55Q12 93 50 84Q88 93 91 55Z',c)}{box(5,47,90,10,white)}{dot(65,38,8,sky)}{dot(77,26,5,sky)}</>
    case 'Sink': return <>{box(16,49,68,42)}{path('M50 50V91M43 63H35M65 63H57M44 42V23Q60 14 60 32')}{box(8,39,84,16,white)}</>
    case 'TV': return <>{path('M33 91L41 75M67 91L59 75')}{box(6,21,88,56)}{box(13,28,74,41,ink)}{path('M44 37L64 49L44 61Z',white)}</>
    case 'Fireplace': return <>{box(14,34,72,58)}{box(28,47,44,45,ink,13)}{path('M50 88Q25 84 47 64L46 74L57 53Q78 87 50 88Z',gold)}{box(7,24,86,13,wood)}</>
    case 'Window':
    case 'Curtains': return <>{box(12,12,76,77,white)}{box(19,19,62,62,sky)}{dot(64,33,8,gold)}{path('M50 19V81M19 50H81')}{box(9,82,82,9)}
      {kind==='Curtains' && path('M6 10H94V90H73L79 56Q56 43 50 20Q44 43 21 56L27 90H6Z',c)}</>
    case 'Flowers':
    case 'Plant': return <>{path('M50 76V31M50 67L21 40M50 67L77 40')}
      {[24,50,76].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?26:43})`}>
        {kind==='Plant' ? <ellipse rx="13" ry="21" transform={`rotate(${(i-1)*42})`} fill="#54c685"/> :
          <>{dot(0,0,14,i===1?pink:c)}{dot(0,0,6,gold)}</>}</g>)}
      {path('M28 66H72L65 92H35Z',c)}{box(24,61,52,10)}</>
    case 'Painting': return <>{box(8,17,84,64)}{box(15,24,70,50,sky)}{dot(65,38,8,gold)}{path('M15 65L39 38L61 65L70 53L85 68V74H15Z',mint)}</>
    case 'Clock': return <>{dot(50,50,37)}{dot(50,50,29,white)}{path('M50 28V50L65 56')}</>
    case 'Mirror': return <><ellipse cx="50" cy="50" rx="32" ry="43" fill={c}/><ellipse cx="50" cy="50" rx="24" ry="34" fill="#dcf6ff"/>{path('M39 49L56 32M44 61L62 43')}</>
    case 'Bunting': return <>{path('M3 27Q50 62 97 27')}{[c,gold,mint,pink,c].map((f,i)=><path key={i} d="M-9 0L0 23L9 0Z" fill={f} transform={`translate(${14+i*18} ${44-(i-2)**2*2.5}) rotate(${(2-i)*15})`}/>)}</>
    case 'Piano': return <>{feet}{box(8,23,84,54)}{box(12,51,76,21,white,1)}{[24,36,48,60,72].map(x=><path key={x} d={`M${x} 52v18m0 -18v10h4V52`} fill={ink}/>)}</>
    case 'Castle': return <>{box(12,42,76,50)}{[22,50,78].map(x=><g key={x} transform={`translate(${x} ${x===50?0:13})`}>{box(-11,31,22,39,white)}{path('M-15 31L0 7L15 31Z',c)}{box(-4,39,8,14,sky)}</g>)}{box(40,67,20,25,wood,8)}</>
    case 'Tent': return <>{path('M39 6L91 89H9L61 6')}{path('M50 22L93 89H7Z',c)}{path('M50 48L70 89H30Z',white)}</>
    case 'Slide': return <>{path('M8 89L22 27H41V89M16 57H41M11 74H41')}{path('M19 20H44Q59 78 92 74V87Q56 97 34 32H19Z',c)}</>
    case 'Blocks': return <>{box(14,55,36,36)}{box(50,55,36,36,mint)}{box(32,19,36,36,gold)}{starlet}{dot(32,73,8,white)}</>
    case 'Easel': return <>{path('M17 95L50 6L83 95M50 6V85')}{box(15,19,70,51,white)}{dot(37,42,12)}{dot(60,51,10,mint)}</>
    case 'Aquarium': return <>{box(9,25,82,58,sky)}{path('M24 42L39 51Q61 30 72 53Q53 73 39 58L24 67Z',c)}{dot(60,51,2,ink)}{box(7,77,86,10)}</>
    case 'Swing': return <>{path('M23 6V72M77 6V72')}{box(11,70,78,12)}</>
    case 'Rainbow': return <>{[pink,gold,mint,sky,c].map((f,i)=><path key={i} d={`M${7+i*8} 73a${43-i*8} ${43-i*8} 0 0 1 ${86-i*16} 0`} strokeWidth="9" stroke={f} fill="none"/>)}{dot(20,73,13,white)}{dot(80,73,13,white)}</>
    case 'Cloud': return <>{path('M23 76C-6 76 1 37 23 42C27 8 73 11 73 40C102 33 105 77 78 76Z',c)}{eyes}</>
    case 'Moon': return <>{path('M59 8C-12 7 5 113 82 80Q22 68 59 8Z',c)}<path d={star} fill={gold} transform="translate(49 15) scale(.48)"/></>
    case 'Crystal': return <>{path('M50 93L17 72L10 32L36 44L50 5L64 44L91 29L82 71Z',c)}{path('M36 44L50 93L64 44L50 31Z',white)}</>
    case 'Mushroom': return <>{box(33,40,34,51,white,12)}{path('M8 52C9 -7 91 -7 92 52Q50 67 8 52Z',c)}{dot(32,33,9,white)}{dot(65,37,7,white)}</>
    case 'Candy': return <>{box(46,47,8,48,white)}{dot(50,37,31)}<path d="M50 37C37 29 59 17 65 34S34 67 28 36Q27 19 45 12" stroke={white} strokeWidth="7" fill="none"/></>
    case 'Rocket': return <>{path('M31 49L10 86L50 75L90 86L69 49Z',c)}{path('M50 5Q19 30 33 78H67Q81 30 50 5Z',white)}{dot(50,43,12,sky)}{path('M40 79L50 96L60 79Z',gold)}</>
    case 'Treasure': return <>{box(10,25,80,62,wood,14)}{box(10,51,80,36)}{box(41,43,18,22,gold)}{dot(50,54,3,ink)}</>
    case 'Whale': return <>{path('M77 50Q92 22 98 37L94 56Q90 85 40 82C-10 81 0 20 43 23Q71 24 77 50Z',c)}{eyes}</>
    default: return <>
      {kind==='Kitty' && path('M18 47L15 12L50 37L85 12L82 47Z',c)}
      {kind==='Alien' && <>{path('M50 35V12')}{dot(50,12,8,gold)}</>}
      {kind==='Dragon' && path('M22 36L16 8L42 27L50 11L62 27L84 8L77 36Z',gold)}
      {kind==='Bear' && <>{dot(22,31,15)}{dot(78,31,15)}</>}
      {kind==='Bunny' && <>{box(23,3,19,44,c,10)}{box(58,3,19,44,c,10)}</>}
      {box(16,26,68,56,c,26)}
      {kind==='Puppy' && <>{box(7,25,19,40,wood,10)}{box(74,25,19,40,wood,10)}</>}
      {kind==='Unicorn' && <>{path('M40 30L50 4L60 30Z',gold)}{dot(72,30,10,pink)}</>}
      {eyes}{box(20,75,24,15,c,8)}{box(56,75,24,15,c,8)}
    </>
  }
}

export function Art({kind, color}: {kind:Kind, color:number}) {
  return <svg viewBox="0 0 100 100" aria-hidden="true" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {drawing(kind,palette[color])}
  </svg>
}
