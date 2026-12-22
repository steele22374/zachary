// Vite fingerprints both entry files. Compare those files so a deployment
// that only changes Studio or the documentation won't interrupt players.
export function hubVersion(page: Document) {
  const script = page.querySelector('script[type="module"][src^="./assets/"]')?.getAttribute('src')
  const style = page.querySelector('link[rel="stylesheet"][href^="./assets/"]')?.getAttribute('href')
  return script && style ? script + '|' + style : null
}

export function refreshUrl(current: string) {
  const url = new URL(current)
  url.searchParams.set('hub-refresh', String(Date.now()))
  return url
}

export async function publishedVersion(current: string, signal: AbortSignal) {
  // Read the deployed entry page directly, even on an iPad with a cached home screen.
  const url = new URL('./', current)
  url.searchParams.set('hub-check', String(Date.now()))
  const response = await fetch(url, { cache: 'no-store', signal })
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return null
  return hubVersion(new DOMParser().parseFromString(await response.text(), 'text/html'))
}
