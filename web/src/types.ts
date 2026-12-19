export interface Job {
  id: string
  title: string
  company: string
  location: string
  experience: string
  skills: string[]
  matchScore: number
  matchReason?: string
  salary?: string
}

export interface Scorecard {
  score: number
  verdict: string
  strengths: string[]
  gaps: string[]
}

export interface CandidateProfile {
  name?: string
  role?: string
  experience?: string
  city?: string
  companyType?: string
  skills: string[]
}

export type ScoreStage = 'project' | 'q1' | 'q2' | 'q3'

export interface StepScore {
  stage: ScoreStage
  question: string
  score: number
  feedback: string
}

export interface TranscriptEntry {
  id: string
  role: 'user' | 'agent' | 'system'
  text: string
  ts: number
}

export type ApplicationStatus = 'applied' | 'shortlisted' | 'interview' | 'offer' | 'rejected'

export const APPLICATION_STATUSES: ApplicationStatus[] = ['applied', 'shortlisted', 'interview', 'offer', 'rejected']

export interface CandidateUser {
  id: string
  name: string
  email: string
  role: string | null
  city: string | null
  skills: string[]
}

export interface Application {
  id: string
  user_id: string
  session_id: string | null
  job_id: string
  job_title: string
  company: string
  location: string | null
  experience: string | null
  match_score: number | null
  fit_score: number | null
  step_scores: StepScore[]
  verdict: string | null
  status: ApplicationStatus
  created_at: string
  updated_at: string
  candidate_name?: string
  candidate_email?: string
  candidate_role?: string | null
  candidate_city?: string | null
}
