import type { ReactNode } from 'react'
import type { Ingredient, Topping } from './game'

const cocoa = '#693628'
export function Drawing({ children, viewBox = '0 0 100 100', className, nested }: {
  children: ReactNode, viewBox?: string, className?: string, nested?: boolean
}) {
  return <svg width={nested ? 100 : undefined} height={nested ? 100 : undefined} viewBox={viewBox} aria-hidden="true" className={className} fill="none" stroke={cocoa}
    strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{children}</svg>
}

const heart = <path fill="#ff5479" d="M0 13C-29-6-10-19 0-8C10-19 29-6 0 13Z"/>
const star = <path fill="#ffe350" d="M0-15L5-5L16-4L8 4L10 15L0 10L-10 15L-8 4L-16-4L-5-5Z"/>
const berry = <g>
  <path fill="#ff505b" d="M-30 0C-36-38 36-38 30 0Q27 20 6 35Q0 39-6 35Q-27 20-30 0Z"/>
  <path fill="#9ddb57" d="M0-24Q-8-42-24-36L-17-24L-30-15Q-18-11-7-17L-2-7L9-17L26-14L19-25L24-35Q11-37 0-24Z"/>
  <path stroke="#fff29d" d="M-14 1v2M3 4v2M17-4v2M-4 19v2M11 15v2"/>
  <path stroke="#fff" strokeWidth="6" d="M-21-5l1-2"/>
</g>
const cherry = <g><path d="M-3 0Q-12-17 5-31"/><circle r="17" fill="#ff3f59"/><path d="M-10-4l4-5" stroke="white"/></g>
const chips = <g fill="#80432e">{[[24,59],[45,36],[77,45],[49,67],[72,72]].map(([x,y]) =>
  <g key={x} transform={`translate(${x} ${y})`}><path d="M-16 2Q-16-5 0-23C-4-13 17-8 16 3C15 18-16 18-16 2Z"/><path stroke="#c48760" d="M-9 2l4-6"/></g>)}</g>

export function IngredientArt({ item, nested }: {item: Ingredient, nested?: boolean}) {
  const bag = item === 'Flour' ? '#74cbff' : '#ff96b8'
  return <Drawing nested={nested}>{(() => {
    switch (item) {
      case 'Flour':
      case 'Sugar': return <>
        <path fill="#fffae9" d="M25 16H75L72 29Q88 53 84 85Q50 95 16 85Q12 53 28 29Z"/>
        <path fill={bag} d="M16 73Q53 82 84 73V85Q50 95 16 85ZM24 10H76L74 24H26Z"/>
        <path d="M31 29L26 39M67 29L72 39" stroke="#e8bc98"/>
        {item === 'Sugar' ? <g transform="translate(50 52)">{heart}</g> :
          <g stroke="#b56928" fill="#ffce5c" strokeWidth="3"><path d="M50 70V43Q32 57 50 59Q68 57 50 43M50 53Q28 37 36 56L50 63L64 56Q72 37 50 53M50 45Q39 38 50 30Q61 38 50 45Z"/></g>}
      </>
      case 'Egg': return <g transform="rotate(17 50 50)"><path fill="#ffc389" d="M17 55C18 29 36 8 50 8S82 29 83 55C87 104 13 104 17 55Z"/><path fill="#ffe1ae" stroke="none" d="M21 55C22 34 38 11 51 11Q69 13 73 49C75 85 18 88 21 55Z"/><path stroke="#fff" strokeWidth="8" d="M33 44Q34 36 42 29"/></g>
      case 'Butter': return <>
        <path fill="#a7edfa" d="M4 63L58 43L96 59V68L38 91L4 75Z"/>
        <path fill="#ffce42" d="M12 41L57 22L88 32V61L41 79L12 68Z"/>
        <path fill="#ffed88" d="M12 41L57 22L88 32L41 52Z"/><path d="M41 52V79M45 27L74 38V66"/><path stroke="#fff" d="M24 41l13-5"/>
      </>
      case 'Milk': return <>
        <path fill="#fffef6" d="M34 10H70V26L81 41V87H19V41L34 26Z"/><path fill="#78cfff" d="M34 10H70V23H34ZM19 41L34 23H70L55 41ZM19 67Q29 59 38 67T55 67H81V87H19Z"/>
        <path fill="#62b5f4" d="M55 41L70 23L81 41V87H55Z"/><path fill="#fff" d="M36 46Q17 70 36 70Q55 70 36 46Z"/>
      </>
      case 'Chips': return chips
      case 'Berries': return <><g transform="translate(66 47) rotate(22) scale(.87)">{berry}</g><g transform="translate(35 55) rotate(-15)">{berry}</g></>
      case 'Cream':
      case 'Cocoa':
      case 'Honey': return <>
        <rect x="17" y="24" width="66" height="65" rx="16" fill={item === 'Cream' ? '#fffbea' : item === 'Cocoa' ? '#ae6445' : '#ffb31b'}/>
        <rect x="20" y="11" width="60" height="17" rx="6" fill={item === 'Cream' ? '#91e2cd' : '#ffbd67'}/>
        <rect x="17" y="42" width="66" height="34" fill="#ffe5b6"/>
        <g transform="translate(50 58) scale(.8)">{item === 'Cream' ? heart : item === 'Honey' ? star : <ellipse rx="15" ry="12" fill="#86452e"/>}</g>
        <path stroke="white" d="M27 36h9"/>
      </>
      case 'Apple':
      case 'Lemon': return <>
        <path fill={item === 'Apple' ? '#ff5450' : '#ffdf37'} d="M50 28C10 7 1 55 26 82Q34 94 50 87C85 102 110 7 50 28Z"/>
        <path d="M50 31L45 12"/><path fill="#9bd44c" d="M50 22Q55 1 78 10Q73 27 50 22Z"/><path stroke="#fff" strokeWidth="7" d="M26 49l5-9"/>
      </>
      case 'Carrot': return <><path fill="#95db45" d="M55 37Q41 5 61 9L65 21Q88-5 80 23Q106 26 68 46Z"/><path fill="#ff9326" d="M10 90Q25 4 63 37Q96 74 10 90Z"/><path d="M29 51l11 8M53 76l-8-7"/></>
      case 'Cherries': return <><g transform="translate(30 63) scale(1.3)">{cherry}</g><g transform="translate(70 57) rotate(-45) scale(1.3)">{cherry}</g><path fill="#9bd44c" d="M42 22Q51 1 78 10Q73 27 42 22Z"/></>
    }
  })()}</Drawing>
}

