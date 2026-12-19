import { createContext, useContext, useMemo, useReducer, type Dispatch, type PropsWithChildren } from 'react'
import type { CandidateProfile, Job, Scorecard, StepScore, TranscriptEntry } from '../types'

export type Phase = 'idle' | 'jobs' | 'screen' | 'scorecard'

export interface AppState {
  sessionId: string
  conversationId: string | null
  startedAt: number
  phase: Phase
  profile: CandidateProfile | null
  jobs: Job[]
  selectedJobId: string | null
  stepScores: StepScore[]
  scorecard: Scorecard | null
  transcript: TranscriptEntry[]
}

export type AppAction =
  | { type: 'sessionStarted'; conversationId: string }
  | { type: 'saveProfile'; profile: CandidateProfile }
  | { type: 'showJobs'; jobs: Job[] }
  | { type: 'selectJob'; jobId: string }
  | { type: 'recordScore'; score: StepScore }
  | { type: 'showScorecard'; scorecard: Scorecard }
  | { type: 'log'; entry: Omit<TranscriptEntry, 'id' | 'ts'> & { id?: string } }
  | { type: 'reset' }

const newId = () => crypto.randomUUID().replace(/-/g, '')

export function makeInitialState(): AppState {
  return {
    sessionId: newId(),
    conversationId: null,
    startedAt: Date.now(),
    phase: 'idle',
    profile: null,
    jobs: [],
    selectedJobId: null,
    stepScores: [],
    scorecard: null,
    transcript: [],
  }
}

export function findJob(jobs: Job[], idOrNumber: string): Job | undefined {
  const byId = jobs.find((j) => j.id === idOrNumber)
  if (byId) return byId
  const n = Number(idOrNumber)
  return Number.isInteger(n) && n >= 1 && n <= jobs.length ? jobs[n - 1] : undefined
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'sessionStarted':
      // A fresh conversation after a finished one starts a new candidate record.
      if (state.conversationId && state.conversationId !== action.conversationId) {
        return { ...makeInitialState(), conversationId: action.conversationId }
      }
      return { ...state, conversationId: action.conversationId }

    case 'saveProfile':
      return { ...state, profile: { ...state.profile, ...action.profile, skills: action.profile.skills.length ? action.profile.skills : state.profile?.skills ?? [] } }

    case 'showJobs':
      return { ...state, phase: 'jobs', jobs: action.jobs, selectedJobId: null, stepScores: [], scorecard: null }

    case 'selectJob': {
      const job = findJob(state.jobs, action.jobId)
      if (!job) return state
      if (state.selectedJobId === job.id && state.phase === 'screen') return state
      return { ...state, phase: 'screen', selectedJobId: job.id, stepScores: [], scorecard: null }
    }

    case 'recordScore': {
      const rest = state.stepScores.filter((s) => s.stage !== action.score.stage)
      const order = ['project', 'q1', 'q2', 'q3']
      const stepScores = [...rest, action.score].sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage))
      return { ...state, stepScores }
    }

    case 'showScorecard':
      return { ...state, phase: 'scorecard', scorecard: action.scorecard }

    case 'log': {
      const id = action.entry.id ?? newId()
      if (state.transcript.some((t) => t.id === id)) return state
      return { ...state, transcript: [...state.transcript, { ...action.entry, id, ts: Date.now() }] }
    }

    case 'reset':
      return makeInitialState()

    default:
      return state
  }
}

interface AppStateValue {
  state: AppState
  dispatch: Dispatch<AppAction>
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(appReducer, undefined, makeInitialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState must be used inside <AppStateProvider>')
  return ctx
}

export function useSelectedJob(): Job | undefined {
  const { state } = useAppState()
  return state.jobs.find((j) => j.id === state.selectedJobId)
}
