import { useConversationControls, useConversationStatus } from '@elevenlabs/react'
import { useAppState } from '../state/AppState'
import { useUser } from '../state/UserContext'
import { scoreTone } from '../lib/scoring'
import { ApplyButton } from './ApplyButton'
import type { Job } from '../types'

export function JobCards({ compact = false }: { compact?: boolean }) {
  const { state, dispatch } = useAppState()
  const { appliedJobIds } = useUser()
  const { sendUserMessage } = useConversationControls()
  const { status } = useConversationStatus()

  function pick(job: Job, index: number) {
    // Update the UI immediately so a loud room never blocks the demo,
    // then tell the agent so the conversation continues from the choice.
    dispatch({ type: 'selectJob', jobId: job.id })
    dispatch({ type: 'log', entry: { role: 'user', text: `Tapped card ${index + 1}: ${job.title}` } })
    if (status === 'connected') {
      sendUserMessage(`I want to select job number ${index + 1}: ${job.title} at ${job.company}`)
    }
  }

  return (
    <section aria-label="Matching jobs" className={compact ? 'grid content-start gap-3' : 'grid gap-4 md:grid-cols-2 xl:grid-cols-3'}>
      {state.jobs.map((job, i) => {
        const selected = job.id === state.selectedJobId
        if (compact && !selected) return null
        const tone = scoreTone(job.matchScore)
        return (
          <article
            key={job.id}
            className={`animate-[rise_0.5s_both] flex flex-col rounded-2xl border p-5 transition ${
              selected ? 'border-orange bg-orange/10' : 'border-line bg-ink hover:border-line-2 hover:bg-charcoal/50'
            }`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <button
              onClick={() => pick(job, i)}
              disabled={compact}
              className="group w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-orange/40 disabled:cursor-default"
            >
              <div className="flex items-start justify-between gap-4">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-sm font-medium ${
                  selected ? 'bg-orange text-void' : 'bg-charcoal text-ivory'
                }`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="text-right">
                  <p className={`font-display text-2xl font-bold leading-none ${tone.text}`}>{job.matchScore}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-grey">match</p>
                </div>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-ivory">{job.title}</h3>
              <p className="mt-1 text-sm text-bone/80">{job.company}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-grey">
                {job.location} · {job.experience}{job.salary ? ` · ${job.salary}` : ''}
              </p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-charcoal">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${job.matchScore}%`, background: tone.ring }} />
              </div>
              {job.skills.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {job.skills.map((s) => (
                    <li key={s} className="rounded-md border border-line-2 px-2 py-0.5 font-mono text-[11px] text-bone/80">
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </button>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
              <ApplyButton job={job} label={appliedJobIds.has(job.id) ? undefined : 'Apply now'} />
            </div>
          </article>
        )
      })}
    </section>
  )
}
