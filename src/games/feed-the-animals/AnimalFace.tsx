import type { CSSProperties, ReactNode } from 'react'

const ink = '#35223a'
const cream = '#fff1cc'
const pink = '#f39392'
const gold = '#ffb536'
const coat = {
  Panda: '#fffaf1', Lion: '#ffbf42', Monkey: '#ae6139', Giraffe: '#ffcf54', Penguin: '#384361',
  Rabbit: '#fff9f4', Bear: '#b96e43', Elephant: '#a2b4d9', Squirrel: '#e17a36', Frog: '#84d84b',
  Cow: '#fffaf0', Pig: '#ffa9bc', Chicken: '#fff7dd', Horse: '#c17742', Sheep: '#66506a',
  Deer: '#db9053', Fox: '#ff7831', Owl: '#b7744c', Beaver: '#ad653b', Hedgehog: '#ffdaac',
  Dolphin: '#69cceb', Seal: '#d9e7f2', Otter: '#945938', Whale: '#6a92e7', Octopus: '#ff7888',
  Parrot: '#f45847', Tiger: '#ff9b31', Sloth: '#926754', Flamingo: '#ff8aa8', Lizard: '#76cc69',
  Zebra: '#fffaf6', Rhino: '#a29fc0', Gorilla: '#564862', Hippo: '#bd94cf', Camel: '#edaf66',
}
export type Species = keyof typeof coat

// Mirror paired features about the center of the 100-unit portrait.
function Pair({ children }: { children: ReactNode }) {
  return <>{children}<g transform="translate(100 0) scale(-1 1)">{children}</g></>
}

function Crown({ name }: { name: Species }) {
  const fur = coat[name]
  switch (name) {
    case 'Lion':
    case 'Hedgehog':
    case 'Sheep':
      return <g fill={name === 'Lion' ? '#da5928' : name === 'Sheep' ? '#fffaf0' : '#794331'}>
        {name === 'Hedgehog'
          ? <path d="M9 76 2 60 9 58 1 40 12 40 8 22 23 26 26 10 40 17 50 3 60 17 74 10 77 26 92 22 88 40 99 40 91 58 98 60 91 76Z"/>
          : <path d="M13 69Q-5 61 7 44Q-2 23 19 23Q23 3 40 12Q51 0 63 13Q81 5 83 24Q103 26 93 45Q105 62 88 71Q88 91 68 88Q50 104 32 88Q12 93 13 69Z"/>}
      </g>
    case 'Rabbit':
      return <Pair><ellipse cx="32" cy="26" rx="12" ry="24" fill={fur} transform="rotate(-16 32 26)"/>
        <path d="M28 12 34 31" stroke={pink} strokeWidth="8"/></Pair>
    case 'Elephant':
      return <Pair><ellipse cx="21" cy="52" rx="19" ry="30" fill={fur}/>
        <ellipse cx="19" cy="52" rx="11" ry="19" fill="#e695b0" stroke="none"/></Pair>
    case 'Giraffe':
    case 'Cow':
    case 'Deer':
      return <Pair>
        {name === 'Cow' ? <path d="M36 32Q16 35 19 10Q24 20 36 20Z" fill={cream}/> :
          <g stroke="#75422a" strokeWidth="7" fill="none">
            <path d="M39 31 32 9"/>
            {name === 'Deer' ? <path d="M36 20Q23 19 22 8M34 13 39 6"/> : <circle cx="32" cy="10" r="3"/>}
          </g>}
        <path d="M31 43Q6 48 4 25Q24 22 31 43Z" fill={fur}/>
      </Pair>
    case 'Chicken':
      return <path fill="#fa4746" d="M30 34Q15 8 38 16Q48 -9 58 14Q82 6 69 34Z"/>
    case 'Flamingo':
    case 'Parrot':
    case 'Camel':
    case 'Zebra':
    case 'Horse':
      return <>
        {name !== 'Flamingo' && name !== 'Parrot' && <Pair><path fill={fur} d="M19 43Q6 21 18 8Q34 17 33 35Z"/></Pair>}
        <path fill={name === 'Zebra' ? ink : name === 'Horse' ? '#6a3528' : fur}
          d="M34 31Q28 15 42 16L38 5Q55 6 60 15L68 11 65 32Z"/>
      </>
    case 'Fox':
    case 'Pig':
    case 'Owl':
    case 'Squirrel':
    case 'Rhino':
      return <Pair><path d="M13 48Q3 29 11 10Q26 11 38 31Z" fill={fur}/>
        <path d="M16 36 15 19 29 30Z" fill={name === 'Owl' ? ink : pink} stroke="none"/></Pair>
    case 'Whale':
      return <path stroke="#2288cd" fill="none" strokeWidth="6" d="M50 25Q45 1 30 14M50 25Q57 0 71 14M50 22V5"/>
    case 'Dolphin':
      return <path fill={fur} d="M36 30Q39 5 66 7Q55 16 64 30Z"/>
    case 'Frog':
      return <Pair><circle cx="29" cy="31" r="18" fill={fur}/></Pair>
    case 'Lizard':
      return <path d="M25 36 30 16 39 23 50 5 61 23 70 16 75 36Z" fill="#3d9771"/>
    case 'Octopus':
      return <Pair><path d="M38 70Q18 91 7 72Q-3 90 23 92Q43 99 47 79Z" fill={fur}/></Pair>
    case 'Penguin':
    case 'Seal':
    case 'Sloth':
      return null
    default:
      return <Pair><circle cx="22" cy="32" r={name === 'Hippo' ? 10 : 15} fill={name === 'Panda' ? ink : fur}/>
        <circle cx="22" cy="32" r="7" fill={name === 'Panda' ? '#62516b' : pink} stroke="none"/></Pair>
  }
}

