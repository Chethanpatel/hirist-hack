import { useEffect, useRef, useState } from 'react'
import { useAppState } from '../state/AppState'
import { MOCK_JOBS, MOCK_PROFILE, MOCK_SCORECARD, MOCK_SCORES } from '../data/mockJobs'

/** Hidden corner panel to step through every UI state without spending voice minutes. */
export function DemoPanel() {
  const { dispatch } = useAppState()
  const [open, setOpen] = useState(false)
  const btn = 'rounded-lg bg-charcoal px-3 py-2 text-left text-xs font-medium text-ivory hover:bg-charcoal-2'

  const run = (steps: Array<() => void>) => steps.forEach((fn) => fn())

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="panel flex flex-col gap-1.5 p-2 shadow-2xl">
          <button className={btn} onClick={() => run([() => dispatch({ type: 'saveProfile', profile: MOCK_PROFILE }), () => dispatch({ type: 'showJobs', jobs: MOCK_JOBS })])}>1 · Profile + shortlist</button>
          <button className={btn} onClick={() => dispatch({ type: 'selectJob', jobId: '2' })}>2 · Select #2</button>
          <button className={btn} onClick={() => MOCK_SCORES.forEach((s) => dispatch({ type: 'recordScore', score: s }))}>3 · Record step scores</button>
          <button className={btn} onClick={() => dispatch({ type: 'showScorecard', scorecard: MOCK_SCORECARD })}>4 · Scorecard</button>
          <button className={btn} onClick={() => dispatch({ type: 'reset' })}>Reset session</button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle demo controls"
        className="grid h-7 w-7 place-items-center rounded-full border border-line bg-ink/60 text-xs text-steel opacity-40 hover:opacity-100"
      >
        ⚙
      </button>
    </div>
  )
}

/** `?demo=jobs|screen|score` jumps straight to a state, for UI checks without voice. */
export function DemoBootstrap() {
  const { dispatch } = useAppState()
  const ran = useRef(false)
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get('demo')
    if (!demo || ran.current) return
    ran.current = true
    dispatch({ type: 'saveProfile', profile: MOCK_PROFILE })
    dispatch({ type: 'showJobs', jobs: MOCK_JOBS })
    dispatch({ type: 'log', entry: { role: 'agent', text: 'Hey! Tell me what role you are after.' } })
    dispatch({ type: 'log', entry: { role: 'user', text: 'Data Scientist, 5 years, Python, recommendation systems.' } })
    dispatch({ type: 'log', entry: { role: 'system', text: 'Profile saved · clarity 100/100' } })
    if (demo === 'jobs') return
    dispatch({ type: 'selectJob', jobId: '2' })
    MOCK_SCORES.slice(0, demo === 'screen' ? 2 : 4).forEach((s) => dispatch({ type: 'recordScore', score: s }))
    if (demo === 'score') dispatch({ type: 'showScorecard', scorecard: MOCK_SCORECARD })
  }, [dispatch])
  return null
}
