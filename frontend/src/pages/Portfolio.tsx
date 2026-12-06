import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ChatDrawer from '../components/ChatDrawer'
import type { PendingQuestion } from '../components/ChatPanel'
import ProfileSections from '../components/ProfileSections'
import RecruiterSidebar from '../components/RecruiterSidebar'
import { useSession } from '../context/SessionContext'

export function EmptyState() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="font-serif text-2xl text-ink">Nothing here yet.</p>
      <p className="text-sm text-muted">Upload a résumé to see the candidate’s portfolio.</p>
      <Link to="/" className="bg-ink px-5 py-2.5 text-sm text-paper transition-colors hover:bg-ink-2">
        Upload a résumé
      </Link>
    </div>
  )
}

export default function Portfolio() {
  const { profile, clearSession } = useSession()
  const navigate = useNavigate()
  const [chatOpen, setChatOpen] = useState(false)
  const [pending, setPending] = useState<PendingQuestion | null>(null)
  const [activeSkill, setActiveSkill] = useState<string | null>(null)

  const ask = useCallback((text: string) => {
    setPending({ id: Date.now(), text })
    setChatOpen(true)
  }, [])
  const closeChat = useCallback(() => setChatOpen(false), [])

  if (!profile) return <EmptyState />

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="font-serif text-lg italic text-ink">
              Folio
            </Link>
            <span className="text-rule">/</span>
            <span className="truncate text-sm text-ink-2">{profile.name || 'Candidate'}</span>
          </div>
          <nav className="flex items-center gap-2 text-sm">
            <button
              onClick={() => window.print()}
              className="hidden px-3 py-1.5 text-muted transition-colors hover:text-ink sm:block"
            >
              Print
            </button>
            <button
              onClick={() => {
                clearSession()
                navigate('/')
              }}
              className="px-3 py-1.5 text-muted transition-colors hover:text-ink"
            >
              New candidate
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="bg-ink px-4 py-1.5 text-paper transition-colors hover:bg-ink-2"
            >
              Ask a question
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-32 pt-12 lg:grid-cols-[1fr_17rem]">
        <main className="min-w-0">
          <ProfileSections
            profile={profile}
            activeSkill={activeSkill}
            setActiveSkill={setActiveSkill}
            onAsk={ask}
          />
        </main>
        <aside className="lg:order-none order-first">
          <div className="lg:sticky lg:top-24">
            <RecruiterSidebar profile={profile} onAsk={() => setChatOpen(true)} />
          </div>
        </aside>
      </div>

      {/* Mobile shortcut to the chat */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="no-print fixed bottom-5 right-5 z-40 bg-ink px-5 py-3 text-sm text-paper shadow-[0_8px_24px_-12px_rgba(29,28,26,0.6)] lg:hidden"
        >
          Ask about this résumé
        </button>
      )}

      <ChatDrawer open={chatOpen} onClose={closeChat} pendingQuestion={pending} />
    </div>
  )
}
