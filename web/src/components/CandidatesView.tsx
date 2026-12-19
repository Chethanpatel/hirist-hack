import { useEffect, useState } from 'react'
import { scoreTone } from '../lib/scoring'
import type { StepScore, TranscriptEntry } from '../types'

interface Row {
  id: string
  name: string | null
  target_role: string | null
  experience: string | null
  city: string | null
  skills: string[]
  selected_job: string | null
  final_score: number | null
  updated_at: string
}

interface Detail extends Row {
  data: { stepScores?: StepScore[]; transcript?: TranscriptEntry[]; scorecard?: { verdict?: string } | null; profileClarity?: number }
}

export function CandidatesView() {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState<Detail | null>(null)

  useEffect(() => {
    let alive = true
    const load = () =>
      fetch('/api/candidates')
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: Row[]) => { if (alive) { setRows(d); setError(false) } })
        .catch(() => alive && setError(true))
    load()
    const t = window.setInterval(load, 4000)
    return () => { alive = false; window.clearInterval(t) }
  }, [])

  async function openRow(id: string) {
    const r = await fetch(`/api/candidates/${id}`).catch(() => null)
    if (r?.ok) setOpen(await r.json())
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8">
      <div>
        <p className="eyebrow">hirist DB · live</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ivory">Candidates</h1>
        <p className="mt-1 text-grey">Everyone who spoke to the recruiter, with their scores and the full conversation.</p>
      </div>

      {error && <p className="text-danger">API offline. Start it with <code className="font-mono">npm run api</code>.</p>}
      {rows && rows.length === 0 && <p className="text-grey">No candidates yet. Run a voice session.</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="panel overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line">
              <tr className="font-mono text-[10px] uppercase tracking-widest text-grey">
                <th className="px-5 py-3 font-medium">Candidate</th>
                <th className="px-5 py-3 font-medium">Selected job</th>
                <th className="px-5 py-3 font-medium">Updated</th>
                <th className="px-5 py-3 text-right font-medium">Fit</th>
              </tr>
            </thead>
            <tbody>
              {rows?.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => openRow(r.id)}
                  className={`cursor-pointer border-b border-line/60 transition hover:bg-charcoal/50 ${open?.id === r.id ? 'bg-charcoal/60' : ''}`}
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-ivory">{r.name || 'Anonymous'}</p>
                    <p className="text-xs text-grey">{[r.target_role, r.experience, r.city].filter(Boolean).join(' · ') || '—'}</p>
                  </td>
                  <td className="px-5 py-4 text-bone/80">{r.selected_job ?? '—'}</td>
                  <td className="px-5 py-4 font-mono text-xs text-grey">{r.updated_at.slice(11, 16)}</td>
                  <td className={`px-5 py-4 text-right font-display text-xl font-bold ${r.final_score != null ? scoreTone(r.final_score).text : 'text-steel'}`}>
                    {r.final_score ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="panel p-5">
          {!open ? (
            <p className="text-sm text-grey">Select a candidate to see scores and transcript.</p>
          ) : (
            <div className="flex max-h-[70vh] flex-col gap-4">
              <div>
                <p className="eyebrow">Candidate</p>
                <p className="mt-1 font-display text-xl font-semibold text-ivory">{open.name || 'Anonymous'}</p>
                {open.data.scorecard?.verdict && <p className="mt-1 text-sm text-bone">{open.data.scorecard.verdict}</p>}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {open.data.profileClarity != null && <Mini label="profile" score={open.data.profileClarity} />}
                {open.data.stepScores?.map((s) => <Mini key={s.stage} label={s.stage} score={s.score} />)}
              </div>
              <div className="scrollbar-thin -mx-1 flex-1 space-y-2 overflow-y-auto px-1">
                {open.data.transcript?.map((t) => (
                  <p key={t.id} className="text-sm">
                    <span className={`mr-2 font-mono text-[10px] uppercase tracking-widest ${t.role === 'agent' ? 'text-orange' : t.role === 'user' ? 'text-ok' : 'text-grey'}`}>
                      {t.role === 'agent' ? 'Recruiter' : t.role === 'user' ? 'Candidate' : 'System'}
                    </span>
                    <span className={t.role === 'system' ? 'font-mono text-xs text-grey' : 'text-bone'}>{t.text}</span>
                  </p>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}

function Mini({ label, score }: { label: string; score: number }) {
  return (
    <div className="rounded-lg bg-charcoal/60 p-2">
      <p className="font-mono text-[10px] uppercase tracking-widest text-grey">{label}</p>
      <p className={`font-display text-lg font-bold ${scoreTone(score).text}`}>{score}</p>
    </div>
  )
}
