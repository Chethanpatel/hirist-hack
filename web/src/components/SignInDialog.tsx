import { useEffect, useState, type FormEvent } from 'react'
import { useUser } from '../state/UserContext'
import { toStringList } from '../voice/normalize'
import { useAppState } from '../state/AppState'

const field = 'w-full rounded-lg border border-line-2 bg-void px-3 py-2.5 text-ivory placeholder:text-steel focus:border-orange focus:outline-none'

export function SignInDialog() {
  const { dialogOpen, closeDialog, signIn, afterSignIn, user } = useUser()
  const { state } = useAppState()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [city, setCity] = useState('')
  const [skills, setSkills] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Pre-fill from the voice profile when available.
  useEffect(() => {
    if (!dialogOpen) return
    const p = state.profile
    setName((v) => v || p?.name || user?.name || '')
    setEmail((v) => v || user?.email || '')
    setRole((v) => v || p?.role || user?.role || '')
    setCity((v) => v || p?.city || user?.city || '')
    setSkills((v) => v || (p?.skills?.length ? p.skills.join(', ') : user?.skills.join(', ') ?? ''))
    setError(null)
  }, [dialogOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!dialogOpen) return null

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const u = await signIn({ name, email, role, city, skills: toStringList(skills, 12) })
      afterSignIn(u)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-void/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Candidate sign in">
      <form onSubmit={submit} className="panel w-full max-w-md animate-[rise_0.4s_both] p-7 shadow-2xl">
        <p className="eyebrow text-orange">Candidate profile</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-ivory">Save your profile to apply</h2>
        <p className="mt-1 text-sm text-grey">No password. Your email is your key. Recruiters see your applications and scores.</p>

        <div className="mt-6 space-y-3">
          <input className={field} placeholder="Full name *" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          <input className={field} placeholder="Email *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <input className={field} placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} />
            <input className={field} placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <input className={field} placeholder="Skills, comma separated" value={skills} onChange={(e) => setSkills(e.target.value)} />
        </div>

        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={closeDialog} className="rounded-full px-4 py-2 text-sm text-grey hover:text-ivory">Cancel</button>
          <button type="submit" disabled={busy} className="rounded-full bg-orange px-6 py-2.5 font-semibold text-void hover:bg-orange-hot disabled:opacity-60">
            {busy ? 'Saving…' : 'Save and continue'}
          </button>
        </div>
      </form>
    </div>
  )
}
