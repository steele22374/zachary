function Pine({ x, y, size }: { x: number, y: number, size: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse rx="64" ry="10" fill="#8cacde"/>
    <rect x="-9" y="-44" width="18" height="44" rx="4" fill="#725775"/>
    {[0,1,2].map(i => <g key={i} transform={`translate(0 ${-20-i*41}) scale(${1-i*.16})`}>
      <path d="M-65 -8L0 -113L65 -8Q0 17 -65 -8" fill="#28618a"/>
      <path d="M-67 -24Q-31 -63 -7 -116Q0 -127 7 -116Q31 -63 67 -24Q58 -9 32 -21Q0 -1 -32 -21Q-58 -9 -67 -24" fill="#edfaff"/>
      <path d="M-45 -13Q0 12 45 -13" stroke="#243f73" strokeWidth="3" fill="none"/>
      {[-36,-12,12,36].map((x,j) => <circle key={x} cx={x} cy={3-x*x/150} r="5" fill={['#ff819d','#ffe878','#71ffde','#ffbf67'][(j+i)%4]}/>)}
    </g>)}
  </g>
}

export function Village() {
  return <div className="frost-village" aria-hidden="true">
    <svg viewBox="0 0 800 520" preserveAspectRatio="xMidYMax slice">
      <circle cx="554" cy="108" r="48" fill="#fff9c7" opacity=".24"/>
      <circle cx="554" cy="108" r="35" fill="#fff9c7"/>
      <path d="M0 300L135 147L220 234L332 124L441 246L584 151L800 318V520H0Z" fill="#a8b9f2"/>
      <path d="M245 210L332 124L398 198L353 173L331 199L306 172ZM516 196L584 151L662 211L607 188L585 200L564 183Z" fill="#e2efff"/>
      <path d="M0 320Q210 215 441 312Q652 218 800 273V520H0" fill="#d4e4ff"/>
      <Pine x={565} y={304} size={.53}/>
      <Pine x={203} y={318} size={.76}/>
      <g transform="translate(263 271)" stroke="#543f77" strokeWidth="4" strokeLinejoin="round">
        <path d="M-48 39V-14L0 -50L48 -14V39Z" fill="#d77a74"/>
        <path d="M22 -32V-58H36V-18" fill="#a14e62"/>
        <path d="M-61 -9L-4 -62Q0 -66 5 -62L61 -9Q64 2 50 1L0 -41L-50 1Q-64 2 -61 -9Z" fill="#f8ffff"/>
        <path d="M-34 6H-9V28H-34ZM10 39V6Q23 -4 35 6V39Z" fill="#ffe190"/>
        <path d="M-22 6V28M-34 17H-9" strokeWidth="2"/>
      </g>
      <path d="M0 305Q166 288 405 322T800 291V520H0" fill="#ecf8ff"/>
      <path d="M0 359Q186 310 421 366T800 323V520H0" fill="#d5e9ff"/>
      <Pine x={135} y={360} size={1.16}/>
      <Pine x={606} y={366} size={1.04}/>
      <Pine x={691} y={379} size={1.5}/>
      <path d="M0 383Q162 346 369 380T800 363V520H0" fill="#f9fdff"/>
      <path d="M0 447Q132 399 382 447T800 417V520H0" fill="#e3f2ff"/>
    </svg>
    {Array.from({length: 43}, (_,i) => <i key={i} style={{ left: (i*37%100)+'%', top: (i*19%91)+'%',
      animationDelay: -i*.7+'s', fontSize: (i%4+1)*.25+'em' }}>{i%4 ? '•' : '❄'}</i>)}
  </div>
}