function Markings({ name }: { name: Species }) {
  switch (name) {
    case 'Panda':
      return <Pair><ellipse fill={ink} cx="31" cy="54" rx="14" ry="16" transform="rotate(34 31 54)"/></Pair>
    case 'Cow':
      return <path fill="#504058" d="M12 53Q13 27 40 24Q54 39 37 56Q25 68 12 53Z"/>
    case 'Penguin':
    case 'Sloth':
    case 'Monkey':
    case 'Gorilla':
    case 'Parrot':
      return <>
        <path fill={name === 'Gorilla' ? '#b59ca4' : cream}
          d="M50 46C24 17 8 58 26 76Q50 96 74 76C92 58 76 17 50 46Z"/>
        {name === 'Sloth' && <Pair><path fill="#91604b" d="M15 64Q27 34 40 48Q47 60 20 71Z"/></Pair>}
      </>
    case 'Tiger':
    case 'Zebra':
      return <g fill={ink}>
        <path d="M31 28 42 24 41 41ZM45 23H55L50 45ZM58 24 69 28 59 41Z"/>
        <Pair><path d="M13 43 26 49 11 51ZM12 58 26 62 15 68Z"/></Pair>
      </g>
    case 'Fox':
    case 'Otter':
    case 'Lizard':
    case 'Whale':
    case 'Dolphin':
      return <path fill={cream} d="M13 59Q35 57 50 72Q65 57 87 59Q83 86 50 86Q17 86 13 59Z"/>
    case 'Squirrel':
      return <path d="M37 26Q50 20 63 26L57 42H43Z" fill={cream}/>
    case 'Giraffe':
    case 'Deer':
      return <g fill={name === 'Giraffe' ? '#b5692d' : cream}>
        <circle cx="50" cy="32" r="6"/><Pair><circle cx="33" cy="36" r="4"/><circle cx="20" cy="48" r="4"/></Pair>
      </g>
    case 'Owl':
      return <Pair><circle cx="33" cy="53" r="18" fill={cream}/><circle cx="33" cy="53" r="13" fill={gold}/></Pair>
    case 'Horse':
      return <path d="M41 24Q50 20 59 24L54 71H46Z" fill={cream}/>
    case 'Sheep':
      return <path fill="white" d="M17 39Q18 18 38 20Q51 9 65 21Q84 19 83 41Q71 48 62 39Q49 51 39 40Q29 46 17 39Z"/>
    case 'Elephant':
      return <path d="M40 34Q50 37 60 34M44 40H56" stroke="#6778ad" strokeWidth="3"/>
  }
}

