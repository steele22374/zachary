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
    // Space and Orbit
    case 'Control panel': return <>
      {feet}{box(12,9,76,54,c,9)}{box(19,16,62,36,ink)}
      <path d="M23 36H31L38 24L46 45L52 34H60" stroke={mint} fill="none"/>
      {dot(69,30,7,gold)}{path('M12 56H88L97 78H3Z',white)}
      {box(12,62,31,10,sky)}{dot(54,67,5,pink)}{dot(68,67,5,mint)}{dot(82,67,5,gold)}
    </>
    case 'Space suit':
    case 'Dive suit': return <>
      {box(12,44,76,27,c,13)}{box(27,60,19,34,c)}{box(54,60,19,34,c)}
      {box(25,33,50,42,kind==='Space suit'?white:gold,10)}
      {dot(50,29,25,c)}{box(30,16,40,25,ink,12)}
      <path d="M37 29Q38 22 48 22" stroke={sky} fill="none" strokeWidth="5"/>
      {kind==='Dive suit'?<>{path('M50 40Q89 82 89 21')}{dot(50,40,8,sky)}{box(14,86,32,9)}{box(54,86,32,9)}</>:
       <>{box(35,54,30,14,sky)}{dot(43,61,3,pink)}{path('M54 61H60')}</>}
    </>
    case 'Robot': return <>
      {path('M50 9V24')}{dot(50,9,6,pink)}{box(9,28,82,18,gold)}
      {box(28,72,17,21)}{box(55,72,17,21)}{box(15,52,70,20,c,10)}
      {box(27,45,46,37,white,9)}{box(15,17,70,39,c,13)}{box(23,24,54,25,ink,10)}
      {dot(36,36,5,mint)}{dot(64,36,5,mint)}{path('M50 76C23 57 48 56 50 63C57 52 75 62 50 76Z',pink)}
    </>
    case 'Moon rover':return <>
      {box(18,35,51,29,white)}{box(25,40,34,16,sky)}{path('M73 60V22L87 17')}{dot(86,17,7,gold)}
      {box(7,56,86,21)}{[20,50,80].map(x=><g key={x}>{dot(x,77,13,ink)}{dot(x,77,6,white)}</g>)}
    </>
    case 'Sleep pod':return <>
      {feet}{box(4,27,92,52,c,25)}{box(12,33,76,37,sky,18)}{box(17,51,35,13,white)}
      {path('M42 45H85Q95 70 65 70H42Z',c)}{dot(71,56,5,mint)}
    </>
    case 'Pilot seat':return <>{box(42,68,16,20,ink)}{box(23,85,54,9)}{box(22,6,56,65,c,17)}{box(30,15,40,16,white)}{path('M31 32L50 57L69 32')}{box(19,56,62,18)}{box(9,46,16,26,sky)}{box(75,46,16,26,sky)}</>
    case 'Airlock':return <>{box(14,5,72,90,white,18)}{box(22,14,56,80,c,14)}{path('M50 14V94')}{dot(50,44,20,ink)}{dot(50,44,14,sky)}{box(36,68,28,9,gold)}</>
    case 'Radar':return <>{box(8,8,84,84,c,14)}{dot(50,50,35,ink)}<path d="M50 50V17A33 33 0 0 1 81 40Z" fill={mint}/><circle cx="50" cy="50" r="19" fill="none" stroke={mint}/>{dot(31,64,5,gold)}{dot(65,33,4,white)}</>
    case 'Star map':return <>{box(4,16,92,68)}{box(10,22,80,56,ink)}<path d="M19 61L36 37L54 54L75 31L79 67" stroke={sky} fill="none"/>{[[19,61],[36,37],[54,54],[75,31],[79,67]].map(([x,y])=><g key={x}>{dot(x,y,5,gold)}</g>)}</>
    case 'Telescope':return <>{path('M22 92L50 45L78 92M50 45V90')}<g transform="rotate(-23 50 40)">{box(6,34,26,14,ink)}{box(22,26,60,29)}{box(74,20,14,41,sky)}</g>{dot(50,55,8,gold)}</>
    case 'Jetpack':return <>{box(22,29,56,32,white)}{[28,72].map(x=><g key={x} transform={`translate(${x} 0)`}>{path('M-11 60L0 94L11 60Z',gold)}{box(-14,9,28,57,c,14)}{box(-14,42,28,13,pink)}</g>)}</>
    case 'Satellite':return <g transform="rotate(-24 50 50)">{box(4,39,92,31,sky)}{path('M17 39V70M83 39V70M4 54H96')}{box(35,28,30,50)}{path('M24 12Q50 56 76 12Z',white)}{dot(50,12,6,gold)}</g>
    case 'Moon rocks':return <>{path('M9 84L17 42L48 17L80 36L94 84Z',c)}{path('M17 42L51 51L80 36M51 51L61 84')}{dot(34,67,8,ink)}{dot(50,35,6,white)}{dot(75,57,5,ink)}</>
    case 'Holo globe':return <>{path('M39 77L15 41H85L61 77Z',sky)}{dot(50,37,31,c)}<ellipse cx="50" cy="37" rx="14" ry="31" fill="none" stroke={white}/><path stroke={white} d="M20 37H80"/>{box(14,76,72,15,ink)}{box(35,79,30,8,mint)}</>
    case 'Oxygen tank':return <>{path('M50 29V12Q90 4 85 66')}{box(24,20,52,74,c,19)}{box(24,47,52,23,white)}{dot(50,16,11,sky)}{path('M50 17L56 12M50 51V65M43 58H57')}</>
    case 'UFO':return <>{dot(50,45,30,sky)}{dot(50,47,18,mint)}{eyes}{path('M6 54Q50 42 94 54Q100 84 50 84Q0 84 6 54Z',c)}{dot(23,65,6,gold)}{dot(50,69,6,white)}{dot(77,65,6,gold)}</>
    // Treetop and Forest
    case 'Hammock':return <>{path('M7 15L18 91M93 15L82 91')}{path('M9 27Q50 74 91 27Q50 128 9 27Z',c)}{path('M20 40Q50 80 80 40')}</>
    case 'Stump table':return <>{path('M26 30L19 83Q50 95 81 83L74 30Z',wood)}{path('M35 41L31 71M61 61L63 87')}<ellipse cx="50" cy="32" rx="43" ry="17" fill={c}/><ellipse cx="50" cy="32" rx="24" ry="9" fill={gold}/></>
    case 'Leaf chair':return <>{feet}{path('M50 71Q-13 56 54 5Q108 44 50 71Z',c)}{path('M50 64L54 19M31 34L51 48L70 33')}{box(10,59,80,20,mint,10)}</>
    case 'Nest bed':return <>{box(15,35,70,35,c,17)}{box(25,31,32,18,white)}{path('M4 50Q50 66 96 50L82 81Q50 94 18 81Z',wood)}{path('M12 67L73 82M81 63L34 81M30 56L68 75')}</>
    case 'Log shelf':return <>{box(12,9,10,83,wood)}{box(78,9,10,83,wood)}{[36,76].map(y=><g key={y}>{box(4,y,92,12,c,6)}{box(26,y-21,14,21,white)}{box(40,y-27,14,27,gold)}{dot(68,y-10,9,mint)}</g>)}</>
    case 'Rope ladder':return <>{path('M25 6V94M75 6V94')}{[10,32,54,76].map(y=><g key={y}>{box(15,y,70,10)}</g>)}</>
    case 'Vine swing':return <>{path('M21 4V78M79 4V78')}{box(9,74,82,14,wood)}{path('M21 33Q3 36 6 14Q23 15 21 33M79 49Q93 49 94 30Q76 31 79 49',c)}</>
    case 'Acorn lamp':return <>{box(45,46,10,39,wood)}{box(24,82,52,10)}{dot(50,40,26,gold)}{path('M19 36Q20 14 46 14L53 5L59 9L56 15Q81 17 81 36Z',c)}</>
    case 'Birdhouse':return <>{box(20,33,60,56)}{path('M6 39L50 6L94 39L87 46L50 20L13 46Z',wood)}{dot(50,54,14,ink)}{box(33,72,34,8,gold)}</>
    case 'Owl':return <>{path('M16 12L36 25H64L84 12Q109 90 50 90Q-9 90 16 12Z',c)}{dot(34,46,16,white)}{dot(66,46,16,white)}{dot(34,46,6,ink)}{dot(66,46,6,ink)}{path('M42 59H58L50 71Z',gold)}</>
    case 'Firefly jar':return <>{box(20,22,60,72,sky,15)}{box(24,10,52,15)}{dot(37,43,7,gold)}{dot(62,55,9,c)}{dot(41,76,6,white)}{path('M32 29V34')}</>
    case 'Beehive':return <>{path('M8 10H91M50 10V25')}{box(27,21,46,64,gold,16)}{box(17,34,66,43,c,18)}{box(11,45,78,17,gold,9)}{dot(50,63,12,ink)}</>
    case 'Butterfly':return <>{path('M49 47C-4 -30 -10 59 24 56C-15 79 40 106 49 63C60 106 115 79 76 56C110 59 104 -30 49 47Z',c)}{dot(25,36,9,gold)}{dot(75,36,9,gold)}{path('M50 41L37 19M50 41L63 19')}{box(44,36,12,40,ink)}</>
    case 'Leaf garland':return <>{path('M6 19Q50 64 94 19')}{[15,38,62,85].map((x,i)=><g key={x} transform={`translate(${x} ${i===0||i===3?28:40})`}>{path('M0 0Q25 17 0 38Q-23 17 0 0Z',i%2?mint:c)}{path('M0 0V24')}</g>)}</>
    case 'Squirrel':return <>{path('M51 85C114 91 104 3 67 14C38 36 92 57 51 85Z',c)}{dot(40,70,23,wood)}{path('M13 43V12L31 24H46L60 12V46Z',wood)}{dot(36,43,25,wood)}{dot(26,41,4,ink)}{dot(45,41,4,ink)}{dot(36,53,7,white)}{dot(36,72,12,c)}</>
    case 'Flower box':return <>{[21,50,79].map((x,i)=><g key={x}>{path(`M${x} 66V33`)}{dot(x,i===1?24:34,14,i===1?pink:c)}{dot(x,i===1?24:34,5,gold)}</g>)}{box(10,60,80,29,wood)}{box(5,54,90,13)}</>
    // Mining and Cavern
    case 'Mine cart':return <>{dot(27,80,12,ink)}{dot(73,80,12,ink)}{path('M12 43L27 21L43 31L59 10L85 42Z',mint)}{path('M6 40H94L81 73H19Z',c)}{box(5,36,90,9,white)}{starlet}</>
    case 'Drill':return <>{path('M42 42L95 54L43 68Z',white)}{path('M60 47L55 65M73 50L69 62')}{box(6,26,21,55,ink)}{box(16,34,35,41)}{dot(32,53,8,gold)}</>
    case 'Pickaxe':return <g transform="rotate(36 50 50)">{box(44,9,12,87,wood)}{path('M5 40Q50 -12 95 40Q50 21 5 40Z',c)}{box(39,16,22,18,white)}</g>
    case 'Ore crate':return <>{dot(28,36,16,gold)}{dot(52,29,18,c)}{dot(73,37,15,sky)}{box(11,38,78,50,wood)}{path('M15 42L85 84M15 84L85 42')}{box(5,37,90,11,c)}</>
    case 'Hard hat':return <>{path('M12 67Q12 12 50 12Q88 12 88 67Z',c)}{box(5,64,90,14)}{dot(50,40,20,ink)}{dot(50,40,14,gold)}{dot(45,36,5,white)}</>
    case 'Lantern':return <>{dot(50,22,17,c)}{box(24,30,52,55,gold)}{box(16,23,68,14)}{box(16,77,68,14)}{path('M33 37V77M67 37V77')}{dot(50,59,11,white)}</>
    case 'Rail sign':return <>{box(44,9,12,86,wood)}{path('M9 20H71L94 42L71 64H9Z',c)}{path('M24 42H72M56 30L72 42L56 54')}</>
    case 'Lift':return <>{path('M33 7V27M67 7V27')}{box(13,22,74,68)}{box(21,32,58,48,ink)}<path d="M22 32L50 80L78 32M22 80L50 32L78 80" stroke={white} fill="none"/></>
    case 'Geode bed':return <>{path('M6 72L10 33L39 11L75 23L94 72Z',ink)}{path('M12 71L24 34L46 24L74 36L86 71Z',c)}{box(10,53,80,30,white,14)}{box(37,52,56,32,c,11)}</>
    case 'Stone seat':return <>{path('M16 89V32L30 13H71L84 31V89Z',c)}{path('M15 54H84L95 71H5Z',white)}{path('M31 16L42 26L37 37')}</>
    case 'Rock table':return <>{path('M33 40L23 89H77L67 40Z',ink)}{path('M5 43L17 24H80L95 43L83 57H15Z',c)}{path('M5 43H95M32 25L45 43L37 55')}</>
    case 'Gem lamp':return <>{path('M22 39L50 6L78 39L60 79H40Z',c)}{path('M22 39H78M50 6L39 39L50 78L61 39Z',white)}{box(22,75,56,15,wood)}</>
    case 'Fossil':return <>{path('M7 40L32 11L78 17L95 61L65 89L14 78Z',c)}<path d="M75 66C108 13 11 11 25 58C35 86 79 65 57 46Q45 38 43 54" stroke={white} strokeWidth="9" fill="none"/></>
    case 'Bat':return <>{path('M50 42L9 19L4 69Q17 52 28 76L50 60L72 76Q83 52 96 69L91 19Z',ink)}{path('M25 19L50 34L75 19V57Q50 92 25 57Z',c)}{eyes}</>
    case 'Lava pool':return <>{box(4,45,92,39,c,17)}{box(10,39,80,32,'#ff6a32',16)}{path('M22 56Q33 31 49 51T79 56',gold)}{dot(39,24,9,gold)}{dot(64,14,6,c)}</>
    case 'Glow caps':return <>{[24,68].map((x,i)=><g key={x} transform={`translate(${x} 85) scale(${i?1:.68})`}>{box(-8,-48,16,48,white)}{path('M-29 -38Q0 -109 29 -38Z',c)}{dot(0,-57,6,gold)}</g>)}</>
    // Reef and Ocean
    case 'Shell bed':return <>{path('M50 79C-38 39 23 -8 32 28Q50 -14 68 28C77 -8 138 39 50 79Z',c)}{path('M32 28L50 72L68 28')}{box(10,60,80,26,white,13)}{dot(50,72,11,pink)}</>
    case 'Coral chair':return <>{feet}<path d="M49 64V11M49 45Q16 45 16 19M49 50Q84 50 84 22" fill="none" stroke={c} strokeWidth="15"/>{box(10,58,80,20,gold,10)}</>
    case 'Pearl lamp':return <>{box(42,51,16,32)}{box(20,79,60,12)}{dot(50,34,28,white)}{dot(41,25,9,sky)}{path('M17 45Q50 51 83 45Q50 91 17 45Z',c)}</>
    case 'Kelp couch':return <>{[24,50,76].map(x=><g key={x}>{path(`M${x} 64q-26 -28 0 -47q26 19 0 47Z`,c)}</g>)}{box(7,55,86,28,mint,12)}{dot(15,55,12,c)}{dot(85,55,12,c)}</>
    case 'Bubble bath':return <>{feet}{dot(36,31,16,sky)}{dot(65,40,18,white)}{dot(74,12,8,mint)}{path('M6 46H94L81 82H19Z',c)}{box(5,43,90,10,white)}</>
    case 'Driftwood desk':return <>{feet}{path('M6 35Q30 24 52 34T94 31V51H6Z',wood)}{box(13,51,74,24)}{dot(50,63,6,white)}</>
    case 'Porthole':return <>{dot(50,50,44,c)}{dot(50,50,33,sky)}{path('M22 54Q41 40 52 56T80 54Q52 109 22 54Z',mint)}{dot(44,34,7,white)}{dot(60,42,4,white)}</>
    case 'Submarine':return <>{path('M14 59L4 36V81Z',gold)}{box(42,13,14,35)}{box(42,11,26,12,ink)}{box(13,33,83,49,c,22)}{dot(40,57,12,sky)}{dot(71,57,12,sky)}</>
    case 'Jellyfish':return <>{[26,50,74].map(x=><path key={x} d={`M${x} 55q-16 10 0 19t0 18`} stroke={c} strokeWidth="7" fill="none"/>)}{path('M9 62Q9 8 50 8Q91 8 91 62Q50 80 9 62Z',c)}{eyes}</>
    case 'Octopus':return <>{dot(50,42,34,c)}{[17,39,61,83].map(x=><g key={x}>{dot(x,76,12,c)}</g>)}{eyes}</>
    case 'Sea horse':return <>{path('M28 41C12 -4 96 -5 72 50C46 82 89 83 79 66C111 82 57 111 46 78L38 54H10V41Z',c)}{dot(43,29,6,ink)}{path('M70 55L89 49L78 31Z',gold)}</>
    case 'Clownfish':return <>{path('M66 48L94 22V78L66 59Z',c)}{box(6,24,72,54,c,27)}{path('M36 24Q25 51 36 78H49Q39 50 49 24Z',white)}{dot(21,45,6,ink)}</>
    case 'Anchor':return <>{dot(50,18,12,c)}{path('M45 29H55V79L79 65L73 56L95 53L89 78L82 73L50 95L18 73L11 78L5 53L27 56L21 65L45 79Z',c)}{box(23,35,54,10,gold)}</>
    case 'Coral fan':return <><path d="M50 82V17M50 62Q14 57 14 28M50 70Q86 70 86 43M32 56V16M68 64V29" fill="none" stroke={c} strokeWidth="12"/>{box(22,78,56,14,wood)}</>
    case 'Starfish':return <>{path(star,c)}{eyes}{dot(50,31,4,white)}</>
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
