import { useConversationMode, useConversationStatus } from '@elevenlabs/react'
import { useAppState, useSelectedJob } from '../state/AppState'
import { scoreTone } from '../lib/scoring'

export function ScreenPanel() {
  const { state } = useAppState()
  const job = useSelectedJob()
  const { status } = useConversationStatus()
  const { isSpeaking } = useConversationMode()
  const live = status === 'connected'
  const project = state.stepScores.find((s) => s.stage === 'project')
  const drill = state.stepScores.filter((s) => s.stage.startsWith('q'))

  return (
    <section className="panel p-6 md:p-8">
      <p className="eyebrow text-orange">Live technical screen</p>
      <h2 className="mt-3 font-display text-2xl font-bold text-ivory md:text-3xl">
        {!live ? 'Waiting for voice session' : isSpeaking ? 'Interviewer is asking…' : 'Your turn — answer out loud'}
      </h2>
      {job && (
        <div className="mt-5 rounded-xl border border-line bg-charcoal/50 p-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-grey">Role</p>
          <p className="mt-1 font-medium text-ivory">{job.title} · {job.company}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((s) => (
              <li key={s} className="rounded-md bg-void px-2 py-0.5 font-mono text-[11px] text-bone">{s}</li>
            ))}
          </ul>
        </div>
      )}
      <ol className="mt-6 space-y-3">
        <ScoreLine label="Project" score={project?.score ?? null} feedback={project?.feedback} />
        {[1, 2, 3].map((n) => {
          const s = drill.find((d) => d.stage === `q${n}`)
          return <ScoreLine key={n} label={`Question ${n}`} score={s?.score ?? null} feedback={s?.feedback} question={s?.question} />
        })}
      </ol>
    </section>
  )
}

function ScoreLine({ label, score, feedback, question }: { label: string; score: number | null; feedback?: string; question?: string }) {
  const tone = score !== null ? scoreTone(score) : null
  return (
    <li className="flex items-start gap-4 rounded-xl border border-line bg-ink p-4">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-grey">{label}</p>
        <p className="mt-1 text-sm text-bone">{question ?? (score === null ? 'Pending' : '')}</p>
        {feedback && <p className="mt-1 text-xs text-grey">{feedback}</p>}
      </div>
      <p className={`font-display text-2xl font-bold ${tone ? tone.text : 'text-steel'}`}>{score ?? '—'}</p>
    </li>
  )
}
