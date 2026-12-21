import { useConversationClientTool } from '@elevenlabs/react'
import { findJob, useAppState } from '../state/AppState'
import { profileClarity } from '../lib/scoring'
import { rankJobs, searchHirist } from '../lib/jobs'
import { normalizeJobs, normalizeProfile, normalizeScorecard, normalizeStepScore } from './normalize'

type Args = Record<string, unknown>
// Tool names must match the client tools configured on the ElevenLabs agent.
type Tools = {
  saveCandidateProfile: (p: Args) => string
  searchJobs: (p: Args) => Promise<string>
  showJobs: (p: Args) => string
  selectJob: (p: Args) => string
  recordScore: (p: Args) => string
  showScorecard: (p: Args) => string
}

/** Renders nothing. Bridges agent client-tool calls into UI state + the live log. */
export function ClientToolsBridge() {
  const { state, dispatch } = useAppState()
  const sys = (text: string) => dispatch({ type: 'log', entry: { role: 'system', text } })

  useConversationClientTool<Tools, 'saveCandidateProfile'>('saveCandidateProfile', (p) => {
    const profile = normalizeProfile(p ?? {})
    dispatch({ type: 'saveProfile', profile })
    const clarity = profileClarity({ ...state.profile, ...profile })
    sys(`Profile saved · clarity ${clarity}/100`)
    return `Profile saved. Clarity score ${clarity}/100.`
  })

  // The only source of jobs: a real hirist search. Results are ranked, shown on screen,
  // and summarised back to the agent so it can speak about what is actually there.
  useConversationClientTool<Tools, 'searchJobs'>('searchJobs', async (p) => {
    const num = (v: unknown) => (v === '' || v == null || !Number.isFinite(Number(v)) ? undefined : Number(v))
    const text = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
    const q = {
      query: text(p?.query),
      experienceYears: num(p?.experienceYears),
      city: text(p?.city),
      minSalaryLpa: num(p?.minSalaryLpa),
      workMode: text(p?.workMode),
    }
    sys(`Searching hirist · ${[q.query, q.experienceYears != null && `${q.experienceYears} yrs`, q.city].filter(Boolean).join(' · ') || 'all jobs'}`)
    try {
      const raw = await searchHirist(q)
      const jobs = rankJobs(raw, state.profile, q)
      if (jobs.length === 0) {
        sys('No hirist jobs matched')
        return 'No jobs matched. Retry once with a broader query: only the role title, and drop the city and salary filters.'
      }
      dispatch({ type: 'showJobs', jobs })
      sys(`Shortlisted ${jobs.length} live hirist jobs · best match ${jobs[0].matchScore}%`)
      const lines = jobs.map((j, i) => `${i + 1}. ${j.title} at ${j.company}, ${j.location}, ${j.experience}${j.salary ? `, ${j.salary}` : ''}, match ${j.matchScore}`)
      return `Showing ${jobs.length} real hirist jobs on screen:\n${lines.join('\n')}\nAsk which number they want. Only mention jobs from this list.`
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown error'
      sys(`Job search failed · ${msg}`)
      return `The job search failed (${msg}). Apologize in one short sentence and retry once. Never invent jobs.`
    }
  })

  useConversationClientTool<Tools, 'showJobs'>('showJobs', (p) => {
    const jobs = normalizeJobs(p?.jobs, state.profile)
    if (jobs.length === 0) return 'No valid jobs were provided, so nothing was shown.'
    dispatch({ type: 'showJobs', jobs })
    sys(`Shortlisted ${jobs.length} live hirist jobs · best match ${Math.max(...jobs.map((j) => j.matchScore))}%`)
    return `Showing ${jobs.length} jobs on screen. Ask the candidate which number they want.`
  })

  useConversationClientTool<Tools, 'selectJob'>('selectJob', (p) => {
    const job = findJob(state.jobs, String(p?.jobId ?? ''))
    if (!job) return 'That job is not on screen. Ask the candidate to choose one of the listed jobs.'
    dispatch({ type: 'selectJob', jobId: job.id })
    sys(`Selected · ${job.title} at ${job.company} (${job.matchScore}% match)`)
    return `Selected ${job.title} at ${job.company}. Core skills: ${job.skills.join(', ')}.`
  })

  useConversationClientTool<Tools, 'recordScore'>('recordScore', (p) => {
    const score = normalizeStepScore(p ?? {}, state.stepScores.length)
    dispatch({ type: 'recordScore', score })
    sys(`${score.stage === 'project' ? 'Project' : score.stage.toUpperCase()} scored · ${score.score}/100`)
    return 'Score recorded.'
  })

  useConversationClientTool<Tools, 'showScorecard'>('showScorecard', (p) => {
    const card = normalizeScorecard(p ?? {})
    dispatch({ type: 'showScorecard', scorecard: card })
    sys(`Final hirist Fit Score · ${card.score}/100`)
    return 'Scorecard displayed.'
  })

  return null
}
