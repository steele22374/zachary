export function Mouse(){
  return <g stroke="#552d50" strokeWidth="4" strokeLinejoin="round">
    <ellipse cx="50" cy="89" rx="34" ry="7" fill="#61313245" stroke="none"/>
    <path d="M42 84Q2 98 9 67" fill="none" stroke="#ec7796" strokeWidth="7" strokeLinecap="round"/>
    <ellipse cx="50" cy="72" rx="24" ry="21" fill="#ab93dc"/>
    <ellipse cx="50" cy="77" rx="13" ry="14" fill="#fff6eb" stroke="none"/>
    {[23,77].map(x=><g key={x}>
      <circle cx={x} cy="28" r="21" fill="#c8b6fa"/>
      <circle cx={x} cy="28" r="14" fill="#ff93b1" stroke="none"/>
      <ellipse cx={x<50?33:67} cy="88" rx="10" ry="6" fill="#ffb3c4"/>
    </g>)}
    <path d="M16 51Q18 21 50 21T84 51C94 87 6 87 16 51" fill="#cebefb"/>
    <ellipse cx="50" cy="62" rx="24" ry="12" fill="#fff6eb" stroke="none"/>
    {[34,66].map(x=><g key={x} stroke="none">
      <ellipse cx={x} cy="47" rx="6" ry="8" fill="#321f40"/>
      <circle cx={x+1} cy="44" r="2.7" fill="white"/>
      <ellipse cx={x<50?25:75} cy="58" rx="7" ry="4" fill="#fa849d"/>
    </g>)}
    <path d="M42 62Q50 72 58 62M24 61L6 59M24 65L9 70M76 61L94 59M76 65L91 70" strokeWidth="2.6" strokeLinecap="round" fill="none"/>
    <ellipse cx="50" cy="56" rx="6" ry="4.5" fill="#542845" stroke="none"/>
    <path d="M48 22Q24 3 30 28L48 24Q73 33 63 9Z" fill="#fa4769" strokeWidth="2.8"/>
    <circle cx="48" cy="21" r="5" fill="#ffcf44" strokeWidth="2"/>
  </g>
}
export function Cheese(){
  return <g stroke="#a4521e" strokeWidth="4" strokeLinejoin="round">
    <path d="M6 49L66 11Q89 16 95 34V76L6 90Z" fill="#ffb526"/>
    <path d="M6 49L66 11Q89 16 95 34Z" fill="#ffec67"/>
    <g stroke="none" fill="#e87a15">
      <ellipse cx="61" cy="29" rx="10" ry="5"/>
      <circle cx="25" cy="68" r="8"/><circle cx="54" cy="55" r="6"/><circle cx="76" cy="64" r="10"/>
    </g>
    <path d="M13 52L88 40" stroke="#fff794" strokeLinecap="round"/>
  </g>
}
