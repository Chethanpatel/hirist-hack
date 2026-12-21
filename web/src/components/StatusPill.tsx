import type { ApplicationStatus } from '../types'

const STYLE: Record<ApplicationStatus, string> = {
  applied: 'bg-charcoal text-bone border-line-2',
  shortlisted: 'bg-orange/15 text-orange-hot border-orange/40',
  interview: 'bg-violet-500/15 text-violet-300 border-violet-400/40',
  offer: 'bg-ok/15 text-ok border-ok/40',
  rejected: 'bg-danger/10 text-danger border-danger/40',
}

export function StatusPill({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${STYLE[status]}`}>
      {status}
    </span>
  )
}
