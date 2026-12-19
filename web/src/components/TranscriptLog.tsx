import { useEffect, useRef } from 'react'
import { useAppState } from '../state/AppState'

export function TranscriptLog() {
  const { state } = useAppState()
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [state.transcript.length])

  return (
    <section className="panel flex h-full min-h-[360px] flex-col">
      <header className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="eyebrow">Session log</p>
        <span className="font-mono text-[11px] text-grey">{state.transcript.length} events</span>
      </header>
      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {state.transcript.length === 0 && (
          <p className="text-sm text-grey">The conversation will be logged here as it happens.</p>
        )}
        {state.transcript.map((t) => (
          <div key={t.id} className="animate-[rise_0.3s_both] text-sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-grey">
              <span className={t.role === 'agent' ? 'text-orange' : t.role === 'user' ? 'text-ok' : 'text-grey'}>
                {t.role === 'agent' ? 'Recruiter' : t.role === 'user' ? 'Candidate' : 'System'}
              </span>
              <span className="ml-2">{new Date(t.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </p>
            <p className={t.role === 'system' ? 'mt-0.5 font-mono text-xs text-grey' : 'mt-0.5 text-bone'}>{t.text}</p>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </section>
  )
}
