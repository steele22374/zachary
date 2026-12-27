const pictures={
  trash:<>
    <path d="M7 10h18l-2 18H9Z" fill="#f95d69"/>
    <path d="M12 7V4h8v3M4 8h24"/>
    <path d="M13 14v9m6-9v9" stroke="white"/>
  </>,
  keep:<><circle cx="16" cy="16" r="14" fill="#158956"/><path d="m8 16 5 6L24 10" stroke="white" strokeWidth="4"/></>,
  clear:<><path d="M3 16 11 7h15l3 10-8 10H5Z" fill="#ffcf35"/><path d="m3 16 18 1 5-10M21 17v10"/><circle cx="8" cy="9" r="5" fill="#8fe5ff"/><circle cx="17" cy="5" r="3" fill="white"/></>,
  erase:<><path d="M3 19 18 4q2-2 4 0l7 7q2 2 0 4L16 28H12Z" fill="#ff8bab"/><path d="m11 11 12 11 6-7q2-2 0-4l-7-7q-2-2-4 0Z" fill="#99d9ff"/><path d="M12 28H29"/></>,
  eye:<><path d="M1 16Q16 -6 31 16Q16 38 1 16Z" fill="white"/><circle cx="16" cy="16" r="7" fill="#59cffe"/><circle cx="16" cy="16" r="3" fill="currentColor"/></>,
  hidden:<><path d="M3 13Q16 30 29 13M8 18l-4 4m12-1v6m8-9 4 4"/></>,
  locked:<><path d="M9 14V9a7 7 0 0 1 14 0v5"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#7ceab1"/><path d="M16 19v5" strokeWidth="4"/></>,
  open:<><path d="M9 14V9a7 7 0 0 1 14 0"/><rect x="5" y="13" width="22" height="16" rx="4" fill="#ddd8ef"/><path d="M16 19v5" strokeWidth="4"/></>,
  download:<><path d="M12 3h8v10h7L16 24 5 13h7Z" fill="#54bafa"/><path d="M3 23v6h26v-6"/></>,
  paper:<><path d="M5 2h15l7 7v21H5Z" fill="white"/><path d="M20 2v8h7" fill="#87cfff"/></>,
  fit:<><path d="M3 10V3h7m12 0h7v7m0 12v7h-7m-12 0H3v-7"/><rect x="8" y="10" width="16" height="12" rx="2" fill="#88c9ff"/></>
}
export function SymbolArt({name}:{name:keyof typeof pictures}){
  return <svg className="ps-symbol" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">{pictures[name]}</svg>
}
