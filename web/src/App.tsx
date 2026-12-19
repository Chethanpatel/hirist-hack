import { useEffect, useState } from 'react'
import { ConversationProvider } from '@elevenlabs/react'
import { AppStateProvider, useAppState } from './state/AppState'
import { UserProvider, useUser } from './state/UserContext'
import { ClientToolsBridge } from './voice/ClientTools'
import { SessionBridge } from './voice/SessionBridge'
import { SyncProvider } from './voice/SyncBridge'
import { Header, VoiceButton, type View } from './components/Header'
import { Hero, IdlePrompt } from './components/Hero'
import { StepRail } from './components/StepRail'
import { JobCards } from './components/JobCards'
import { ScreenPanel } from './components/ScreenPanel'
import { ScorecardView } from './components/ScorecardView'
import { TranscriptLog } from './components/TranscriptLog'
import { DemoPanel, DemoBootstrap } from './components/DemoPanel'
import { ErrorBoundary } from './components/ErrorBoundary'
import { CandidatesView } from './components/CandidatesView'
import { AdminConsole } from './components/AdminConsole'
import { MyApplications } from './components/MyApplications'
import { SignInDialog } from './components/SignInDialog'
import { JobSearchStatus } from './components/JobSearchStatus'
import { AdminGate } from './components/AdminGate'

const VIEWS: View[] = ['interview', 'applications', 'console', 'sessions']

function useView(): [View, (v: View) => void] {
  const read = (): View => {
    const h = location.hash.replace('#', '') as View
    return VIEWS.includes(h) ? h : 'interview'
  }
  const [view, setView] = useState<View>(read)
  useEffect(() => {
    const on = () => setView(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [view, (v) => { location.hash = v === 'interview' ? '' : v }]
}

function Stage() {
  const { state } = useAppState()
  const started = state.phase !== 'idle' || state.transcript.length > 0

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8">
      {state.phase === 'idle' && !started ? <Hero /> : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Candidate · {state.profile?.name ?? 'Anonymous'}</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ivory">
              {state.phase === 'scorecard' ? 'Your Fit Score' : state.phase === 'screen' ? 'Live technical screen' : state.phase === 'jobs' ? 'Your shortlist' : 'Let’s find your role'}
            </h1>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-grey">Session {state.sessionId.slice(0, 8)}</p>
        </div>
      )}

      {started && <StepRail />}

      <div className={started ? 'grid gap-6 lg:grid-cols-[1fr_360px]' : ''}>
        <div className="flex min-w-0 flex-col gap-6">
          {state.phase === 'idle' && (started ? null : <IdlePrompt />)}

          {state.phase === 'jobs' && (
            <>
              <p className="text-lg text-bone">
                Top {state.jobs.length} live matches. Say <span className="text-orange">“number 2”</span> or tap a card.
              </p>
              <JobCards />
            </>
          )}

          {state.phase === 'screen' && (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <JobCards compact />
              <ScreenPanel />
            </div>
          )}

          {state.phase === 'scorecard' && <ScorecardView />}
        </div>

        {started && <TranscriptLog />}
      </div>
    </main>
  )
}

/** Everything that reads user or view state lives below the providers. */
function Shell() {
  const [view, setView] = useView()
  const { requestSignIn } = useUser()
  return (
    <div className="min-h-screen">
      <Header view={view} onView={setView} />
      {/* Interview stays mounted so a live session keeps its state while browsing other views. */}
      <div hidden={view !== 'interview'}>
        <JobSearchStatus />
        <div className="mx-auto flex max-w-7xl justify-end px-6 pt-6">
          <VoiceButton />
        </div>
        <Stage />
        <DemoPanel />
        <DemoBootstrap />
      </div>
      {view === 'applications' && <MyApplications onSignIn={() => requestSignIn()} />}
      {view === 'console' && <AdminGate><AdminConsole /></AdminGate>}
      {view === 'sessions' && <AdminGate><CandidatesView /></AdminGate>}
      <SignInDialog />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ConversationProvider>
        <AppStateProvider>
          <UserProvider>
            <SessionBridge />
            <ClientToolsBridge />
            <SyncProvider>
              <Shell />
            </SyncProvider>
          </UserProvider>
        </AppStateProvider>
      </ConversationProvider>
    </ErrorBoundary>
  )
}
