import { useSyncStatus } from '../voice/SyncBridge'
import { useVoiceSession } from '../voice/useVoiceSession'
import { useUser } from '../state/UserContext'

const NAV: Array<{ label: string; view: View }> = [
  { label: 'Interview', view: 'interview' },
  { label: 'My applications', view: 'applications' },
  { label: 'Console', view: 'console' },
  { label: 'Sessions', view: 'sessions' },
]

export type View = 'interview' | 'applications' | 'console' | 'sessions'

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-orange font-display text-sm font-bold text-void">h</span>
      <span className="font-display text-lg font-semibold tracking-tight text-ivory">hirist <span className="font-normal text-grey">voice</span></span>
    </div>
  )
}

export function Header({ view, onView }: { view: View; onView: (v: View) => void }) {
  const sync = useSyncStatus()
  const { user, requestSignIn } = useUser()
  const syncLabel = { idle: 'Ready', saving: 'Saving…', saved: 'Saved to hirist DB', offline: 'API offline' }[sync]
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void/70 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-6">
        <div className="flex items-center gap-8">
          <Wordmark />
          <nav aria-label="Sections" className="flex items-center gap-1">
            {NAV.map((n) => (
              <button
                key={n.view}
                onClick={() => onView(n.view)}
                aria-current={view === n.view ? 'page' : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition ${view === n.view ? 'bg-charcoal text-ivory' : 'text-grey hover:text-ivory'}`}
              >
                {n.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <button onClick={() => onView('applications')} className="hidden rounded-full border border-line-2 px-3 py-1.5 text-sm text-ivory hover:bg-charcoal sm:inline">
              {user.name.split(' ')[0]}
            </button>
          ) : (
            <button onClick={() => requestSignIn()} className="hidden rounded-full border border-orange/50 px-3 py-1.5 text-sm font-medium text-orange-hot hover:bg-orange/10 sm:inline">
              Sign in
            </button>
          )}
          <span className="hidden font-mono text-[11px] uppercase tracking-widest text-grey sm:inline">{syncLabel}</span>
          <span className="inline-flex items-center gap-2 rounded-full border border-line-2 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-ivory">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 rounded-full bg-orange animate-ping-slow" />
              <span className="relative h-2 w-2 rounded-full bg-orange" />
            </span>
            Live · building
          </span>
        </div>
      </div>
    </header>
  )
}

export function VoiceButton() {
  const v = useVoiceSession()
  const label = v.connected ? 'End interview' : v.connecting ? 'Connecting…' : 'Start voice'
  return (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={v.connected ? v.end : v.start}
        disabled={v.connecting}
        className={`inline-flex items-center gap-3 rounded-full px-6 py-3 text-base font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-orange/40 disabled:opacity-60 ${
          v.connected
            ? 'border border-line-2 bg-charcoal text-ivory hover:bg-charcoal-2'
            : 'bg-orange text-void hover:bg-orange-hot'
        }`}
      >
        {v.connected && <span className="h-2.5 w-2.5 rounded-sm bg-danger" />}
        {label}
      </button>
      <p className="font-mono text-[11px] uppercase tracking-widest text-grey" aria-live="polite">
        {v.connected ? (v.isSpeaking ? 'Agent speaking' : 'Listening') : v.connecting ? 'Connecting' : 'Offline'}
      </p>
      {v.error && <p className="max-w-xs text-right text-sm text-danger">{v.error}</p>}
    </div>
  )
}
