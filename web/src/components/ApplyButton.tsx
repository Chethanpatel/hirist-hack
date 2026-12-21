import { useState } from 'react'
import { api, ApiError } from '../lib/api'
import { useUser } from '../state/UserContext'
import type { Application, Job, StepScore } from '../types'

interface Props {
  job: Job
  /** Present after a technical screen: sent with the application. */
  fitScore?: number | null
  stepScores?: StepScore[]
  verdict?: string | null
  sessionId?: string | null
  className?: string
  label?: string
}

export function ApplyButton({ job, fitScore = null, stepScores = [], verdict = null, sessionId = null, className = '', label }: Props) {
  const { user, appliedJobIds, requestSignIn, upsertApplication } = useUser()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const applied = appliedJobIds.has(job.id)

  function apply() {
    if (!user) {
      // After sign-in, finish the apply with the freshly signed-in user.
      requestSignIn((u) => send(u.id))
      return
    }
    send(user.id)
  }

  async function send(userId: string) {
    setBusy(true)
    setError(null)
    try {
      const created = await api<Application>('/applications', {
        method: 'POST',
        body: {
          userId,
          sessionId,
          job: { id: job.id, title: job.title, company: job.company, location: job.location, experience: job.experience, matchScore: job.matchScore },
          fitScore,
          stepScores,
          verdict,
        },
      })
      upsertApplication(created)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not apply')
    } finally {
      setBusy(false)
    }
  }

  if (applied) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-full bg-ok/15 px-4 py-2 font-mono text-xs uppercase tracking-widest text-ok ${className}`}>
        ✓ Applied
      </span>
    )
  }

  return (
    <div className={`flex flex-col items-start gap-1 ${className}`}>
      <button
        onClick={(e) => { e.stopPropagation(); apply() }}
        disabled={busy}
        className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-void transition hover:bg-orange-hot focus:outline-none focus-visible:ring-4 focus-visible:ring-orange/40 disabled:opacity-60"
      >
        {busy ? 'Applying…' : label ?? 'Apply'}
      </button>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  )
}
