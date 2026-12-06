import { Link } from 'react-router-dom'
import ChatPanel from '../components/ChatPanel'
import { useSession } from '../context/SessionContext'
import { EmptyState } from './Portfolio'

export default function Chat() {
  const { sessionId, profile } = useSession()

  if (!sessionId) return <EmptyState />

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <Link to="/portfolio" className="text-sm text-muted transition-colors hover:text-ink">
            ← Portfolio
          </Link>
          <span className="font-serif text-lg italic text-ink">{profile?.name || 'Folio'}</span>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <ChatPanel />
      </div>
    </div>
  )
}
