import qrcode from 'qrcode-generator'

// Return only the dark modules. Both clients render locally without giving
// the invite URL to a third-party QR service.
export function inviteQR(pass){
  const qr=qrcode(0,'M')
  qr.addData('https://steele22374.github.io/zachary/#family-invite='+pass)
  qr.make()
  const n=qr.getModuleCount()
  let path=''
  for(let y=0;y<n;y++){
    for(let x=0;x<n;x++)if(qr.isDark(y,x))path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
  }
  return {path,size:n+8}
}
