import { useEffect, useState } from 'react'
import { Icon } from '../shared/Icons'
import { hubVersion, publishedVersion, refreshUrl } from './updates'

export function UpdateNotice() {
  const [ready, setReady] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const url = new URL(location.href)
    if (url.searchParams.has('hub-refresh')) {
      url.searchParams.delete('hub-refresh')
      history.replaceState(history.state, '', url)
    }
  }, [])

  useEffect(() => {
    const current = hubVersion(document)
    if (!current || (ready && !refreshing)) return
    const menu = location.href
    let closed = false
    let pending: AbortController | undefined
    async function check() {
      if (pending || document.hidden) return
      const request = new AbortController()
      pending = request
      const timeout = window.setTimeout(() => request.abort(), 10000)
      const latest = await publishedVersion(menu, request.signal).catch(() => null)
      window.clearTimeout(timeout)
      pending = undefined
      if (closed) return
      if (latest) setReady(latest !== current)
      if (refreshing) {
        // The player may have entered a game or gone offline since the notice appeared.
        if (latest && latest !== current && !document.hidden && location.href === menu) {
          location.replace(refreshUrl(location.href))
          return
        }
        setFailed(!latest)
        setRefreshing(false)
      }
    }
    void check()
    const timer = window.setInterval(check, 30000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    window.addEventListener('online', check)
    window.addEventListener('pageshow', check)
    return () => {
      closed = true
      pending?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
      window.removeEventListener('online', check)
      window.removeEventListener('pageshow', check)
    }
  }, [ready, refreshing])

  return <div className="hub-update" role="status">
    {ready && <>
      <div>
        <strong>Update ready!</strong>
        <span>{failed ? 'Check your connection and try again.' : 'Refreshing restarts open games.'}</span>
      </div>
      <button disabled={refreshing} onClick={() => setRefreshing(true)}>
        <Icon name="restart"/>{refreshing ? 'Checking…' : 'Refresh'}
      </button>
    </>}
  </div>
}
