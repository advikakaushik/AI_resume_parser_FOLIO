import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useSession } from '../context/SessionContext'
import { clearChatHistory, streamChat } from '../services/api'
import type { ChatMessage } from '../types'

/** A question pushed in from elsewhere on the page; `id` makes repeats distinct. */
export interface PendingQuestion {
  id: number
  text: string
}

const QUESTION_GROUPS: { label: string; questions: string[] }[] = [
  {
    label: 'Overview',
    questions: [
      'Give me a 30-second overview of this candidate.',
      'What roles would this candidate be a strong fit for?',
    ],
  },
  {
    label: 'Skills & depth',
    questions: [
      'What are their strongest technical skills, with evidence?',
      'Walk me through their most substantial project.',
    ],
  },
  {
    label: 'Background',
    questions: [
      'Summarise their work experience and internships.',
      'Summarise their education.',
      'Is anything important missing from the résumé?',
    ],
  },
]

const QUICK_FOLLOWUPS = ['Can you give specific examples?', 'Summarise that in 3 bullet points.', 'What tools did they use?']

export default function ChatPanel({
  compact = false,
  pendingQuestion = null,
}: {
  compact?: boolean
  pendingQuestion?: PendingQuestion | null
}) {
  const { sessionId } = useSession()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<(() => void) | null>(null)
  const lastPendingId = useRef<number | null>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => () => abortRef.current?.(), [])

  const send = (question: string) => {
    if (!sessionId || !question.trim() || isStreaming) return
    setError(null)
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: question }, { role: 'assistant', content: '' }])
    setIsStreaming(true)

    abortRef.current = streamChat(
      sessionId,
      question,
      (token) => {
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'assistant',
            content: next[next.length - 1].content + token,
          }
          return next
        })
      },
      () => setIsStreaming(false),
      (message) => {
        setIsStreaming(false)
        setError(message)
        // drop the empty assistant entry that was reserved for the answer
        setMessages((prev) =>
          prev.length > 0 && prev[prev.length - 1].role === 'assistant' && !prev[prev.length - 1].content
            ? prev.slice(0, -1)
            : prev,
        )
      },
    )
  }

  // Questions pushed in from the portfolio ("Ask about this")
  useEffect(() => {
    if (!pendingQuestion || pendingQuestion.id === lastPendingId.current) return
    lastPendingId.current = pendingQuestion.id
    if (isStreaming) {
      setInput(pendingQuestion.text)
      return
    }
    send(pendingQuestion.text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion])

  const handleClear = async () => {
    if (!sessionId) return
    try {
      await clearChatHistory(sessionId)
      setMessages([])
      setError(null)
    } catch {
      setError('Could not clear the conversation.')
    }
  }

  const copyAnswer = async (i: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(i)
      setTimeout(() => setCopied((c) => (c === i ? null : c)), 1500)
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    send(input)
  }

  const pad = compact ? 'px-5' : 'px-6'

  return (
    <div className={`flex h-full flex-col ${compact ? '' : 'mx-auto max-w-2xl'}`}>
      <div ref={scrollRef} className={`chat-scroll flex-1 overflow-y-auto ${pad} py-6`}>
        {messages.length === 0 && (
          <div className="fade-in">
            <p className="font-serif text-2xl leading-snug text-ink">What would you like to know?</p>
            <p className="mt-2 text-sm text-muted">
              Answers come only from what’s written in the résumé — nothing is invented.
            </p>
            <div className="mt-6 space-y-6">
              {QUESTION_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="eyebrow mb-1">{group.label}</p>
                  <ul className="border-t border-rule">
                    {group.questions.map((q) => (
                      <li key={q} className="border-b border-rule">
                        <button
                          onClick={() => send(q)}
                          className="group flex w-full items-center justify-between gap-4 py-2.5 text-left text-[15px] text-ink-2 transition-colors hover:bg-white/60 hover:text-ink"
                        >
                          {q}
                          <span className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink">
                            →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-7">
          {messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="fade-in">
                <p className="eyebrow mb-1">You asked</p>
                <p className="font-serif text-xl leading-snug text-ink">{m.content}</p>
              </div>
            ) : (
              <div key={i} className="fade-in group border-l-2 border-rule pl-4 text-[15px] leading-relaxed text-ink-2">
                {m.content ? (
                  <>
                    <div className="prose-chat">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                    {!(isStreaming && i === messages.length - 1) && (
                      <button
                        onClick={() => copyAnswer(i, m.content)}
                        className="mt-2 text-xs text-muted transition-colors hover:text-ink"
                      >
                        {copied === i ? 'Copied ✓' : 'Copy answer'}
                      </button>
                    )}
                  </>
                ) : isStreaming && i === messages.length - 1 ? (
                  <span className="inline-flex items-center gap-2 text-sm italic text-muted">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                    Checking the résumé…
                  </span>
                ) : null}
              </div>
            ),
          )}
        </div>

        {error && (
          <p className="mt-6 border-l-2 border-accent pl-3 text-sm text-accent">{error}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className={`border-t border-rule bg-paper ${pad} py-4`}>
        {messages.length > 0 && !isStreaming && (
          <div className="mb-3 flex flex-wrap gap-2">
            {QUICK_FOLLOWUPS.map((q) => (
              <button key={q} type="button" onClick={() => send(q)} className="tag">
                {q}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-3 border border-rule bg-white/70 px-3 py-1.5 transition-colors focus-within:border-ink">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about the candidate…"
            disabled={isStreaming}
            className="flex-1 bg-transparent py-1.5 text-[15px] text-ink placeholder:text-muted focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="bg-ink px-3 py-1.5 text-sm font-medium text-paper transition-opacity hover:bg-ink-2 disabled:cursor-not-allowed disabled:opacity-30"
          >
            Ask
          </button>
        </div>
        {messages.length > 0 && (
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{Math.ceil(messages.length / 2)} question{messages.length > 2 ? 's' : ''} asked</span>
            <button
              type="button"
              onClick={handleClear}
              disabled={isStreaming}
              className="transition-colors hover:text-ink disabled:opacity-40"
            >
              Start over
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
