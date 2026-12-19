import { useEffect, useState } from 'react'
import { api } from '../lib/api'

/** Warns on screen when the backend can't search hirist, so a demo never silently fails. */
export function JobSearchStatus() {
  const [configured, setConfigured] = useState<boolean | null>(null)
  useEffect(() => {
    api<{ configured: boolean }>('/jobs/status').then((r) => setConfigured(r.configured)).catch(() => setConfigured(false))
  }, [])
  if (configured !== false) return null
  return (
    <div className="mx-auto max-w-7xl px-6 pt-4">
      <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
        Live job search is off: add <code className="font-mono">HIRIST_MCP_AUTH</code> to <code className="font-mono">web/.env</code> and restart <code className="font-mono">npm run dev</code>.
      </p>
    </div>
  )
}
