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
