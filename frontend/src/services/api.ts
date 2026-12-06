import type { CandidateProfile } from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export class ApiError extends Error {}

export interface UploadResult {
  session_id: string
  profile: CandidateProfile
}

export async function uploadResume(file: File): Promise<UploadResult> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(body.detail || `Upload failed (${res.status})`)
  }
  return res.json()
}

export async function fetchProfile(sessionId: string): Promise<CandidateProfile> {
  const res = await fetch(`${API_BASE}/profile/${sessionId}`)
  if (!res.ok) {
    throw new ApiError(`Could not load profile (${res.status})`)
  }
  const data = await res.json()
  return data.profile
}

export async function clearChatHistory(sessionId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/chat/clear?session_id=${encodeURIComponent(sessionId)}`, {
    method: 'POST',
  })
  if (!res.ok) {
    throw new ApiError(`Could not clear chat (${res.status})`)
  }
}

/**
 * Streams the assistant's answer. Calls onToken for every chunk of text as
 * it arrives, then onDone when the stream finishes (or onError on failure).
 * Returns an abort function the caller can use to cancel the request.
 */
export function streamChat(
  sessionId: string,
  question: string,
  onToken: (text: string) => void,
  onDone: () => void,
  onError: (message: string) => void,
): () => void {
  const controller = new AbortController()

  ;(async () => {
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, question }),
        signal: controller.signal,
      })

      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}))
        onError(body.detail || `Request failed (${res.status})`)
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let finished = false

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        // SSE frames are separated by a blank line
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''

        for (const frame of frames) {
          const line = frame.trim()
          if (!line.startsWith('data:')) continue
          const jsonStr = line.slice(5).trim()
          try {
            const event = JSON.parse(jsonStr)
            if (event.type === 'token') onToken(event.content as string)
            else if (event.type === 'error') {
              finished = true
              onError(event.content as string)
            } else if (event.type === 'done') {
              finished = true
              onDone()
            }
          } catch {
            // ignore malformed frame
          }
        }
      }
      // Defensive fallback: the stream closed without an explicit done/error
      // event (e.g. the connection dropped mid-response).
      if (!finished) onDone()
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        onError((err as Error).message || 'Connection to the server failed.')
      }
    }
  })()

  return () => controller.abort()
}
