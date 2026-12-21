import { useAppState, useSelectedJob } from '../state/AppState'
import { scoreTone } from '../lib/scoring'
import { ApplyButton } from './ApplyButton'

function Ring({ score }: { score: number }) {
  const r = 70
  const c = 2 * Math.PI * r
  const tone = scoreTone(score)
  return (
    <div className="relative h-48 w-48 shrink-0">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#23262d" strokeWidth="10" />
        <circle
          cx="80" cy="80" r={r} fill="none" stroke={tone.ring} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className={`font-display text-5xl font-bold ${tone.text}`}>{score}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest text-grey">of 100</p>
        </div>
      </div>
    </div>
  )
}

export function ScorecardView() {
  const { state } = useAppState()
  const job = useSelectedJob()
  const card = state.scorecard
  if (!card) return null
  return (
    <section className="animate-[rise_0.6s_both] rounded-3xl border border-orange/40 bg-ink p-8 shadow-[0_0_80px_-20px_rgba(250,71,22,0.35)] md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">hirist Match Scorecard</p>
          {job && <p className="mt-2 font-display text-xl text-ivory">{job.title} · {job.company}</p>}
        </div>
        <span className="rounded-full bg-ok/15 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-ok">
          ✓ Verified — skip the PDF
        </span>
      </div>
      <div className="mt-8 flex flex-col items-center gap-8 md:flex-row md:items-center">
        <Ring score={card.score} />
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-semibold leading-snug text-ivory">{card.verdict}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="eyebrow text-ok">Strengths</h3>
              <ul className="mt-3 space-y-2 text-bone">{card.strengths.map((s) => <li key={s}>+ {s}</li>)}</ul>
            </div>
            <div>
              <h3 className="eyebrow text-danger">Gaps</h3>
              <ul className="mt-3 space-y-2 text-bone">{card.gaps.map((g) => <li key={g}>− {g}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
      {job && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange/30 bg-orange/5 p-5">
          <div>
            <p className="font-display text-lg font-semibold text-ivory">Send this scorecard with your application</p>
            <p className="text-sm text-grey">The hirist team sees your fit score and every step score.</p>
          </div>
          <ApplyButton
            job={job}
            fitScore={card.score}
            stepScores={state.stepScores}
            verdict={card.verdict}
            sessionId={state.sessionId}
            label="Apply with my Fit Score"
          />
        </div>
      )}
      {state.stepScores.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-line pt-6 md:grid-cols-4">
          {state.stepScores.map((s) => (
            <div key={s.stage} className="rounded-xl bg-charcoal/50 p-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-grey">{s.stage}</p>
              <p className={`font-display text-2xl font-bold ${scoreTone(s.score).text}`}>{s.score}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
