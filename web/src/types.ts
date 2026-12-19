export interface Job {
  id: string
  title: string
  company: string
  location: string
  experience: string
  skills: string[]
  matchScore: number
  matchReason?: string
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
