// Only the dedicated account chooser loads third-party scripts.
export function chooser(headers){
  const csp=headers['Content-Security-Policy']
    .replace("connect-src 'self'","connect-src 'self' https://accounts.google.com/gsi/")
    .replace("style-src 'unsafe-inline'","style-src 'unsafe-inline' https://accounts.google.com/gsi/style")
    .replace("script-src 'unsafe-inline'","script-src 'unsafe-inline' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com/gsi/; img-src https://*.googleusercontent.com")
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Google sign-in · Parent hub</title>
<style>body{background:#21184a;color:#26204d;font:16px/1.5 system-ui}main{max-width:380px;margin:8vh auto;background:#faf8ff;padding:24px;border-radius:24px}a{color:#5632ad}h1{font-size:1.55rem}</style>
<main><small>FAMILY GAME STUDIO</small><h1>Parent hub</h1><p id="status" role="status">Opening Google sign-in…</p>
<div id="button"></div><p><a href="/parent">Back to Parent hub</a></p></main>
<script>
const statusText=document.getElementById('status')
const fail=e=>statusText.textContent=e.message||'Could not connect to Google. Try the PIN instead.'
async function post(path,data){
 const r=await fetch('/parent-'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Sign-in failed.')
 return result
}
post('challenge',{}).then(({client,nonce,linking})=>{
 const script=document.createElement('script')
 script.src='https://accounts.google.com/gsi/client'
 script.onerror=fail
 script.onload=()=>{
   statusText.textContent=linking?'Choose the Google account that will have full parent access.':'Choose your linked parent account.'
   google.accounts.id.initialize({client_id:client,nonce,auto_select:false,callback:({credential})=>{
     document.getElementById('button').replaceChildren()
     statusText.textContent='Checking your account…'
     post('finish',{credential}).then(()=>location.replace('/parent')).catch(fail)
   }})
   google.accounts.id.renderButton(document.getElementById('button'),{theme:'outline',size:'large'})
 }
 document.head.append(script)
}).catch(fail)
</script></html>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp,
    'Referrer-Policy':'strict-origin-when-cross-origin','Cross-Origin-Opener-Policy':'same-origin-allow-popups'}})
}
