import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react'
import { api } from '../lib/api'
import type { Application, CandidateUser } from '../types'

const STORAGE_KEY = 'hirist.userId'

export interface SignInInput {
  name: string
  email: string
  role?: string
  city?: string
  skills?: string[]
}

interface UserValue {
  user: CandidateUser | null
  applications: Application[]
  appliedJobIds: Set<string>
  signIn: (input: SignInInput) => Promise<CandidateUser>
  signOut: () => void
  refreshApplications: () => Promise<void>
  /** Add or replace one application right after applying, without waiting for a refetch. */
  upsertApplication: (a: Application) => void
  /** Open the sign-in dialog. `then` runs after a successful sign-in (e.g. to finish an apply). */
  requestSignIn: (then?: (u: CandidateUser) => void) => void
  dialogOpen: boolean
  closeDialog: () => void
  afterSignIn: (u: CandidateUser) => void
}

const UserContext = createContext<UserValue | null>(null)

export function UserProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CandidateUser | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const pending = useRef<((u: CandidateUser) => void) | null>(null)

  // Restore the signed-in candidate on load.
  useEffect(() => {
    const id = localStorage.getItem(STORAGE_KEY)
    if (!id) return
    api<CandidateUser>(`/users/${id}`)
      .then(setUser)
      .catch(() => localStorage.removeItem(STORAGE_KEY))
  }, [])

  const refreshApplications = useCallback(async () => {
    if (!user) return setApplications([])
    try {
      setApplications(await api<Application[]>(`/users/${user.id}/applications`))
    } catch {
      /* keep last known list while the API is offline */
    }
  }, [user])

  // Keep the candidate's application status live (admin changes show up here).
  useEffect(() => {
    refreshApplications()
    if (!user) return
    const t = window.setInterval(refreshApplications, 4000)
    return () => window.clearInterval(t)
  }, [user, refreshApplications])

  const upsertApplication = useCallback((a: Application) => {
    setApplications((list) => [a, ...list.filter((x) => x.id !== a.id)])
  }, [])

  const signIn = useCallback(async (input: SignInInput) => {
    const u = await api<CandidateUser>('/users', { method: 'POST', body: input })
    localStorage.setItem(STORAGE_KEY, u.id)
    setUser(u)
    return u
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setApplications([])
  }, [])

  const requestSignIn = useCallback((then?: (u: CandidateUser) => void) => {
    pending.current = then ?? null
    setDialogOpen(true)
  }, [])

  const closeDialog = useCallback(() => {
    pending.current = null
    setDialogOpen(false)
  }, [])

  const afterSignIn = useCallback((u: CandidateUser) => {
    setDialogOpen(false)
    const fn = pending.current
    pending.current = null
    fn?.(u)
  }, [])

  const appliedJobIds = useMemo(() => new Set(applications.map((a) => a.job_id)), [applications])

  const value = useMemo<UserValue>(
    () => ({ user, applications, appliedJobIds, signIn, signOut, refreshApplications, upsertApplication, requestSignIn, dialogOpen, closeDialog, afterSignIn }),
    [user, applications, appliedJobIds, signIn, signOut, refreshApplications, upsertApplication, requestSignIn, dialogOpen, closeDialog, afterSignIn],
  )
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser(): UserValue {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used inside <UserProvider>')
  return ctx
}
