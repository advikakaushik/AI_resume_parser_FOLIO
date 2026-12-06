import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { CandidateProfile } from '../types'

interface SessionState {
  sessionId: string | null
  profile: CandidateProfile | null
  setSession: (sessionId: string, profile: CandidateProfile) => void
  clearSession: () => void
}

const SessionContext = createContext<SessionState | undefined>(undefined)

const STORAGE_KEY = 'resume_assistant_session'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [profile, setProfile] = useState<CandidateProfile | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        setSessionId(parsed.sessionId)
        setProfile(parsed.profile)
      } catch {
        sessionStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  const setSession = (newSessionId: string, newProfile: CandidateProfile) => {
    setSessionId(newSessionId)
    setProfile(newProfile)
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ sessionId: newSessionId, profile: newProfile }),
    )
  }

  const clearSession = () => {
    setSessionId(null)
    setProfile(null)
    sessionStorage.removeItem(STORAGE_KEY)
  }

  return (
    <SessionContext.Provider value={{ sessionId, profile, setSession, clearSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used within a SessionProvider')
  return ctx
}
