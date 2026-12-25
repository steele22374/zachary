// The GitHub mirror appears only after CI succeeds. Check the production
// release independently, since a successful merge need not trigger Pages.
async function deployedSha(site) {
  const response=await fetch(site+'release.txt?check='+Date.now(),{headers:{'User-Agent':'zb-game-studio','Cache-Control':'no-cache'},redirect:'manual'})
  if(!response.ok)return ''
  const sha=(await response.text()).trim()
  return /^[a-f0-9]{40}$/.test(sha)?sha:''
}

export async function syncPages(env, expected) {
  if(!env.PAGES_HOOK)return true
  const [mirror,live]=await Promise.all([
    deployedSha('https://steele22374.github.io/zachary/'),
    deployedSha('https://zb-game-hub.pages.dev/')
  ])
  if(expected && live===expected)return true
  if(!mirror || (expected && mirror!==expected))return false
  if(live===mirror)return true

  // A cron tick and a publishing job can race. Claim only one build per
  // revision, allowing bounded retries every three minutes.
  await env.DB.exec('CREATE TABLE IF NOT EXISTS hub_deploys (sha TEXT PRIMARY KEY, started INTEGER, attempts INTEGER)')
  const claim=await env.DB.prepare(`INSERT INTO hub_deploys VALUES (?,unixepoch(),1)
    ON CONFLICT(sha) DO UPDATE SET started=unixepoch(),attempts=attempts+1
    WHERE started<unixepoch()-180 AND attempts<4 RETURNING attempts`).bind(mirror).first()
  if(claim) {
    const result=await fetch(env.PAGES_HOOK,{method:'POST',redirect:'manual'})
    if(!result.ok)throw Error('Cloudflare deployment unavailable: '+result.status)
  }
  return false
}
