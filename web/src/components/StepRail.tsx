import { useAppState } from '../state/AppState'
import { profileClarity, scoreTone } from '../lib/scoring'

interface Step {
  key: string
  label: string
  score: number | null
}

export function useSteps(): Step[] {
  const { state } = useAppState()
  const best = state.jobs.length ? Math.max(...state.jobs.map((j) => j.matchScore)) : null
  const selected = state.jobs.find((j) => j.id === state.selectedJobId)
  const stage = (k: string) => state.stepScores.find((s) => s.stage === k)?.score ?? null
  const drill = state.stepScores.filter((s) => s.stage.startsWith('q'))
  const drillAvg = drill.length ? Math.round(drill.reduce((a, s) => a + s.score, 0) / drill.length) : null
  return [
    { key: 'profile', label: 'Profile', score: state.profile ? profileClarity(state.profile) : null },
    { key: 'shortlist', label: 'Shortlist', score: best },
    { key: 'select', label: 'Select', score: selected?.matchScore ?? null },
    { key: 'project', label: 'Project', score: stage('project') },
    { key: 'drill', label: 'Drill', score: drillAvg },
    { key: 'fit', label: 'Fit score', score: state.scorecard?.score ?? null },
  ]
}

export function StepRail() {
  const steps = useSteps()
  const { state } = useAppState()
  const activeIdx = {
    idle: 0,
    jobs: 1,
    screen: 2,
    scorecard: 5,
  }[state.phase]
  return (
    <ol className="grid grid-cols-2 gap-2 md:grid-cols-6" aria-label="Interview steps">
      {steps.map((s, i) => {
        const done = s.score !== null
        const active = i === activeIdx || (state.phase === 'screen' && i === 3 && !done)
        const tone = s.score !== null ? scoreTone(s.score) : null
        return (
          <li
            key={s.key}
            className={`rounded-xl border px-4 py-3 transition ${
              active ? 'border-orange/60 bg-orange/10' : done ? 'border-line-2 bg-charcoal/60' : 'border-line bg-ink'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-grey">
                {String(i + 1).padStart(2, '0')}
              </span>
              {tone && <span className={`font-mono text-[10px] uppercase tracking-widest ${tone.text}`}>{tone.label}</span>}
            </div>
            <p className="mt-1 text-sm font-medium text-ivory">{s.label}</p>
            <p className={`mt-1 font-display text-2xl font-bold ${tone ? tone.text : 'text-steel'}`}>
              {s.score !== null ? s.score : '—'}
              {s.score !== null && <span className="text-sm text-grey">/100</span>}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
