import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State { error: Error | null }

/** Keeps one bad render from blanking the whole demo. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('UI error', error, info) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid min-h-screen place-items-center p-8">
        <div className="panel max-w-md p-8 text-center">
          <p className="eyebrow text-orange">Something glitched</p>
          <p className="mt-3 text-bone">The screen hit an unexpected value. Your session is still saved.</p>
          <button onClick={() => location.reload()} className="mt-6 rounded-full bg-orange px-5 py-2 font-semibold text-void">Reload</button>
        </div>
      </div>
    )
  }
}
