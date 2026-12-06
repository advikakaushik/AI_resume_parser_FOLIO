import { useEffect } from 'react'
import ChatPanel, { type PendingQuestion } from './ChatPanel'

interface Props {
  open: boolean
  onClose: () => void
  pendingQuestion: PendingQuestion | null
}

/**
 * Side drawer for the chat. Stays mounted while closed so the conversation
 * survives being hidden and reopened.
 */
export default function ChatDrawer({ open, onClose, pendingQuestion }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <div
      className={`no-print fixed inset-0 z-50 transition-[visibility] ${open ? 'visible' : 'invisible delay-300'}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/25 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-rule bg-paper shadow-[-16px_0_48px_-24px_rgba(29,28,26,0.35)] transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-rule px-5 py-4">
          <div>
            <p className="eyebrow">Ask about this candidate</p>
            <p className="mt-0.5 text-xs text-muted">Esc to close · conversation is kept</p>
          </div>
          <button
            onClick={onClose}
            className="border border-rule px-3 py-1 text-sm text-ink-2 transition-colors hover:border-ink hover:text-ink"
          >
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <ChatPanel compact pendingQuestion={pendingQuestion} />
        </div>
      </aside>
    </div>
  )
}
