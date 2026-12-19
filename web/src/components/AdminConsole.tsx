import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { scoreTone } from '../lib/scoring'
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from '../types'
import { StatusPill } from './StatusPill'

/** hirist-side view: every application, with scores, filterable and status-updatable. */
export function AdminConsole() {
  const [apps, setApps] = useState<Application[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all')
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    const load = () =>
      api<Application[]>('/applications')
        .then((d) => { if (alive) { setApps(d); setError(null) } })
        .catch((e: Error) => alive && setError(e.message))
    load()
    const t = window.setInterval(load, 4000)
    return () => { alive = false; window.clearInterval(t) }
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: apps?.length ?? 0 }
    APPLICATION_STATUSES.forEach((s) => (c[s] = apps?.filter((a) => a.status === s).length ?? 0))
    return c
  }, [apps])

  const shown = apps?.filter((a) => filter === 'all' || a.status === filter) ?? []
  const selected = apps?.find((a) => a.id === open) ?? null

  async function setStatus(id: string, status: ApplicationStatus) {
    // Optimistic update; the poll will confirm it.
    setApps((list) => list?.map((a) => (a.id === id ? { ...a, status } : a)) ?? null)
    try {
      await api(`/applications/${id}`, { method: 'PATCH', body: { status } })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update status')
    }
  }

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8">
      <div>
        <p className="eyebrow">hirist console · live</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ivory">Applications</h1>
        <p className="mt-1 text-grey">Every candidate who applied, with match and fit scores. Changes reach the candidate immediately.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', ...APPLICATION_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition ${
              filter === s ? 'border-orange bg-orange/10 text-orange-hot' : 'border-line-2 text-grey hover:text-ivory'
            }`}
          >
            {s} <span className="ml-1 text-ivory">{counts[s] ?? 0}</span>
          </button>
        ))}
      </div>

      {error && <p className="text-danger">{error}</p>}
      {apps && apps.length === 0 && <p className="text-grey">No applications yet. Candidates apply from the Interview tab.</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="panel overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line">
              <tr className="font-mono text-[10px] uppercase tracking-widest text-grey">
                <th className="px-5 py-3 font-medium">Candidate</th>
                <th className="px-5 py-3 font-medium">Job</th>
                <th className="px-5 py-3 text-center font-medium">Match</th>
                <th className="px-5 py-3 text-center font-medium">Fit</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setOpen(a.id)}
                  className={`cursor-pointer border-b border-line/60 transition hover:bg-charcoal/50 ${open === a.id ? 'bg-charcoal/60' : ''}`}
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-ivory">{a.candidate_name}</p>
                    <p className="text-xs text-grey">{a.candidate_email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-bone">{a.job_title}</p>
                    <p className="text-xs text-grey">{a.company}</p>
                  </td>
                  <td className={`px-5 py-4 text-center font-display text-lg font-bold ${a.match_score != null ? scoreTone(a.match_score).text : 'text-steel'}`}>{a.match_score ?? '—'}</td>
                  <td className={`px-5 py-4 text-center font-display text-lg font-bold ${a.fit_score != null ? scoreTone(a.fit_score).text : 'text-steel'}`}>{a.fit_score ?? '—'}</td>
                  <td className="px-5 py-4">
                    <select
                      value={a.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setStatus(a.id, e.target.value as ApplicationStatus)}
                      className="rounded-md border border-line-2 bg-void px-2 py-1 font-mono text-xs uppercase tracking-wider text-ivory focus:border-orange focus:outline-none"
                    >
                      {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="panel p-5">
          {!selected ? (
            <p className="text-sm text-grey">Select an application to see the candidate's scores.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="eyebrow">Candidate</p>
                <p className="mt-1 font-display text-xl font-semibold text-ivory">{selected.candidate_name}</p>
                <p className="text-sm text-grey">{[selected.candidate_role, selected.candidate_city].filter(Boolean).join(' · ') || selected.candidate_email}</p>
              </div>
              <div>
                <p className="eyebrow">Applied for</p>
                <p className="mt-1 text-bone">{selected.job_title} · {selected.company}</p>
                <div className="mt-2"><StatusPill status={selected.status} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Mini label="match" score={selected.match_score} />
                <Mini label="fit" score={selected.fit_score} />
                {selected.step_scores.map((s) => <Mini key={s.stage} label={s.stage} score={s.score} />)}
              </div>
              {selected.verdict && <p className="text-sm text-bone">{selected.verdict}</p>}
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}

function Mini({ label, score }: { label: string; score: number | null }) {
  return (
    <div className="rounded-lg bg-charcoal/60 p-2">
      <p className="font-mono text-[10px] uppercase tracking-widest text-grey">{label}</p>
      <p className={`font-display text-lg font-bold ${score != null ? scoreTone(score).text : 'text-steel'}`}>{score ?? '—'}</p>
    </div>
  )
}
