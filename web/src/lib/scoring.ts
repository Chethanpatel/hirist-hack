import type { CandidateProfile, Job } from '../types'

export const clamp100 = (n: number) => Math.round(Math.min(100, Math.max(0, n)))

/** How clearly the candidate described what they want (step 1 score). */
export function profileClarity(p: CandidateProfile | null): number {
  if (!p) return 0
  let s = 0
  if (p.role) s += 30
  if (p.experience) s += 20
  s += Math.min(p.skills.length, 3) * 10
  if (p.city) s += 10
  if (p.companyType) s += 10
  return clamp100(s)
}

/** Fallback when the agent doesn't send a match score: skill overlap. */
export function estimateMatch(job: Pick<Job, 'skills' | 'title'>, p: CandidateProfile | null): number {
  if (!p || p.skills.length === 0) return 70
  const hay = [...job.skills, job.title].map((s) => s.toLowerCase())
  const hits = p.skills.filter((sk) => hay.some((h) => h.includes(sk.toLowerCase()) || sk.toLowerCase().includes(h)))
  return clamp100(55 + (45 * hits.length) / Math.min(p.skills.length, 4))
}

export function scoreTone(score: number): { text: string; ring: string; label: string } {
  if (score >= 80) return { text: 'text-ok', ring: '#7fd18b', label: 'Strong' }
  if (score >= 60) return { text: 'text-orange-hot', ring: '#ff6a33', label: 'Good' }
  return { text: 'text-danger', ring: '#ff7a6e', label: 'Weak' }
}