export function ToppingArt({ item, nested }: { item: Topping, nested?: boolean }) {
  if (item === 'Berries' || item === 'Chips' || item === 'Cherries') return <IngredientArt nested={nested} item={item}/>
  return <Drawing nested={nested}>{item === 'Sprinkles' ?
    Array.from({length: 14}, (_,i) => <path key={i} strokeWidth="8" stroke={['#fb4669','#ffd037','#39bfce','#9c63db'][i%4]}
      transform={`translate(${17+i*29%68} ${20+i*17%64}) rotate(${i*79})`} d="M-5 0h10"/>)
    : [[27,60],[48,25],[74,65]].map(([x,y],i) => <g key={x} transform={`translate(${x} ${y}) rotate(${i*24-20}) scale(1.25)`}>{item === 'Hearts' ? heart : star}</g>)}</Drawing>
}

const cookie = <g>
  <circle r="34" fill="#e28b38"/><ellipse cy="-4" rx="34" ry="30" fill="#ffcd75"/>
  <path stroke="#fff3ac" d="M-24-14q3-8 12-10"/>
  {[[0,0],[-19,-6],[16,-13],[5,17],[-12,12],[23,4],[-2,-20]].map(([x,y]) =>
    <circle key={x} cx={x} cy={y} r="4" fill="#7a3d28" strokeWidth="2"/>)}
</g>
export function Treat({ id, topping, nested }: {id: number, nested?: boolean, topping?: Topping | null}) {
  const dark = id === 2 || id === 8
  const icing = id === 3 ? '#ffee86' : dark ? '#985038' : id === 6 ? '#fffae0' : '#ff9fc1'
  return <Drawing nested={nested}>
    {id === 0 ? <><g transform="translate(40 55)">{cookie}</g><g transform="translate(64 41) rotate(20) scale(.92)">{cookie}</g></>
    : id === 5 ? <>
      <ellipse cx="50" cy="56" rx="45" ry="32" fill="#e38029"/>
      <path fill="#ffbd47" fillRule="evenodd" d="M6 48a44 32 0 1 0 88 0a44 32 0 1 0-88 0M36 44a14 9 0 1 1 28 0a14 9 0 1 1-28 0"/>
      <path stroke="#fff7bf" d="M17 43q10-25 34-17M29 60q21 18 46-2"/>
    </> : id === 1 || id === 8 ? <>
      <path fill={dark ? '#905139' : '#ffd17a'} d="M12 58Q9 21 50 21Q91 21 88 58Z"/>
      <path fill={dark ? '#89d5ff' : '#ff789d'} d="M12 52Q20 47 31 54Q41 47 50 54Q59 47 69 54Q80 47 88 52L78 87Q50 98 22 87Z"/>
      <path stroke="#fff2c2" d="M30 62l4 20M50 62v22M70 62l-4 20"/>
      {dark ? <g transform="translate(9 -3) scale(.77)">{chips}</g> : <>
        <path fill={icing} d="M14 49Q5 35 27 30Q21 18 50 12Q80 11 73 29Q95 33 85 49Q49 57 14 49Z"/>
        <path d="M27 30Q42 36 64 26"/><g transform="translate(55 17) rotate(15) scale(.43)">{berry}</g>
      </>}
    </> : id === 4 || id === 7 ? <>
      <path fill="#df8234" d="M6 48H94L81 79Q50 91 19 79Z"/>
      <ellipse cx="50" cy="47" rx="44" ry="25" fill="#ffcc63"/>
      <ellipse cx="50" cy="45" rx="36" ry="18" fill="#ec5940"/>
      {id === 4 ? <path stroke="#ffde80" strokeWidth="7" d="M22 34l41 29M41 28l37 26M57 28L20 54M78 35L38 62"/> :
        [26,49,72].map(x => <g key={x} transform={`translate(${x} 41) scale(.8)`}>{cherry}</g>)}
    </> : <>
      <path fill={dark ? '#713925' : '#ec9a40'} d="M8 35H92V78Q51 96 8 78Z"/>
      <path stroke={dark ? '#b56144' : '#fff1ca'} strokeWidth="7" d="M13 60Q50 73 87 60"/>
      <path fill={icing} d="M8 35C8 8 92 8 92 35V50Q82 62 75 46Q65 39 60 52T42 48Q39 40 30 48T8 44Z"/>
      {dark ? <g transform="translate(20 -4) scale(.6)">{chips}</g> : id === 6 ? <g transform="translate(28 0) scale(.45)"><IngredientArt nested item="Carrot"/></g>
        : id === 9 ? <g transform="translate(50 20) scale(.62)">{berry}</g> : <path stroke="white" d="M20 31Q30 23 47 23"/>}
    </>}
    {topping && <g transform={`translate(20 ${id === 1 ? 0 : 4}) scale(.6)`}><ToppingArt nested item={topping}/></g>}
  </Drawing>
}
