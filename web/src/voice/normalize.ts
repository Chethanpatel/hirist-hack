import type { CandidateProfile, Job, Scorecard, ScoreStage, StepScore } from '../types'
import { clamp100, estimateMatch } from '../lib/scoring'

// Agent-sent tool args are untrusted: coerce them defensively so a malformed
// payload degrades gracefully instead of crashing the demo on stage.

function asArray(value: unknown): unknown[] {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return Array.isArray(value) ? value : []
}

const str = (v: unknown, fallback: string) =>
  typeof v === 'string' && v.trim() ? v.trim() : typeof v === 'number' ? String(v) : fallback

const optStr = (v: unknown) => {
  const s = str(v, '')
  return s || undefined
}

const num = (v: unknown): number | null => {
  const n = Number(v)
  return v !== null && v !== '' && Number.isFinite(n) ? n : null
}

// hirist returns skills as "Python, SQL, Spark"; the agent may pass either form.
export function toStringList(value: unknown, max = 8): string[] {
  const list = typeof value === 'string' && !value.trim().startsWith('[') ? value.split(',') : asArray(value)
  return list
    .filter((s): s is string => typeof s === 'string')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max)
}

export function normalizeProfile(raw: Record<string, unknown>): CandidateProfile {
  return {
    name: optStr(raw.name),
    role: optStr(raw.role),
    experience: optStr(raw.experience),
    city: optStr(raw.city),
    companyType: optStr(raw.companyType),
    skills: toStringList(raw.skills, 12),
  }
}

export function normalizeJobs(raw: unknown, profile: CandidateProfile | null): Job[] {
  return asArray(raw)
    .slice(0, 5)
    .map((item, i): Job => {
      const j = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
      const base = {
        id: str(j.id, `job-${i + 1}`),
        title: str(j.title, 'Untitled role').replace(/\s*\(\d+\s*-\s*\d+\s*yrs?\)\s*$/i, ''),
        company: str(j.company, 'Unknown company'),
        location: str(j.location, 'Location not specified'),
        experience: str(j.experience, 'Not specified'),
        skills: toStringList(j.skills, 6),
        matchReason: optStr(j.matchReason),
      }
      const given = num(j.matchScore)
      return { ...base, matchScore: given === null ? estimateMatch(base, profile) : clamp100(given) }
    })
}

const STAGES: ScoreStage[] = ['project', 'q1', 'q2', 'q3']

export function normalizeStepScore(raw: Record<string, unknown>, existing: number): StepScore {
  const stageRaw = str(raw.stage, '').toLowerCase()
  const stage = (STAGES as string[]).includes(stageRaw)
    ? (stageRaw as ScoreStage)
    : STAGES[Math.min(existing, STAGES.length - 1)]
  return {
    stage,
    question: str(raw.question, stage === 'project' ? 'Recent relevant project' : 'Technical question'),
    score: clamp100(num(raw.score) ?? 0),
    feedback: str(raw.feedback, ''),
  }
}

export function normalizeScorecard(raw: Record<string, unknown>): Scorecard {
  return {
    score: clamp100(num(raw.score) ?? 0),
    verdict: str(raw.verdict, 'Assessment complete.'),
    strengths: toStringList(raw.strengths, 6),
    gaps: toStringList(raw.gaps, 6),
  }
}