function Snout({ name }: { name: Species }) {
  switch (name) {
    case 'Chicken':
    case 'Owl':
    case 'Penguin':
      return <path fill={gold} d="M38 66Q50 56 62 66L50 78Z"/>
    case 'Flamingo':
    case 'Parrot':
      return <><path fill={name === 'Parrot' ? gold : '#ffded1'} d="M35 68Q47 52 63 67Q67 83 46 89Q51 76 35 68Z"/>
        <path fill={ink} d="M49 80 62 75Q60 84 46 89Z"/></>
    case 'Elephant':
      return <><Pair><path fill="ivory" d="M39 68 27 85Q41 87 44 71Z"/></Pair>
        <path fill={coat.Elephant} d="M40 62Q31 97 57 94Q74 92 70 78L59 76Q58 85 55 80L57 62"/>
        <path d="M43 69H50M42 75H49" strokeWidth="2"/></>
    case 'Frog':
    case 'Whale':
    case 'Lizard':
    case 'Dolphin':
      return <><path d="M31 65Q50 83 69 65" fill="none"/>
        {name === 'Lizard' && <path stroke="#de4059" fill="none" d="M50 73V88L46 92M50 88 54 92"/>}</>
    case 'Octopus':
      return <circle cx="50" cy="69" r="8" fill="#ab364e"/>
    case 'Cow':
    case 'Pig':
    case 'Rhino':
    case 'Horse':
    case 'Zebra':
    case 'Hippo':
    case 'Giraffe':
      return <>
        <ellipse cx="50" cy="72" rx={name === 'Pig' ? 18 : 26} ry="15"
          fill={name === 'Pig' || name === 'Cow' ? pink : name === 'Hippo' ? '#ddafe3' : cream}/>
        <Pair><ellipse cx="41" cy="69" rx="2" ry="3" fill={ink}/></Pair>
        <path d="M45 78Q50 82 55 78" fill="none" strokeWidth="2.6"/>
        {name === 'Rhino' && <path d="M42 60 50 37 58 60Q50 65 42 60Z" fill="ivory"/>}
        {name === 'Hippo' && <Pair><rect x="34" y="80" width="8" height="11" rx="3" fill="white"/></Pair>}
      </>
    default:
      return <>
        <ellipse cx="50" cy="71" rx="20" ry="13" fill={cream} stroke="none"/>
        {(name === 'Seal' || name === 'Otter') && <Pair><path d="M33 70 6 65M33 75 10 79" strokeWidth="2.5"/></Pair>}
        {(name === 'Rabbit' || name === 'Beaver') && <path d="M42 74H58V87H42ZM50 76V87" fill="white" strokeWidth="2.5"/>}
        <path d="M41 65Q50 60 59 65Q50 78 41 65Z" fill={name === 'Rabbit' ? pink : ink} strokeWidth="2"/>
        <path d="M50 69V73M41 74Q46 79 50 73Q54 79 59 74" fill="none" strokeWidth="2.6"/>
      </>
  }
}

export function AnimalFace({ name, phase = 0 }: { name: Species, phase?: number }) {
  const dark = ['Panda', 'Cow', 'Sheep'].includes(name)
  return (
    <svg className="zoo-portrait" aria-hidden="true" viewBox="0 0 100 100"
      style={{ '--delay': `-${phase * 1.37}s` } as CSSProperties}
      stroke={ink} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">
      <Crown name={name}/>
      <g transform={name === 'Lion' ? 'translate(9 9) scale(.82)' : undefined}>
        <path fill={coat[name]} d="M11 57C11 36 26 22 50 22S89 36 89 57Q89 87 50 87T11 57Z"/>
        <g stroke="none">
          <path fill="#662453" opacity=".14" d="M13 57Q21 79 50 79T87 57Q87 85 50 85T13 57Z"/>
          <Markings name={name}/>
          <Pair><ellipse cx="24" cy="65" rx="6" ry="3.6" fill="#ff7882" opacity=".65"/></Pair>
          <g className="zoo-eyes">
            <Pair>
              <ellipse cx="33" cy="53" rx="7" ry="8.5" fill="#24182e" stroke={dark ? 'white' : 'none'} strokeWidth="1.6"/>
              <circle cx="31" cy="50" r="2.6" fill="white"/>
            </Pair>
          </g>
        </g>
        <Snout name={name}/>
      </g>
    </svg>
  )
}
