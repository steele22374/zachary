export function Bunny() {
  return <svg className="egg-bunny" viewBox="0 0 142 164" aria-hidden="true">
    <g stroke="#57344a" strokeWidth="4" strokeLinejoin="round" fill="#fffcf1">
      <ellipse cx="61" cy="113" rx="41" ry="35"/>
      <circle cx="19" cy="114" r="15"/>
      <ellipse cx="58" cy="142" rx="30" ry="12"/>
      <ellipse cx="105" cy="136" rx="22" ry="10" transform="rotate(-20 105 136)"/>
      <path fill="#ff819d" d="M57 96L26 80L31 111L61 102Q94 122 111 94L99 84Z"/>
      <g className="egg-ears">
        <path d="M69 65C-9 23 31 -26 86 53C61 -12 107 -17 101 57"/>
        <path d="M69 53Q26 15 43 19Q54 21 77 51M89 48Q78 10 91 12Q99 14 95 47" stroke="none" fill="#ffb7c3"/>
      </g>
      <path d="M46 76C46 29 119 29 125 69C148 96 107 111 77 104Q41 99 46 76Z"/>
      <g className="bunny-profile">
      <ellipse cx="91" cy="73" rx="5" ry="7" fill="#44243e" stroke="none"/>
      <circle cx="92" cy="70" r="2" fill="white" stroke="none"/>
      <ellipse cx="79" cy="85" rx="10" ry="5" fill="#ffacb8" stroke="none"/>
      <path d="M111 80Q117 90 123 80" strokeWidth="3" fill="none"/>
      <path d="M114 75L123 75L119 80Z" fill="#ee849d" strokeWidth="2"/>
      </g>
      <g className="bunny-glance" strokeWidth="3">
        <ellipse cx="61" cy="84" rx="9" ry="5" fill="#ffacb8" stroke="none"/>
        <ellipse cx="114" cy="84" rx="9" ry="5" fill="#ffacb8" stroke="none"/>
        {[70,105].map(x => <g key={x} className={x === 105 ? 'bunny-eye' : ''}>
          <ellipse cx={x} cy="71" rx="6" ry="8" fill="#44243e" stroke="none"/>
          <circle cx={x+2} cy="68" r="2.4" fill="white" stroke="none"/>
        </g>)}
        <path d="M98 74Q105 65 112 74" fill="none" className="bunny-wink"/>
        <path d="M82 77Q87 74 93 77L88 82Z" fill="#ff8999" strokeWidth="2"/>
        <path d="M77 84Q82 91 88 82Q94 91 99 84" fill="none"/>
      </g>
    </g>
  </svg>
}

export function Flowers({ variant }: { variant: number }) {
  const petals = ['#fffdf2', '#ff83ab', '#ffcf48', '#c5a1ff']
  return <svg viewBox="0 0 140 64" aria-hidden="true">
    <ellipse cx="70" cy="54" rx="65" ry="9" fill="#307940" opacity=".27"/>
    <path fill="#378e54" d="M16 55Q0 47 3 27L29 41Q17 16 28 4Q49 19 50 43L61 23L70 41Q81 8 102 8L96 36L130 20L120 46L138 34L128 55Z"/>
    <path fill="#6fc54d" d="M12 54L5 39L36 51L28 29L58 50L54 36L73 50L92 25L88 46L113 37L104 54L134 43L126 56Z"/>
    {[23, 110, variant % 2 ? 95 : 42].map((x, i) =>
      <g key={x} transform={`translate(${x} ${[28, 23, 43][i]}) scale(${i === 2 ? .65 : 1})`}>
        {[0,72,144,216,288].map(a => <ellipse key={a} cy="-8" rx="6" ry="8" transform={`rotate(${a})`} fill={petals[(variant + i) % 4]}/>)}
        <circle r="5" fill="#ff9d2d"/>
      </g>)}
  </svg>
}

export function Garden() {
  return <div className="egg-garden" aria-hidden="true">
    <svg viewBox="0 0 1000 550" preserveAspectRatio="none" className="egg-hills">
      <path d="M0 326Q170 190 475 335T1000 260V550H0" fill="#b8e96e"/>
      <path d="M0 384Q170 457 550 318T1000 301V550H0" fill="#73cf77"/>
      <path d="M0 363Q260 275 618 391T1000 388V550H0" fill="#9dde65"/>
      <path d="M0 443Q495 346 1000 435V550H0" fill="#89d85f"/>
    </svg>
    <div className="egg-sun"/>
    {[0,1,2].map(i => <i key={i} className={'egg-cloud cloud-' + i}/>)}
    {[false,true].map(right => <svg key={String(right)} className={'egg-tree' + (right ? ' east' : '')} viewBox="0 0 220 290">
      <ellipse cx="110" cy="270" rx="77" ry="12" fill="#438e4d" opacity=".32"/>
      <path d="M80 272L94 196L47 142L99 168L113 83L126 177L169 137L127 211L143 272Z" fill="#a76244"/>
      <path d="M91 266L109 190L111 255Z" fill="#d88c58"/>
      <path d="M55 190C-8 183 -12 118 23 97C10 60 45 25 71 34C97 -7 173 2 179 69C245 88 217 187 166 177Q100 222 55 190Z" fill="#329966"/>
      <path d="M19 104Q-1 37 71 34C108 -23 180 23 179 69Q224 76 198 131Q173 156 140 138Q105 185 66 142Q15 163 19 104" fill="#63c962"/>
      <path d="M34 83Q34 43 77 48Q114 2 149 43Q106 42 95 72Q62 59 34 83" fill="#a6e666"/>
      {[[47,112],[127,65],[149,137],[77,160],[182,102]].map(([x,y]) => <g key={x}>
        <circle cx={x} cy={y} r="12" fill="#ff7585"/><circle cx={x-3} cy={y-4} r="4" fill="#ffd0bf"/>
      </g>)}
    </svg>)}
    <div className="egg-fence"/>
  </div>
}
