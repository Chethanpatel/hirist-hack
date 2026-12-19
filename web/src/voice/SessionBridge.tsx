import { useConversation } from '@elevenlabs/react'
import { useAppState } from '../state/AppState'

/** Renders nothing. Streams the spoken conversation into the live log. */
export function SessionBridge() {
  const { dispatch } = useAppState()

  useConversation({
    onConnect: ({ conversationId }) => {
      dispatch({ type: 'sessionStarted', conversationId })
      dispatch({ type: 'log', entry: { role: 'system', text: 'Voice session connected' } })
    },
    onDisconnect: () => dispatch({ type: 'log', entry: { role: 'system', text: 'Voice session ended' } }),
    onMessage: ({ message, role, event_id }) => {
      const text = message?.trim()
      if (!text) return
      dispatch({ type: 'log', entry: { id: `${role}-${event_id}`, role, text } })
    },
  })

  return null
}
