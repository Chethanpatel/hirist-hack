import { useEffect, useRef, useState, createContext, useContext, type PropsWithChildren } from 'react'
import { useAppState } from '../state/AppState'
import { profileClarity } from '../lib/scoring'
import { useUser } from '../state/UserContext'

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline'
const SyncContext = createContext<SyncStatus>('idle')
export const useSyncStatus = () => useContext(SyncContext)

/** Debounced upsert of the current candidate session to the backend. */
export function SyncProvider({ children }: PropsWithChildren) {
  const { state } = useAppState()
  const { user } = useUser()
  const [status, setStatus] = useState<SyncStatus>('idle')
  const timer = useRef<number | undefined>(undefined)

  // `?demo=` previews never touch the real candidate DB.
  const isDemoUrl = new URLSearchParams(location.search).has('demo')
  const hasContent = !isDemoUrl && (state.transcript.length > 0 || state.profile !== null || state.jobs.length > 0)

  useEffect(() => {
    if (!hasContent) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(async () => {
      setStatus('saving')
      const selectedJob = state.jobs.find((j) => j.id === state.selectedJobId) ?? null
      try {
        const res = await fetch(`/api/candidates/${state.sessionId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationId: state.conversationId,
            userId: user?.id ?? null,
            startedAt: state.startedAt,
            profile: state.profile,
            profileClarity: profileClarity(state.profile),
            jobs: state.jobs,
            selectedJob,
            stepScores: state.stepScores,
            scorecard: state.scorecard,
            transcript: state.transcript,
          }),
        })
        setStatus(res.ok ? 'saved' : 'offline')
      } catch {
        setStatus('offline')
      }
    }, 600)
    return () => window.clearTimeout(timer.current)
  }, [state, user, hasContent])

  return <SyncContext.Provider value={status}>{children}</SyncContext.Provider>
}
