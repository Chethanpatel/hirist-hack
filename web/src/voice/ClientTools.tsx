import { useConversationClientTool } from '@elevenlabs/react'
import { findJob, useAppState } from '../state/AppState'
import { profileClarity } from '../lib/scoring'
import { normalizeJobs, normalizeProfile, normalizeScorecard, normalizeStepScore } from './normalize'

type Args = Record<string, unknown>
// Tool names must match the client tools configured on the ElevenLabs agent.
type Tools = {
  saveCandidateProfile: (p: Args) => string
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
