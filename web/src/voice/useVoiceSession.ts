import { useConversationControls, useConversationMode, useConversationStatus } from '@elevenlabs/react'
import { useState } from 'react'

const AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID as string | undefined

export function useVoiceSession() {
  const { startSession, endSession } = useConversationControls()
  const { status, message } = useConversationStatus()
  const { isSpeaking } = useConversationMode()
  const [error, setError] = useState<string | null>(null)

  async function start() {
    setError(null)
    if (!AGENT_ID) {
      setError('Missing VITE_ELEVENLABS_AGENT_ID in web/.env.local')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((t) => t.stop())
    } catch {
      setError('Microphone blocked. Allow mic access and try again.')
      return
    }
    startSession({ agentId: AGENT_ID, connectionType: 'webrtc' })
  }

  const connected = status === 'connected'
  return {
    start,
    end: endSession,
    status,
    connected,
    connecting: status === 'connecting',
    isSpeaking: connected && isSpeaking,
    isListening: connected && !isSpeaking,
    error: error ?? (status === 'error' ? message ?? 'Connection error' : null),
  }
}
