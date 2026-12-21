import { useEffect, useState, type FormEvent, type PropsWithChildren } from 'react'
import { ADMIN_KEY, ADMIN_LOCKED_EVENT, api, ApiError } from '../lib/api'

const field = 'w-full rounded-lg border border-line-2 bg-void px-3 py-2.5 text-ivory placeholder:text-steel focus:border-orange focus:outline-none'

/** Guards the hirist Console. Open when the server has no ADMIN_PASSWORD (local dev). */
export function AdminGate({ children }: PropsWithChildren) {
  const [ok, setOk] = useState<boolean | null>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const check = () => api('/admin/check').then(() => setOk(true)).catch(() => setOk(false))
    check()
    const lock = () => setOk(false)
    window.addEventListener(ADMIN_LOCKED_EVENT, lock)
    return () => window.removeEventListener(ADMIN_LOCKED_EVENT, lock)
  }, [])

  async function unlock(e: FormEvent) {
    e.preventDefault()
    sessionStorage.setItem(ADMIN_KEY, password)
    try {
      await api('/admin/check')
      setError(null)
      setOk(true)
    } catch (err) {
      sessionStorage.removeItem(ADMIN_KEY)
      setError(err instanceof ApiError && err.status === 401 ? 'Wrong password' : err instanceof Error ? err.message : 'Could not unlock')
    }
  }

  if (ok) return <>{children}</>
  if (ok === null) return <p className="px-6 py-10 text-grey">Checking access…</p>

  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 px-6 py-20">
      <form onSubmit={unlock} className="panel p-7">
        <p className="eyebrow text-orange">hirist console</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ivory">Enter the admin password</h1>
        <p className="mt-1 text-sm text-grey">Candidate data is only shown to the hirist team.</p>
        <input className={`${field} mt-6`} type="password" placeholder="Admin password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <button type="submit" className="mt-5 w-full rounded-full bg-orange px-6 py-2.5 font-semibold text-void hover:bg-orange-hot">Unlock</button>
      </form>
    </main>
  )
}
