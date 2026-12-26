export function Shopper(){
  return <g stroke="#60394a" strokeWidth="2.2" strokeLinejoin="round">
    <ellipse cy="7" rx="27" ry="6" fill="#62254f" stroke="none" opacity=".2"/>
    <path d="M-13 -7L-15 4H-6L-3 -6L0 4H9L6 -10" fill="#8350b4"/>
    <path d="M-11 -23L-17 -4Q-5 0 8 -4L4 -22" fill="#ff6393"/>
    <circle cx="-5" cy="-34" r="18" fill="#663449"/>
    <circle cx="-21" cy="-41" r="8" fill="#854533"/><circle cx="11" cy="-41" r="8" fill="#854533"/>
    <path d="M-20 -33Q-9 -34 -5 -44Q0 -35 10 -34V-29C10 -11 -20 -11 -20 -29Z" fill="#ffcf9a"/>
    <path d="M-12 -29v3M2 -29v3M-8 -23q3 4 6 0" fill="none" strokeLinecap="round"/>
    <path d="M6 -48l-9 -5v12l9 -5 8 6v-13Z" fill="#ff6b94"/>
    <path d="M-1 -16L8 -15L13 0H31L35 -14H10" fill="#6ce4d9"/><path d="M15 -11L17 -4M23 -11V-4M30 -11L28 -4" stroke="#228486"/>
    <circle cx="15" cy="4" r="3" fill="#fff"/><circle cx="29" cy="4" r="3" fill="#fff"/>
  </g>
}
export function Cover(){
  return <svg className="sl-cover" viewBox="0 0 320 200">
    <rect width="320" height="200" fill="#ffedd0"/>
    {[0,1,2].map(i=><g key={i} transform={'translate(0 '+(i*56+32)+')'}>
      <rect width="320" height="52" fill="#ffd399"/>
      <rect y="47" width="320" height="9" fill="#b26745"/>
      <text x="10" y="42" fontSize="36">{['🍉 🍋 🍎 🍇 🍐 🍓','🥖 🥐 🍞 🥯 🥨 🧁','🥦 🌽 🍅 🥕 🥔 🥒'][i]}</text>
    </g>)}
    {Array.from({length:10},(_,i)=><rect key={i} x={i*32} y="-10" width="32" height="48" rx="13" fill={i%2?'#fff9dc':'#f36678'}/>)}
    <g transform="translate(139 177) scale(2.7)"><Shopper/></g>
  </svg>
}

// Faces north. Rotate the cart and its driver together at aisle turns.
export function Cart({items,walking}:{items:string[],walking:boolean}){
  return <g className={walking?'sl-rolling':''} stroke="#473043" strokeWidth="1.5" strokeLinejoin="round">
    <rect x="-14" y="-23" width="32" height="51" rx="12" fill="#155645" stroke="none" opacity=".2"/>
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <rect x="12" y="-23" width="4" height="9" rx="2" fill="#4a506b"/>
      <rect x="13" y="-10" width="4" height="9" rx="2" fill="#4a506b"/>
      <rect className={d===1?'sl-foot-a':'sl-foot-b'} x="3" y="13" width="8" height="13" rx="4" fill="#fff4c7"/>
    </g>)}
    <path d="M-13 -26H13L15 -2H-15Z" fill="#94e6e1"/>
    <path d="M-10 -21H10M-11 -15H11M-11 -9H11M0 -24V-4M-7 -24V-4M7 -24V-4" stroke="#3da6ab"/>
    {items.map((icon,i)=><text key={icon} x={i%3*8-8} y={-16+Math.floor(i/3)*10} fontSize="10" textAnchor="middle" stroke="none">{icon}</text>)}
    <path d="M-16 0H16" stroke="#415568" strokeWidth="5" strokeLinecap="round"/>
    <rect x="-14" y="6" width="28" height="17" fill="#ed5183" rx="8"/>
    {[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
      <path d="M12 12L12 1" stroke="#ffcp99" strokeWidth="5"/>
      <circle cx="12" cy="0" r="3.5" fill="#ffcf99"/>
      <circle cx="12" cy="17" r="6" fill="#904737"/>
    </g>)}
    <circle cy="12" r="12" fill="#ffcd94"/>
    <path d="M-12 12Q-2 10 1 4Q4 9 12 11A12 12 0 1 1 -12 12" fill="#854533"/>
    <path d="M0 19L-7 15V23L0 20L7 23V15Z" fill="#ff86b6"/>
  </g>
}
