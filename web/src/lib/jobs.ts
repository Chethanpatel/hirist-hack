import { api } from './api'
import { clamp100 } from './scoring'
import type { CandidateProfile, Job } from '../types'

/** Raw job as returned by the hirist `search_jobs` MCP tool. */
interface HiristJob {
  id: number | string
  title?: string
  company?: string
  min_experience_yrs?: number | null
  max_experience_yrs?: number | null
  min_salary_lpa?: number | null
  max_salary_lpa?: number | null
  work_mode?: string | null
  cities?: string | null
  skills?: string | null
}

export interface JobQuery {
  query?: string
  experienceYears?: number
  city?: string
  minSalaryLpa?: number
  workMode?: string
}

export async function searchHirist(q: JobQuery): Promise<HiristJob[]> {
  const p = new URLSearchParams()
  if (q.query) p.set('query', q.query)
  if (q.experienceYears !== undefined) p.set('experience_years', String(q.experienceYears))
  if (q.city) p.set('city', q.city)
  if (q.minSalaryLpa) p.set('min_salary_lpa', String(q.minSalaryLpa))
  if (q.workMode) p.set('work_mode', q.workMode)
  p.set('limit', '15')
  const { results } = await api<{ results: HiristJob[] }>(`/jobs/search?${p}`)
  return results
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9+#.]+/).filter((w) => w.length > 2)

function salaryLabel(j: HiristJob): string | undefined {
  const lo = j.min_salary_lpa ?? 0
  const hi = j.max_salary_lpa ?? 0
  if (!hi) return undefined
  return lo && lo !== hi ? `${lo}-${hi} LPA` : `${hi} LPA`
}

function experienceLabel(j: HiristJob): string {
  const lo = j.min_experience_yrs
  const hi = j.max_experience_yrs
  if (lo == null && hi == null) return 'Not specified'
  if (hi == null || hi === lo) return `${lo}+ yrs`
  return `${lo ?? 0}-${hi} yrs`
}

/** Score how well a real hirist job fits what the candidate asked for (0-100, spread out on purpose). */
function score(j: HiristJob, profile: CandidateProfile | null, q: JobQuery): number {
  const title = words(j.title ?? '')
  const skills = (j.skills ?? '').toLowerCase()
  const wanted = new Set([...words(profile?.role ?? ''), ...words(q.query ?? '')])
  const titleHits = [...wanted].filter((w) => title.includes(w)).length
  const wantedCount = Math.max(wanted.size, 1)
  let s = 30 + Math.round((25 * Math.min(titleHits, wantedCount)) / wantedCount)

  const candSkills = (profile?.skills ?? []).map((x) => x.toLowerCase())
  if (candSkills.length) {
    const hits = candSkills.filter((c) => skills.includes(c)).length
    s += Math.round((20 * hits) / candSkills.length)
  }

  const years = q.experienceYears ?? Number.parseFloat(profile?.experience ?? '')
  if (Number.isFinite(years) && j.min_experience_yrs != null && j.max_experience_yrs != null) {
    if (years >= j.min_experience_yrs && years <= j.max_experience_yrs) {
      // In range: reward being near the middle of the band (a 3-year candidate fits 3-5 better than 3-10).
      const span = Math.max(j.max_experience_yrs - j.min_experience_yrs, 1)
      const mid = (j.min_experience_yrs + j.max_experience_yrs) / 2
      s += 6 + Math.round(4 * (1 - Math.min(Math.abs(years - mid) / span, 1)))
    } else {
      const gap = years < j.min_experience_yrs ? j.min_experience_yrs - years : years - j.max_experience_yrs
      s += gap <= 1 ? 4 : -8
    }
  }

  const city = (q.city ?? profile?.city ?? '').toLowerCase()
  if (city && (j.cities ?? '').toLowerCase().includes(city.slice(0, 5))) s += 5
  // Every extra requested skill the job lists is a small, real signal.
  s += Math.min(3, Math.round(wanted.size ? [...wanted].filter((w) => skills.includes(w)).length / wanted.size * 3 : 0))
  if (q.minSalaryLpa) {
    const max = j.max_salary_lpa ?? 0
    if (max >= q.minSalaryLpa) s += 3 + Math.min(4, Math.round(((max - q.minSalaryLpa) / q.minSalaryLpa) * 10))
    else if (max > 0) s -= Math.min(10, Math.round(((q.minSalaryLpa - max) / q.minSalaryLpa) * 15))
  }
  return clamp100(s)
}

/** Map, score and rank raw hirist jobs; best first, top `max`. */
export function rankJobs(raw: HiristJob[], profile: CandidateProfile | null, q: JobQuery, max = 5): Job[] {
  return raw
    .map((j): Job => {
      const skills = (j.skills ?? '').split(',').map((x) => x.trim()).filter(Boolean)
      return {
        id: String(j.id),
        title: (j.title ?? 'Untitled role').replace(/\s*\(\d+\s*-\s*\d+\s*yrs?\)\s*$/i, ''),
        company: j.company ?? 'Unknown company',
        location: [j.cities?.split('/')[0]?.trim(), j.work_mode].filter(Boolean).join(' · ') || 'Location not specified',
        experience: experienceLabel(j),
        skills: skills.slice(0, 6),
        salary: salaryLabel(j),
        matchScore: score(j, profile, q),
      }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, max)
}
