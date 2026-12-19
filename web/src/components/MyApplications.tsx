import { useUser } from '../state/UserContext'
import { scoreTone } from '../lib/scoring'
import { StatusPill } from './StatusPill'
import type { Application } from '../types'

export function MyApplications({ onSignIn }: { onSignIn: () => void }) {
  const { user, applications, signOut } = useUser()

  if (!user) {
    return (
      <main className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center">
        <p className="eyebrow text-orange">My applications</p>
        <h1 className="font-display text-4xl font-bold text-ivory">Sign in to see what you applied to</h1>
        <p className="text-grey">Your applications, match scores and live status from the hirist team show up here.</p>
        <button onClick={onSignIn} className="rounded-full bg-orange px-6 py-3 font-semibold text-void hover:bg-orange-hot">Create profile</button>
      </main>
    )
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Candidate · {user.email}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ivory">Hi {user.name.split(' ')[0]}, your applications</h1>
          <p className="mt-1 text-grey">Status updates from hirist appear here automatically.</p>
        </div>
        <button onClick={signOut} className="rounded-full border border-line-2 px-4 py-2 text-sm text-grey hover:text-ivory">Sign out</button>
      </div>

      {applications.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="text-lg text-bone">No applications yet.</p>
          <p className="mt-1 text-grey">Open the Interview tab, pick a job and tap Apply.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {applications.map((a) => <ApplicationCard key={a.id} app={a} />)}
        </div>
      )}
    </main>
  )
}

export function ApplicationCard({ app }: { app: Application }) {
  return (
    <article className="panel p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-snug text-ivory">{app.job_title}</h3>
          <p className="mt-1 text-sm text-bone/80">{app.company}{app.location ? ` · ${app.location}` : ''}</p>
        </div>
        <StatusPill status={app.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <ScoreBox label="Match" score={app.match_score} />
        <ScoreBox label="Fit score" score={app.fit_score} />
      </div>

      {app.step_scores.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {app.step_scores.map((s) => (
            <span key={s.stage} className="rounded-md border border-line-2 px-2 py-1 font-mono text-[11px] text-bone/80">
              {s.stage} <span className={scoreTone(s.score).text}>{s.score}</span>
            </span>
          ))}
        </div>
      )}
      {app.verdict && <p className="mt-4 text-sm text-bone">{app.verdict}</p>}
      <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-steel">Applied {app.created_at.slice(0, 16)}</p>
    </article>
  )
}

export function ScoreBox({ label, score }: { label: string; score: number | null }) {
  const tone = score !== null ? scoreTone(score) : null
  return (
    <div className="rounded-xl bg-charcoal/50 p-3">
      <p className="font-mono text-[10px] uppercase tracking-widest text-grey">{label}</p>
      <p className={`font-display text-2xl font-bold ${tone ? tone.text : 'text-steel'}`}>{score ?? '—'}</p>
    </div>
  )
}
